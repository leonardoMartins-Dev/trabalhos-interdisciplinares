import { beforeEach, describe, expect, it } from "vitest";
import {
  COLECAO,
  PERFIL,
  STATUS_AGENDAMENTO,
  TIPO_SANGUINEO,
} from "../constants/enums";
import { diaDeHoje, diaParaIso, somarDias } from "../utils/horarios";
import db from "./db";
import { resetar } from "./db/memoriaDb";
import {
  agendarDoacao,
  cancelarAgendamento,
  confirmarPresenca,
  listarAgendamentosDoDoador,
  listarDiasDisponiveis,
  listarHorariosLivres,
} from "./agendamentoService";

const ID_CENTRAL = "65f1a2b3c4e5f6a7b8c9d002";
const ID_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d008";
const CAMPANHA = "65f1a2b3c4e5f6a7b8c9d003";
const CAMPANHA_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d009";
const ID_DOADOR = "65f1a2b3c4e5f6a7b8c9d001";
const DOADOR = { _id: ID_DOADOR, perfil: PERFIL.DOADOR };
const amanha = somarDias(diaDeHoje(), 1);

beforeEach(() => resetar());

async function criarHorario({
  hemocentroId = ID_CENTRAL,
  dia = amanha,
  horaInicio = "09:00",
  horaTermino = "09:30",
  _id,
} = {}) {
  return db.insertOne(COLECAO.HORARIOS_DISPONIVEIS, {
    ...(_id ? { _id } : {}),
    hemocentroId,
    enfermeiroRegistro: "COREN-MG 123456",
    data: diaParaIso(dia),
    horaInicio,
    horaTermino,
  });
}

async function reservar(
  horario,
  doadorId = "outro",
  status = STATUS_AGENDAMENTO.PENDENTE
) {
  return db.insertOne(COLECAO.AGENDAMENTOS, {
    doadorId,
    campanhaId: CAMPANHA,
    horarioDisponivelId: horario._id,
    data: horario.data,
    horario: horario.horaInicio,
    status,
  });
}

describe("agendarDoacao", () => {
  it("recusa sessão ausente, hemocentro e doador removido", async () => {
    expect((await agendarDoacao({}, null)).motivo).toBe("login");
    expect(
      (await agendarDoacao({}, { _id: ID_CENTRAL, perfil: PERFIL.HEMOCENTRO })).motivo
    ).toBe("login");
    expect(
      (await agendarDoacao({}, { _id: "ausente", perfil: PERFIL.DOADOR })).motivo
    ).toBe("login");
  });

  it("recusa campanha inexistente, agendada e encerrada", async () => {
    const horario = await criarHorario();
    const campanhas = [
      "ausente",
      "65f1a2b3c4e5f6a7b8c9d005",
      "65f1a2b3c4e5f6a7b8c9d006",
    ];

    for (const campanhaId of campanhas) {
      const resultado = await agendarDoacao(
        { campanhaId, horarioDisponivelId: horario._id },
        DOADOR
      );
      expect(resultado.motivo).toBe("campanha");
    }
  });

  it("recusa horário ausente, de outro hemocentro, reservado, passado ou além do término", async () => {
    const outro = await criarHorario({ hemocentroId: ID_CONTAGEM });
    const passado = await criarHorario({ dia: somarDias(diaDeHoje(), -1) });
    const horario = await criarHorario();
    await reservar(horario);
    const futuro = somarDias(diaDeHoje(), 30);
    const foraDoPrazo = await criarHorario({ dia: futuro });
    const ids = ["ausente", outro._id, passado._id, horario._id, foraDoPrazo._id];

    for (const horarioDisponivelId of ids) {
      const resultado = await agendarDoacao(
        { campanhaId: CAMPANHA, horarioDisponivelId },
        DOADOR
      );
      expect(resultado.motivo).toBe("horario");
    }
  });

  it("recusa doador com outro agendamento ativo", async () => {
    const horario = await criarHorario();
    const outroHorario = await criarHorario({ dia: somarDias(amanha, 1) });
    await reservar(outroHorario, ID_DOADOR, STATUS_AGENDAMENTO.CONFIRMADO);

    const resultado = await agendarDoacao(
      { campanhaId: CAMPANHA, horarioDisponivelId: horario._id },
      DOADOR
    );
    expect(resultado.motivo).toBe("ja-agendado");
  });

  it("recusa tipo incompatível e telefone ausente", async () => {
    const horario = await criarHorario();
    await db.updateOne(COLECAO.DOADORES, ID_DOADOR, {
      tipoSanguineo: TIPO_SANGUINEO.A_POSITIVO,
    });

    let resultado = await agendarDoacao(
      { campanhaId: CAMPANHA, horarioDisponivelId: horario._id },
      DOADOR
    );
    expect(resultado.motivo).toBe("tipo");

    await db.updateOne(COLECAO.DOADORES, ID_DOADOR, {
      tipoSanguineo: TIPO_SANGUINEO.O_NEGATIVO,
      telefone: null,
    });
    resultado = await agendarDoacao(
      { campanhaId: CAMPANHA, horarioDisponivelId: horario._id },
      DOADOR
    );
    expect(resultado.motivo).toBe("telefone");
  });

  it("salva o documento completo com dados atuais do doador", async () => {
    const horario = await criarHorario();
    await db.updateOne(COLECAO.DOADORES, ID_DOADOR, {
      tipoSanguineo: TIPO_SANGUINEO.O_NEGATIVO,
    });

    const resultado = await agendarDoacao(
      { campanhaId: CAMPANHA, horarioDisponivelId: horario._id },
      DOADOR
    );
    expect(resultado).toEqual({
      ok: true,
      agendamento: {
        _id: resultado.agendamento._id,
        doadorId: ID_DOADOR,
        campanhaId: CAMPANHA,
        horarioDisponivelId: horario._id,
        data: horario.data,
        horario: "09:00",
        status: STATUS_AGENDAMENTO.PENDENTE,
      },
    });
    expect(
      await db.findOne(COLECAO.AGENDAMENTOS, { _id: resultado.agendamento._id })
    ).toEqual(resultado.agendamento);
  });

  it("aceita tipo desconhecido e agendamentos cancelado/concluído não bloqueiam", async () => {
    const horario1 = await criarHorario();
    const horario2 = await criarHorario({ dia: somarDias(amanha, 1) });
    await db.updateOne(COLECAO.DOADORES, ID_DOADOR, {
      tipoSanguineo: TIPO_SANGUINEO.DESCONHECIDO,
    });
    await reservar(horario1, ID_DOADOR, STATUS_AGENDAMENTO.CANCELADO);
    await reservar(horario2, ID_DOADOR, STATUS_AGENDAMENTO.CONCLUIDO);

    const resultado = await agendarDoacao(
      { campanhaId: CAMPANHA, horarioDisponivelId: horario1._id },
      DOADOR
    );
    expect(resultado.ok).toBe(true);
  });
});

