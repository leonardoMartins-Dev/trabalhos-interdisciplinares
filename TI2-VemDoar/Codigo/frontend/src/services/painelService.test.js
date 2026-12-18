import { beforeEach, describe, expect, it } from "vitest";
import { COLECAO, PERFIL, STATUS_AGENDAMENTO } from "../constants/enums";
import { diaParaIso, somarDias } from "../utils/horarios";
import db from "./db";
import { resetar } from "./db/memoriaDb";
import { carregarPainel, funilDaCampanha, listarCampanhasComNumeros, resumirDia } from "./painelService";

// Os _id vêm do seed: d003, d004, d005 e d006 são campanhas do Hemocentro Central; d009, do de Contagem
const CENTRAL = { _id: "65f1a2b3c4e5f6a7b8c9d002", perfil: PERFIL.HEMOCENTRO };
const CONTAGEM = { _id: "65f1a2b3c4e5f6a7b8c9d008", perfil: PERFIL.HEMOCENTRO };
const DOADOR = { _id: "65f1a2b3c4e5f6a7b8c9d001", perfil: PERFIL.DOADOR };
const CAMPANHA_ATIVA = "65f1a2b3c4e5f6a7b8c9d003";
const CAMPANHA_ENCERRADA = "65f1a2b3c4e5f6a7b8c9d006";
const CAMPANHA_DE_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d009";

// 8/11/2026, meio-dia no fuso de quem roda o teste (o app calcula "hoje" no fuso local)
const AGORA = new Date(2026, 10, 8, 12, 0);
const dia = (deslocamento) => diaParaIso(somarDias("2026-11-08", deslocamento));

const interacao = (campanhaId, tipo, doadorId, deslocamentoDeDia = 0) =>
  db.insertOne(COLECAO.INTERACOES_CAMPANHA, { campanhaId, doadorId, tipo, dia: dia(deslocamentoDeDia) });

const agendamento = (campanhaId, status, deslocamentoDeDia, horarioDisponivelId) =>
  db.insertOne(COLECAO.AGENDAMENTOS, {
    campanhaId,
    doadorId: DOADOR._id,
    horarioDisponivelId,
    data: dia(deslocamentoDeDia),
    horario: "09:00",
    status,
  });

const horario = (hemocentroId, deslocamentoDeDia, horaInicio) =>
  db.insertOne(COLECAO.HORARIOS_DISPONIVEIS, {
    hemocentroId,
    enfermeiroRegistro: "COREN-MG 123456",
    data: dia(deslocamentoDeDia),
    horaInicio,
    horaTermino: "23:59",
  });

/** Monta um painel com números conhecidos para o Hemocentro Central e um agendamento do outro. */
async function montarCenario() {
  const reservado = await horario(CENTRAL._id, 0, "14:00");
  await horario(CENTRAL._id, 0, "15:00"); // livre hoje à tarde
  await horario(CENTRAL._id, 0, "08:00"); // já começou
  await horario(CENTRAL._id, 6, "09:00"); // último dia da semana
  await horario(CENTRAL._id, 7, "09:00"); // semana que vem
  await horario(CONTAGEM._id, 1, "09:00"); // de outro hemocentro: não conta

  const cancelado = await horario(CENTRAL._id, 1, "10:00"); // volta a ficar livre
  await agendamento(CAMPANHA_ATIVA, STATUS_AGENDAMENTO.PENDENTE, 0, reservado._id);
  await agendamento(CAMPANHA_ATIVA, STATUS_AGENDAMENTO.CONFIRMADO, 0, "h2");
  await agendamento(CAMPANHA_ATIVA, STATUS_AGENDAMENTO.CONCLUIDO, -5, "h3");
  await agendamento(CAMPANHA_ATIVA, STATUS_AGENDAMENTO.CANCELADO, 1, cancelado._id);
  await agendamento(CAMPANHA_ENCERRADA, STATUS_AGENDAMENTO.CONCLUIDO, -20, "h5"); // mês passado
  await agendamento(CAMPANHA_DE_CONTAGEM, STATUS_AGENDAMENTO.PENDENTE, 0, "h6"); // outro hemocentro

  await interacao(CAMPANHA_ATIVA, "VISUALIZACAO", "d1", -2);
  await interacao(CAMPANHA_ATIVA, "VISUALIZACAO", "d1", -1);
  await interacao(CAMPANHA_ATIVA, "VISUALIZACAO", "d2", -1);
  await interacao(CAMPANHA_ATIVA, "VISUALIZACAO", "d3", 0);
  await interacao(CAMPANHA_ATIVA, "VISUALIZACAO", "d4", 0);
  await interacao(CAMPANHA_ATIVA, "INTERESSE", "d1", -1);
  await interacao(CAMPANHA_ATIVA, "INTERESSE", "d2", -1);
  await interacao(CAMPANHA_ATIVA, "INTERESSE", "d3", 0);
  await interacao(CAMPANHA_ATIVA, "INTERESSE", "d4", 0);
  await interacao(CAMPANHA_ENCERRADA, "VISUALIZACAO", "d1", -9);
  await interacao(CAMPANHA_DE_CONTAGEM, "VISUALIZACAO", "d1", 0); // outro hemocentro
}

