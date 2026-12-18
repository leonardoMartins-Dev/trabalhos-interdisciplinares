import { beforeEach, describe, expect, it } from "vitest";
import { COLECAO, PERFIL, STATUS_AGENDAMENTO, TIPO_NOTIFICACAO } from "../constants/enums";
import { diaDeHoje, diaParaIso, somarDias } from "../utils/horarios";
import { listarAgendadosDaCampanha } from "./agendadosService";
import { confirmarPresenca } from "./agendamentoService";
import db from "./db";
import { resetar } from "./db/memoriaDb";
import { listarNotificacoes, marcarComoLidas } from "./notificacaoService";

// Ids do seed (services/db/seed.js)
const CARLOS = "65f1a2b3c4e5f6a7b8c9d001"; // O+
const MARIA = "65f1a2b3c4e5f6a7b8c9d010"; // O−
const HEMOCENTRO_BH = "65f1a2b3c4e5f6a7b8c9d002";
const HEMOCENTRO_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d008";
const CAMPANHA_O_NEGATIVO = "65f1a2b3c4e5f6a7b8c9d003"; // crítica, do hemocentro de BH
const CAMPANHA_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d009"; // média, A+ e O+

const DOADOR_CARLOS = { _id: CARLOS, perfil: PERFIL.DOADOR };
const DOADORA_MARIA = { _id: MARIA, perfil: PERFIL.DOADOR };
const HEMOCENTRO = { _id: HEMOCENTRO_BH, perfil: PERFIL.HEMOCENTRO };

const HORA = 36e5;

beforeEach(() => resetar());

/** Agendamento do doador para daqui a `horas` (arredondado para a meia hora). */
async function agendarDaquiA(horas, { doadorId = MARIA, campanhaId = CAMPANHA_O_NEGATIVO, ...campos } = {}) {
  const inicio = new Date(Date.now() + horas * HORA);
  inicio.setMinutes(inicio.getMinutes() < 30 ? 0 : 30, 0, 0);
  const dia = diaDeHoje(inicio);
  const horario = `${String(inicio.getHours()).padStart(2, "0")}:${String(inicio.getMinutes()).padStart(2, "0")}`;

  return db.insertOne(COLECAO.AGENDAMENTOS, {
    doadorId,
    campanhaId,
    horarioDisponivelId: "65f1a2b3c4e5f6a7b8c9d0ff",
    data: diaParaIso(dia),
    horario,
    status: STATUS_AGENDAMENTO.PENDENTE,
    ...campos,
  });
}

const tipos = (lista) => lista.map(({ tipo }) => tipo);

describe("listarNotificacoes", () => {
  it("só o doador recebe notificações", async () => {
    expect(await listarNotificacoes(HEMOCENTRO)).toEqual([]);
    expect(await listarNotificacoes(null)).toEqual([]);
    expect(await listarNotificacoes({ _id: "naoexiste", perfil: PERFIL.DOADOR })).toEqual([]);
  });

  it("campanha crítica do tipo do doador aparece, como não lida", async () => {
    const lista = await listarNotificacoes(DOADORA_MARIA);

    expect(tipos(lista)).toEqual([TIPO_NOTIFICACAO.CAMPANHA_URGENTE]);
    expect(lista[0].campanhaId).toBe(CAMPANHA_O_NEGATIVO);
    expect(lista[0].titulo).toBe("Campanha crítica para O−");
    expect(lista[0].lida).toBe(false);
  });

  it("campanha de outro tipo não aparece", async () => {
    // Carlos é O+: a crítica é só de O− e a de O+ é de prioridade média
    expect(await listarNotificacoes(DOADOR_CARLOS)).toEqual([]);
  });

  it("uma campanha crítica nova aparece na próxima busca (o sino busca a cada 30 s)", async () => {
    await db.insertOne(COLECAO.CAMPANHAS, {
      hemocentroId: HEMOCENTRO_CONTAGEM,
      nomeCampanha: "O+ urgente",
      descricao: "Estoque de O+ crítico.",
      dataInicio: new Date(Date.now() - HORA).toISOString(),
      dataTermino: new Date(Date.now() + 24 * HORA).toISOString(),
      tiposSanguineosAceitos: ["O_POSITIVO"],
    });

    const lista = await listarNotificacoes(DOADOR_CARLOS);
    expect(tipos(lista)).toEqual([TIPO_NOTIFICACAO.CAMPANHA_URGENTE]);
    expect(lista[0].texto).toContain("Hemocentro Regional de Contagem");
  });

  it("agendamento amanhã: lembrete com hora e local, e sem aviso de campanha", async () => {
    await agendarDaquiA(20);
    const lista = await listarNotificacoes(DOADORA_MARIA);

    expect(tipos(lista)).toEqual([TIPO_NOTIFICACAO.LEMBRETE_AGENDAMENTO]);
    expect(lista[0].texto).toContain("Hemocentro Central de Belo Horizonte · Bloco B - Sala de Coleta Principal");
    expect(lista[0].presencaConfirmada).toBe(false);
  });

  it("agendamento daqui a mais de 24 horas ainda não gera lembrete", async () => {
    await agendarDaquiA(30);
    expect(tipos(await listarNotificacoes(DOADORA_MARIA))).toEqual([]);
  });

  it("depois de doar, avisa quando já pode doar de novo", async () => {
    await db.insertOne(COLECAO.AGENDAMENTOS, {
      doadorId: CARLOS,
      campanhaId: CAMPANHA_CONTAGEM,
      horarioDisponivelId: "65f1a2b3c4e5f6a7b8c9d0fe",
      data: diaParaIso(somarDias(diaDeHoje(), -95)),
      horario: "09:00",
      status: STATUS_AGENDAMENTO.CONCLUIDO,
    });

    expect(tipos(await listarNotificacoes(DOADOR_CARLOS))).toEqual([TIPO_NOTIFICACAO.PODE_DOAR]);
  });
});