describe("listagens", () => {
  it("lista dias e horários do hemocentro, com lotação, sem horários inválidos", async () => {
    const primeiro = await criarHorario({
      dia: amanha,
      horaInicio: "13:00",
      horaTermino: "13:30",
    });
    await reservar(primeiro);
    const segundo = await criarHorario({
      dia: amanha,
      horaInicio: "13:30",
      horaTermino: "14:00",
    });
    await reservar(segundo);
    await criarHorario({
      dia: amanha,
      horaInicio: "14:00",
      horaTermino: "14:30",
    });
    await criarHorario({
      hemocentroId: ID_CONTAGEM,
      dia: amanha,
      horaInicio: "11:00",
    });
    await criarHorario({
      dia: somarDias(diaDeHoje(), -1),
      horaInicio: "10:30",
      horaTermino: "11:00",
    });

    const dias = await listarDiasDisponiveis(CAMPANHA);
    expect(dias.find((item) => item.dia === amanha)).toEqual({
      dia: amanha,
      livres: 1,
      lotado: false,
    });
    const horarios = await listarHorariosLivres(CAMPANHA, amanha);
    expect(horarios.map(({ horaInicio, livre }) => [horaInicio, livre])).toEqual([
      ["13:00", false],
      ["13:30", false],
      ["14:00", true],
    ]);
  });

  it("marca o dia lotado e terminais não reservam", async () => {
    const horario = await criarHorario();
    await reservar(horario, "outro", STATUS_AGENDAMENTO.CANCELADO);

    let dias = await listarDiasDisponiveis(CAMPANHA);
    expect(dias[0]).toEqual({ dia: amanha, livres: 1, lotado: false });
    await reservar(horario);
    dias = await listarDiasDisponiveis(CAMPANHA);
    expect(dias[0]).toEqual({ dia: amanha, livres: 0, lotado: true });
  });

  it("campanha inválida e dia inválido dão listas vazias", async () => {
    expect(await listarDiasDisponiveis("ausente")).toEqual([]);
    expect(await listarDiasDisponiveis("65f1a2b3c4e5f6a7b8c9d005")).toEqual([]);
    expect(await listarHorariosLivres(CAMPANHA, "2026-02-31")).toEqual([]);
    expect(await listarHorariosLivres(CAMPANHA_CONTAGEM, amanha)).toEqual([]);
  });
});