beforeEach(() => resetar());

describe("funilDaCampanha", () => {
  it("conta visualizações, interesses, agendamentos (sem cancelados) e doações concluídas", async () => {
    await montarCenario();

    expect(await funilDaCampanha(CAMPANHA_ATIVA, CENTRAL, AGORA)).toEqual({
      campanhaId: CAMPANHA_ATIVA,
      visualizacoes: 5,
      interesses: 4,
      agendamentos: 3,
      concluidos: 1,
      atualizadoEm: AGORA.toISOString(),
    });
  });

  it("não mistura os números de outras campanhas", async () => {
    await montarCenario();

    expect(await funilDaCampanha(CAMPANHA_ENCERRADA, CENTRAL, AGORA)).toMatchObject({
      visualizacoes: 1,
      interesses: 0,
      agendamentos: 1,
      concluidos: 1,
    });
  });

  it("campanha sem nenhuma interação ou agendamento: tudo zero", async () => {
    expect(await funilDaCampanha(CAMPANHA_ATIVA, CENTRAL, AGORA)).toMatchObject({
      visualizacoes: 0,
      interesses: 0,
      agendamentos: 0,
      concluidos: 0,
    });
  });

  it("outro hemocentro não vê os números da campanha", async () => {
    await montarCenario();

    expect(await funilDaCampanha(CAMPANHA_ATIVA, CONTAGEM, AGORA)).toBeNull();
  });

  it("doador, visitante e campanha que não existe não recebem funil", async () => {
    await montarCenario();

    expect(await funilDaCampanha(CAMPANHA_ATIVA, DOADOR, AGORA)).toBeNull();
    expect(await funilDaCampanha(CAMPANHA_ATIVA, null, AGORA)).toBeNull();
    expect(await funilDaCampanha("65f1a2b3c4e5f6a7b8c9d0ee", CENTRAL, AGORA)).toBeNull();
    expect(await funilDaCampanha("", CENTRAL, AGORA)).toBeNull();
  });
});

describe("resumirDia", () => {
  it("calcula os quatro números só com o que é do hemocentro", async () => {
    await montarCenario();

    expect(await resumirDia(CENTRAL, AGORA)).toEqual({
      agendadosHoje: 2, // pendente e confirmado de hoje; o cancelado de amanhã e o do outro hemocentro ficam de fora
      aguardandoConfirmacao: 1, // o pendente do outro hemocentro não conta
      concluidosNoMes: 1, // a concluída de 20 dias atrás é do mês passado
      horariosLivresNaSemana: 3, // 15:00 de hoje, o de amanhã que foi cancelado e o do último dia
    });
  });

  it("o outro hemocentro vê só os seus números", async () => {
    await montarCenario();

    expect(await resumirDia(CONTAGEM, AGORA)).toEqual({
      agendadosHoje: 1,
      aguardandoConfirmacao: 1,
      concluidosNoMes: 0,
      horariosLivresNaSemana: 1,
    });
  });

  it("hemocentro sem movimento: tudo zero", async () => {
    expect(await resumirDia(CENTRAL, AGORA)).toEqual({
      agendadosHoje: 0,
      aguardandoConfirmacao: 0,
      concluidosNoMes: 0,
      horariosLivresNaSemana: 0,
    });
  });

  it("quem não é hemocentro não recebe resumo", async () => {
    expect(await resumirDia(DOADOR, AGORA)).toBeNull();
    expect(await resumirDia(null, AGORA)).toBeNull();
  });
});