describe("marcarComoLidas", () => {
  it("grava a hora no doador e zera as não lidas, mesmo depois de buscar de novo", async () => {
    const agora = new Date();
    const resultado = await marcarComoLidas(DOADORA_MARIA, agora);

    expect(resultado).toEqual({ ok: true, notificacoesLidasEm: agora.toISOString() });
    const doadora = await db.findOne(COLECAO.DOADORES, { _id: MARIA });
    expect(doadora.notificacoesLidasEm).toBe(agora.toISOString());

    const lista = await listarNotificacoes(DOADORA_MARIA);
    expect(lista).toHaveLength(1);
    expect(lista.every(({ lida }) => lida)).toBe(true);
  });

  it("só o doador marca; doador que não existe recebe erro", async () => {
    expect((await marcarComoLidas(HEMOCENTRO)).ok).toBe(false);
    expect((await marcarComoLidas({ _id: "naoexiste", perfil: PERFIL.DOADOR })).ok).toBe(false);
  });
});

describe("confirmarPresenca (agendamentoService)", () => {
  it("grava presencaConfirmadaEm sem mudar o status, e o lembrete passa a mostrar a confirmação", async () => {
    const agendamento = await agendarDaquiA(20);
    const agora = new Date();
    const resultado = await confirmarPresenca(agendamento._id, DOADORA_MARIA, agora);

    expect(resultado.ok).toBe(true);
    expect(resultado.agendamento.presencaConfirmadaEm).toBe(agora.toISOString());
    expect(resultado.agendamento.status).toBe(STATUS_AGENDAMENTO.PENDENTE);

    const [lembrete] = await listarNotificacoes(DOADORA_MARIA);
    expect(lembrete.presencaConfirmada).toBe(true);
  });

  it("o hemocentro vê a presença confirmada nos agendados", async () => {
    const agendamento = await agendarDaquiA(20);
    await confirmarPresenca(agendamento._id, DOADORA_MARIA);

    const [agendado] = await listarAgendadosDaCampanha(CAMPANHA_O_NEGATIVO, HEMOCENTRO);
    expect(agendado.presencaConfirmadaEm).toEqual(expect.any(String));
  });

  it("confirmar de novo responde ok e não troca a hora", async () => {
    const agendamento = await agendarDaquiA(20);
    const primeira = await confirmarPresenca(agendamento._id, DOADORA_MARIA, new Date(Date.now() - HORA));
    const segunda = await confirmarPresenca(agendamento._id, DOADORA_MARIA);

    expect(segunda.ok).toBe(true);
    expect(segunda.agendamento.presencaConfirmadaEm).toBe(primeira.agendamento.presencaConfirmadaEm);
  });

  it("só o próprio doador confirma", async () => {
    const agendamento = await agendarDaquiA(20);

    expect((await confirmarPresenca(agendamento._id, DOADOR_CARLOS)).motivo).toBe("permissao");
    expect((await confirmarPresenca(agendamento._id, HEMOCENTRO)).motivo).toBe("sessao");
    expect((await confirmarPresenca("naoexiste", DOADORA_MARIA)).motivo).toBe("inexistente");
  });

  it("só PENDENTE ou CONFIRMADO", async () => {
    const cancelado = await agendarDaquiA(20, { status: STATUS_AGENDAMENTO.CANCELADO });
    const resultado = await confirmarPresenca(cancelado._id, DOADORA_MARIA);

    expect(resultado.motivo).toBe("final");
    expect(resultado.erros.geral).toContain("cancelado");

    const confirmado = await agendarDaquiA(20, { status: STATUS_AGENDAMENTO.CONFIRMADO });
    expect((await confirmarPresenca(confirmado._id, DOADORA_MARIA)).ok).toBe(true);
  });

  it("só até o horário marcado", async () => {
    const agendamento = await agendarDaquiA(2);
    const depois = new Date(Date.now() + 3 * HORA);

    expect((await confirmarPresenca(agendamento._id, DOADORA_MARIA, depois)).motivo).toBe("passou");
  });
});