// ---------- Meus agendamentos (Henrique, artefato 4) ----------

const CAMPANHA_ENCERRADA = "65f1a2b3c4e5f6a7b8c9d006";
const OUTRO_DOADOR = { _id: "65f1a2b3c4e5f6a7b8c9d010", perfil: PERFIL.DOADOR };

// Agendamento de uma campanha à escolha (o `reservar` acima usa sempre a campanha do O−)
const guardar = (horario, status, { doadorId = ID_DOADOR, campanhaId = CAMPANHA } = {}) =>
  db.insertOne(COLECAO.AGENDAMENTOS, {
    doadorId,
    campanhaId,
    horarioDisponivelId: horario._id,
    data: horario.data,
    horario: horario.horaInicio,
    status,
  });

describe("listarAgendamentosDoDoador", () => {
  it("separa o agendamento em aberto do histórico e junta campanha e hemocentro", async () => {
    const proximoHorario = await criarHorario({ dia: amanha });
    const passadoHorario = await criarHorario({ dia: somarDias(diaDeHoje(), -5), horaInicio: "10:30" });
    await guardar(proximoHorario, STATUS_AGENDAMENTO.CONFIRMADO);
    await guardar(passadoHorario, STATUS_AGENDAMENTO.CONCLUIDO, { campanhaId: CAMPANHA_ENCERRADA });

    const { proximo, historico } = await listarAgendamentosDoDoador(ID_DOADOR, DOADOR);

    expect(proximo).toEqual({
      _id: proximo._id,
      data: proximoHorario.data,
      horario: "09:00",
      status: STATUS_AGENDAMENTO.CONFIRMADO,
      campanha: {
        _id: CAMPANHA,
        nomeCampanha: "Estoque de O− em nível crítico",
        tiposSanguineosAceitos: [TIPO_SANGUINEO.O_NEGATIVO],
      },
      hemocentro: {
        nome: "Hemocentro Central de Belo Horizonte",
        endereco: "Alameda Ezequiel Dias, 321 - Santa Efigênia, Belo Horizonte - MG",
        localColeta: "Bloco B - Sala de Coleta Principal",
      },
    });
    expect(historico).toHaveLength(1);
    expect(historico[0].campanha.nomeCampanha).toBe("Semana do doador O+");
    expect(historico[0].status).toBe(STATUS_AGENDAMENTO.CONCLUIDO);
  });

  it("não devolve dados de login do hemocentro nem agendamentos de outros doadores", async () => {
    const horario = await criarHorario();
    const outroHorario = await criarHorario({ horaInicio: "10:00", horaTermino: "10:30" });
    await guardar(horario, STATUS_AGENDAMENTO.PENDENTE);
    await guardar(outroHorario, STATUS_AGENDAMENTO.PENDENTE, { doadorId: OUTRO_DOADOR._id });

    const { proximo, historico } = await listarAgendamentosDoDoador(ID_DOADOR, DOADOR);

    expect(proximo.horario).toBe("09:00");
    expect(historico).toEqual([]);
    for (const campo of ["senhaHash", "email", "cnpj"]) {
      expect(proximo.hemocentro).not.toHaveProperty(campo);
    }
  });

  it("ordena o histórico do mais recente para o mais antigo", async () => {
    const antigo = await criarHorario({ dia: somarDias(diaDeHoje(), -30) });
    const recente = await criarHorario({ dia: somarDias(diaDeHoje(), -3) });
    await guardar(antigo, STATUS_AGENDAMENTO.CANCELADO);
    await guardar(recente, STATUS_AGENDAMENTO.CONCLUIDO);

    const { proximo, historico } = await listarAgendamentosDoDoador(ID_DOADOR, DOADOR);

    expect(proximo).toBeNull();
    expect(historico.map(({ data }) => data.slice(0, 10))).toEqual([
      somarDias(diaDeHoje(), -3),
      somarDias(diaDeHoje(), -30),
    ]);
  });

  it("doador sem agendamentos recebe próximo null e histórico vazio", async () => {
    expect(await listarAgendamentosDoDoador(ID_DOADOR, DOADOR)).toEqual({ proximo: null, historico: [] });
  });

  it("campanha apagada vem como null e o hemocentro é achado pelo horário", async () => {
    const horario = await criarHorario({ dia: somarDias(diaDeHoje(), -2) });
    await guardar(horario, STATUS_AGENDAMENTO.CONCLUIDO);
    await db.deleteOne(COLECAO.CAMPANHAS, CAMPANHA);

    const { historico } = await listarAgendamentosDoDoador(ID_DOADOR, DOADOR);

    expect(historico[0].campanha).toBeNull();
    expect(historico[0].hemocentro.nome).toBe("Hemocentro Central de Belo Horizonte");
  });

  it("só o próprio doador vê os agendamentos: os outros recebem a lista vazia", async () => {
    await guardar(await criarHorario(), STATUS_AGENDAMENTO.PENDENTE);
    const vazio = { proximo: null, historico: [] };

    expect(await listarAgendamentosDoDoador(ID_DOADOR, null)).toEqual(vazio);
    expect(await listarAgendamentosDoDoador(ID_DOADOR, OUTRO_DOADOR)).toEqual(vazio);
    expect(
      await listarAgendamentosDoDoador(ID_DOADOR, { _id: ID_DOADOR, perfil: PERFIL.HEMOCENTRO })
    ).toEqual(vazio);
    expect(await listarAgendamentosDoDoador(undefined, DOADOR)).toEqual(vazio);
  });
});