describe("listarCampanhasComNumeros", () => {
  it("devolve as campanhas do hemocentro da mais recente para a mais antiga, cada uma com o funil", async () => {
    await montarCenario();

    const campanhas = await listarCampanhasComNumeros(CENTRAL, AGORA);

    // d005 começa depois de todas, d003 e d004 já começaram, d006 é a mais antiga
    expect(campanhas.map(({ _id }) => _id)).toEqual([
      "65f1a2b3c4e5f6a7b8c9d005",
      CAMPANHA_ATIVA,
      "65f1a2b3c4e5f6a7b8c9d004",
      CAMPANHA_ENCERRADA,
    ]);
    const ativa = campanhas.find(({ _id }) => _id === CAMPANHA_ATIVA);
    expect(ativa.funil).toEqual({ visualizacoes: 5, interesses: 4, agendamentos: 3, concluidos: 1 });
  });

  it("traz status, prazo e tipos para a tabela, sem dados de login do hemocentro", async () => {
    const campanhas = await listarCampanhasComNumeros(CENTRAL, new Date());
    const ativa = campanhas.find(({ _id }) => _id === CAMPANHA_ATIVA);

    expect(ativa).toMatchObject({
      status: "ATIVA",
      prioridade: "CRITICA",
      tiposSanguineosAceitos: ["O_NEGATIVO"],
    });
    expect(ativa.prazo).toEqual({ rotulo: "Prazo", valor: expect.any(String) });
    expect(JSON.stringify(campanhas)).not.toMatch(/senhaHash|cnpj|email/);
  });

  it("outro hemocentro não vê as campanhas nem os números do primeiro", async () => {
    await montarCenario();

    const campanhas = await listarCampanhasComNumeros(CONTAGEM, AGORA);

    expect(campanhas.map(({ _id }) => _id)).toEqual([CAMPANHA_DE_CONTAGEM]);
    expect(campanhas[0].funil).toEqual({ visualizacoes: 1, interesses: 0, agendamentos: 1, concluidos: 0 });
  });

  it("doador e visitante recebem lista vazia", async () => {
    expect(await listarCampanhasComNumeros(DOADOR, AGORA)).toEqual([]);
    expect(await listarCampanhasComNumeros(null, AGORA)).toEqual([]);
  });

  it("os números da tabela batem com o funil da mesma campanha", async () => {
    await montarCenario();

    const campanhas = await listarCampanhasComNumeros(CENTRAL, AGORA);
    for (const { _id, funil } of campanhas) {
      const { campanhaId: _campanhaId, atualizadoEm: _atualizadoEm, ...funilSozinho } = await funilDaCampanha(_id, CENTRAL, AGORA);
      expect(funil).toEqual(funilSozinho);
    }
  });
});

describe("carregarPainel", () => {
  it("junta resumo, campanhas com funil e o instante da busca", async () => {
    await montarCenario();

    const painel = await carregarPainel(CENTRAL, AGORA);

    expect(painel.resumo).toEqual(await resumirDia(CENTRAL, AGORA));
    expect(painel.campanhas).toEqual(await listarCampanhasComNumeros(CENTRAL, AGORA));
    expect(painel.atualizadoEm).toBe(AGORA.toISOString());
  });

  it("a busca seguinte já traz o agendamento novo (atualização a cada 30 s, sem recarregar)", async () => {
    await montarCenario();
    const antes = await carregarPainel(CENTRAL, AGORA);

    await agendamento(CAMPANHA_ATIVA, STATUS_AGENDAMENTO.PENDENTE, 2, "h9");
    const depois = await carregarPainel(CENTRAL, AGORA);

    const funil = (painel) => painel.campanhas.find(({ _id }) => _id === CAMPANHA_ATIVA).funil;
    expect(funil(depois).agendamentos).toBe(funil(antes).agendamentos + 1);
    expect(depois.resumo.aguardandoConfirmacao).toBe(antes.resumo.aguardandoConfirmacao + 1);
  });

  it("quem não é hemocentro não recebe painel", async () => {
    expect(await carregarPainel(DOADOR, AGORA)).toBeNull();
    expect(await carregarPainel(null, AGORA)).toBeNull();
  });
});