describe("cancelarAgendamento", () => {
  it("cancela agendamento PENDENTE ou CONFIRMADO do próprio doador", async () => {
    for (const status of [STATUS_AGENDAMENTO.PENDENTE, STATUS_AGENDAMENTO.CONFIRMADO]) {
      await resetar();
      const agendamento = await guardar(await criarHorario(), status);

      const resultado = await cancelarAgendamento(agendamento._id, DOADOR);

      expect(resultado.ok).toBe(true);
      expect(resultado.agendamento.status).toBe(STATUS_AGENDAMENTO.CANCELADO);
      expect(await db.findOne(COLECAO.AGENDAMENTOS, { _id: agendamento._id })).toEqual({
        ...agendamento,
        status: STATUS_AGENDAMENTO.CANCELADO,
      });
    }
  });

  it("libera o horário e o doador pode agendar de novo", async () => {
    const horario = await criarHorario();
    const agendamento = await guardar(horario, STATUS_AGENDAMENTO.PENDENTE);
    expect((await listarHorariosLivres(CAMPANHA, amanha))[0].livre).toBe(false);

    await cancelarAgendamento(agendamento._id, DOADOR);

    expect((await listarHorariosLivres(CAMPANHA, amanha))[0].livre).toBe(true);
    // A campanha do exemplo procura O−; o doador do seed é O+
    await db.updateOne(COLECAO.DOADORES, ID_DOADOR, { tipoSanguineo: TIPO_SANGUINEO.O_NEGATIVO });
    const novo = await agendarDoacao(
      { campanhaId: CAMPANHA, horarioDisponivelId: horario._id },
      DOADOR
    );
    expect(novo.ok).toBe(true);
  });

  it("move o agendamento cancelado para o histórico", async () => {
    const agendamento = await guardar(await criarHorario(), STATUS_AGENDAMENTO.PENDENTE);
    await cancelarAgendamento(agendamento._id, DOADOR);

    const { proximo, historico } = await listarAgendamentosDoDoador(ID_DOADOR, DOADOR);

    expect(proximo).toBeNull();
    expect(historico.map(({ _id, status }) => [_id, status])).toEqual([
      [agendamento._id, STATUS_AGENDAMENTO.CANCELADO],
    ]);
  });

  it("recusa sessão ausente e hemocentro", async () => {
    const agendamento = await guardar(await criarHorario(), STATUS_AGENDAMENTO.PENDENTE);

    expect((await cancelarAgendamento(agendamento._id, null)).motivo).toBe("sessao");
    expect(
      (await cancelarAgendamento(agendamento._id, { _id: ID_CENTRAL, perfil: PERFIL.HEMOCENTRO })).motivo
    ).toBe("sessao");
  });

  it("recusa agendamento inexistente", async () => {
    expect((await cancelarAgendamento("ausente", DOADOR)).motivo).toBe("inexistente");
    expect((await cancelarAgendamento(undefined, DOADOR)).motivo).toBe("inexistente");
  });

  it("recusa o agendamento de outro doador e não altera nada", async () => {
    const agendamento = await guardar(await criarHorario(), STATUS_AGENDAMENTO.PENDENTE, {
      doadorId: OUTRO_DOADOR._id,
    });

    const resultado = await cancelarAgendamento(agendamento._id, DOADOR);

    expect(resultado.motivo).toBe("permissao");
    expect((await db.findOne(COLECAO.AGENDAMENTOS, { _id: agendamento._id })).status).toBe(
      STATUS_AGENDAMENTO.PENDENTE
    );
  });

  it("recusa agendamento concluído ou já cancelado, dizendo a situação", async () => {
    const concluido = await guardar(await criarHorario(), STATUS_AGENDAMENTO.CONCLUIDO);
    const cancelado = await guardar(
      await criarHorario({ horaInicio: "10:00", horaTermino: "10:30" }),
      STATUS_AGENDAMENTO.CANCELADO
    );

    const resultadoConcluido = await cancelarAgendamento(concluido._id, DOADOR);
    const resultadoCancelado = await cancelarAgendamento(cancelado._id, DOADOR);

    expect(resultadoConcluido).toMatchObject({ ok: false, motivo: "final" });
    expect(resultadoConcluido.erros.geral).toContain("concluído");
    expect(resultadoCancelado.erros.geral).toContain("cancelado");
    expect((await db.findOne(COLECAO.AGENDAMENTOS, { _id: concluido._id })).status).toBe(
      STATUS_AGENDAMENTO.CONCLUIDO
    );
  });

  it("só cancela até o horário marcado", async () => {
    const agendamento = await guardar(await criarHorario(), STATUS_AGENDAMENTO.CONFIRMADO);
    const noHorario = new Date(`${amanha}T09:00:00`);

    const recusado = await cancelarAgendamento(agendamento._id, DOADOR, noHorario);
    expect(recusado.motivo).toBe("passou");
    expect((await db.findOne(COLECAO.AGENDAMENTOS, { _id: agendamento._id })).status).toBe(
      STATUS_AGENDAMENTO.CONFIRMADO
    );

    const aceito = await cancelarAgendamento(agendamento._id, DOADOR, new Date(`${amanha}T08:59:00`));
    expect(aceito.ok).toBe(true);
  });
});

describe("confirmarPresenca", () => {
  it("registra a confirmação do próprio doador em agendamento aberto", async () => {
    const horario = await criarHorario();
    const agendamento = await guardar(horario, STATUS_AGENDAMENTO.PENDENTE);
    const agora = new Date(Date.parse(`${horario.data.slice(0, 10)}T00:00:00.000Z`) - 86400000);

    const resultado = await confirmarPresenca(agendamento._id, DOADOR, agora);

    expect(resultado.ok).toBe(true);
    expect(resultado.agendamento.presencaConfirmadaEm).toBe(agora.toISOString());
    expect(await db.findOne(COLECAO.AGENDAMENTOS, { _id: agendamento._id })).toMatchObject({
      presencaConfirmadaEm: agora.toISOString(),
    });
  });

  it("recusa sessão, outro doador e agendamento inexistente", async () => {
    expect((await confirmarPresenca("ausente", null)).motivo).toBe("sessao");
    expect((await confirmarPresenca("ausente", DOADOR)).motivo).toBe("inexistente");

    const horario = await criarHorario();
    const agendamento = await guardar(horario, STATUS_AGENDAMENTO.PENDENTE);
    expect((await confirmarPresenca(agendamento._id, OUTRO_DOADOR)).motivo).toBe(
      "permissao"
    );
  });

  it("recusa agendamento terminal ou horário que já passou", async () => {
    const horario = await criarHorario();
    const cancelado = await guardar(horario, STATUS_AGENDAMENTO.CANCELADO);
    expect((await confirmarPresenca(cancelado._id, DOADOR)).motivo).toBe("final");

    const outroHorario = await criarHorario({ horaInicio: "10:00", horaTermino: "10:30" });
    const pendente = await guardar(outroHorario, STATUS_AGENDAMENTO.PENDENTE);
    const depois = new Date(`${outroHorario.data.slice(0, 10)}T10:01:00`);
    expect((await confirmarPresenca(pendente._id, DOADOR, depois)).motivo).toBe("passou");
  });

  it("é idempotente para uma presença já confirmada", async () => {
    const horario = await criarHorario();
    const marcadaEm = "2026-11-14T12:00:00.000Z";
    const agendamento = await guardar(horario, STATUS_AGENDAMENTO.CONFIRMADO);
    await db.updateOne(COLECAO.AGENDAMENTOS, agendamento._id, {
      presencaConfirmadaEm: marcadaEm,
    });

    const resultado = await confirmarPresenca(agendamento._id, DOADOR, new Date("2026-11-16"));
    expect(resultado.ok).toBe(true);
    expect(resultado.agendamento.presencaConfirmadaEm).toBe(marcadaEm);
  });
});
