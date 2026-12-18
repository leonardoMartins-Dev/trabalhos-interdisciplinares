import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  COLECAO,
  PERFIL,
  RANK_DOADOR,
  STATUS_AGENDAMENTO,
  TIPO_SANGUINEO,
} from "../constants/enums";
import { diaDeHoje, diaParaIso, somarDias } from "../utils/horarios";
import db from "./db";
import { resetar } from "./db/memoriaDb";
import { agendarDoacao, listarDiasDisponiveis, listarHorariosLivres } from "./agendamentoService";
import { atualizarStatus, concluirDoacao, listarAgendadosDaCampanha } from "./agendadosService";

const ID_CENTRAL = "65f1a2b3c4e5f6a7b8c9d002";
const ID_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d008";
const CAMPANHA = "65f1a2b3c4e5f6a7b8c9d003";
const ID_DOADOR = "65f1a2b3c4e5f6a7b8c9d001";
const DOADOR = { _id: ID_DOADOR, perfil: PERFIL.DOADOR };
// Dono da campanha CAMPANHA (Hemocentro Central) e o outro hemocentro do seed
const HEMOCENTRO_DONO = { _id: ID_CENTRAL, perfil: PERFIL.HEMOCENTRO };
const OUTRO_HEMOCENTRO = { _id: ID_CONTAGEM, perfil: PERFIL.HEMOCENTRO };
const amanha = somarDias(diaDeHoje(), 1);

beforeEach(() => resetar());

async function criarHorario({
  hemocentroId = ID_CENTRAL,
  dia = amanha,
  horaInicio = "09:00",
  horaTermino = "09:30",
} = {}) {
  return db.insertOne(COLECAO.HORARIOS_DISPONIVEIS, {
    hemocentroId,
    enfermeiroRegistro: "COREN-MG 123456",
    data: diaParaIso(dia),
    horaInicio,
    horaTermino,
  });
}

async function reservar(horario, doadorId = "outro", status = STATUS_AGENDAMENTO.PENDENTE) {
  return db.insertOne(COLECAO.AGENDAMENTOS, {
    doadorId,
    campanhaId: CAMPANHA,
    horarioDisponivelId: horario._id,
    data: horario.data,
    horario: horario.horaInicio,
    status,
  });
}

const { PENDENTE, CONFIRMADO, CONCLUIDO, CANCELADO } = STATUS_AGENDAMENTO;

const statusSalvo = async (id) => (await db.findOne(COLECAO.AGENDAMENTOS, { _id: id })).status;
const doadorSalvo = () => db.findOne(COLECAO.DOADORES, { _id: ID_DOADOR });

describe("listarAgendadosDaCampanha", () => {
  it("lista todos os agendados da campanha, com os dados públicos do doador, em ordem", async () => {
    const tarde = await criarHorario({ horaInicio: "14:00", horaTermino: "14:30" });
    const manha = await criarHorario({ horaInicio: "09:00", horaTermino: "09:30" });
    const depois = await criarHorario({
      dia: somarDias(amanha, 1),
      horaInicio: "08:00",
      horaTermino: "08:30",
    });
    await reservar(depois, ID_DOADOR, CANCELADO);
    await reservar(tarde, ID_DOADOR, CONCLUIDO);
    const comPresenca = await reservar(manha, ID_DOADOR, CONFIRMADO);
    await db.updateOne(COLECAO.AGENDAMENTOS, comPresenca._id, {
      presencaConfirmadaEm: "2026-11-15T12:00:00.000Z",
    });
    await db.insertOne(COLECAO.AGENDAMENTOS, {
      doadorId: ID_DOADOR,
      campanhaId: "outra",
      data: tarde.data,
      horario: "15:00",
      status: PENDENTE,
    });

    const lista = await listarAgendadosDaCampanha(CAMPANHA, HEMOCENTRO_DONO);

    expect(lista.map(({ horario, status }) => [horario, status])).toEqual([
      ["09:00", CONFIRMADO],
      ["14:00", CONCLUIDO],
      ["08:00", CANCELADO],
    ]);
    // toEqual confere também que nenhum outro dado do doador (CPF, e-mail, senha) vem junto
    expect(lista[0]).toEqual({
      _id: expect.any(String),
      data: manha.data,
      horario: "09:00",
      status: CONFIRMADO,
      presencaConfirmadaEm: "2026-11-15T12:00:00.000Z",
      nomeDoador: "Carlos Eduardo Silva",
      tipoSanguineo: TIPO_SANGUINEO.O_POSITIVO,
      telefone: "(31) 99887-7665",
      qtdDoacoes: 3,
    });
  });

  it("só o hemocentro dono da campanha vê os agendados", async () => {
    await reservar(await criarHorario());

    expect(await listarAgendadosDaCampanha(CAMPANHA, HEMOCENTRO_DONO)).toHaveLength(1);

    for (const usuario of [OUTRO_HEMOCENTRO, DOADOR, null, undefined]) {
      expect(await listarAgendadosDaCampanha(CAMPANHA, usuario)).toEqual([]);
    }
    expect(await listarAgendadosDaCampanha("ausente", HEMOCENTRO_DONO)).toEqual([]);
    expect(await listarAgendadosDaCampanha(undefined, HEMOCENTRO_DONO)).toEqual([]);
  });
});

describe("atualizarStatus", () => {
  const TODOS = Object.values(STATUS_AGENDAMENTO);
  const PERMITIDAS = [
    [PENDENTE, CONFIRMADO],
    [PENDENTE, CANCELADO],
    [CONFIRMADO, CONCLUIDO],
    [CONFIRMADO, CANCELADO],
  ];

  it("confirma um agendamento pendente", async () => {
    const agendamento = await reservar(await criarHorario());

    const resultado = await atualizarStatus(agendamento._id, CONFIRMADO, HEMOCENTRO_DONO);

    expect(resultado.ok).toBe(true);
    expect(resultado.agendamento.status).toBe(CONFIRMADO);
    expect(await statusSalvo(agendamento._id)).toBe(CONFIRMADO);
  });

  it("cancela um agendamento pendente e um confirmado", async () => {
    const horario = await criarHorario();

    for (const inicial of [PENDENTE, CONFIRMADO]) {
      const agendamento = await reservar(horario, "outro", inicial);

      const resultado = await atualizarStatus(agendamento._id, CANCELADO, HEMOCENTRO_DONO);

      expect(resultado.ok).toBe(true);
      expect(await statusSalvo(agendamento._id)).toBe(CANCELADO);
    }
  });

  it("recusa toda mudança fora da tabela e não grava nada", async () => {
    const horario = await criarHorario();

    for (const de of TODOS) {
      for (const para of TODOS) {
        if (PERMITIDAS.some(([a, b]) => a === de && b === para)) continue;

        const agendamento = await reservar(horario, "outro", de);
        const resultado = await atualizarStatus(agendamento._id, para, HEMOCENTRO_DONO);

        expect(resultado.ok, `${de} → ${para}`).toBe(false);
        expect(resultado.motivo, `${de} → ${para}`).toBe("transicao");
        expect(await statusSalvo(agendamento._id), `${de} → ${para}`).toBe(de);
      }
    }
  });

  it("explica por que a mudança foi recusada", async () => {
    const horario = await criarHorario();
    const cancelado = await reservar(horario, "outro", CANCELADO);
    const pendente = await reservar(horario, "outro", PENDENTE);

    expect((await atualizarStatus(cancelado._id, CONFIRMADO, HEMOCENTRO_DONO)).erros.geral).toBe(
      "Agendamento cancelado não muda mais."
    );
    expect((await atualizarStatus(pendente._id, CONCLUIDO, HEMOCENTRO_DONO)).erros.geral).toBe(
      "Só dá para concluir a doação de um agendamento confirmado."
    );
    expect((await atualizarStatus(pendente._id, "XPTO", HEMOCENTRO_DONO)).motivo).toBe("transicao");
  });

  it("recusa outro hemocentro, doador e quem não entrou, sem alterar o agendamento", async () => {
    const agendamento = await reservar(await criarHorario());

    for (const usuario of [OUTRO_HEMOCENTRO, DOADOR, null, undefined]) {
      const resultado = await atualizarStatus(agendamento._id, CONFIRMADO, usuario);

      expect(resultado.ok).toBe(false);
      expect(resultado.motivo).toBe("permissao");
    }
    expect(await statusSalvo(agendamento._id)).toBe(PENDENTE);
  });

  it("recusa agendamento que não existe ou cuja campanha não existe mais", async () => {
    expect((await atualizarStatus("ausente", CONFIRMADO, HEMOCENTRO_DONO)).motivo).toBe("inexistente");
    expect((await atualizarStatus(undefined, CONFIRMADO, HEMOCENTRO_DONO)).motivo).toBe("inexistente");

    const orfao = await db.insertOne(COLECAO.AGENDAMENTOS, {
      doadorId: ID_DOADOR,
      campanhaId: "removida",
      horarioDisponivelId: "x",
      data: diaParaIso(amanha),
      horario: "09:00",
      status: PENDENTE,
    });
    expect((await atualizarStatus(orfao._id, CONFIRMADO, HEMOCENTRO_DONO)).motivo).toBe("inexistente");
  });

  it("cancelar libera o horário para outro doador", async () => {
    const horario = await criarHorario();
    const agendamento = await reservar(horario);
    await db.updateOne(COLECAO.DOADORES, ID_DOADOR, { tipoSanguineo: TIPO_SANGUINEO.O_NEGATIVO });

    expect((await listarHorariosLivres(CAMPANHA, amanha))[0].livre).toBe(false);
    expect((await listarDiasDisponiveis(CAMPANHA))[0].lotado).toBe(true);

    await atualizarStatus(agendamento._id, CANCELADO, HEMOCENTRO_DONO);

    expect((await listarHorariosLivres(CAMPANHA, amanha))[0].livre).toBe(true);
    expect((await listarDiasDisponiveis(CAMPANHA))[0].lotado).toBe(false);
    const novo = await agendarDoacao(
      { campanhaId: CAMPANHA, horarioDisponivelId: horario._id },
      DOADOR
    );
    expect(novo.ok).toBe(true);
  });

  it("pedir CONCLUIDO por aqui conclui a doação e soma ao doador", async () => {
    const agendamento = await reservar(await criarHorario(), ID_DOADOR, CONFIRMADO);

    const resultado = await atualizarStatus(agendamento._id, CONCLUIDO, HEMOCENTRO_DONO);

    expect(resultado.ok).toBe(true);
    expect(await statusSalvo(agendamento._id)).toBe(CONCLUIDO);
    expect((await doadorSalvo()).qtdDoacoes).toBe(4);
  });
});

describe("concluirDoacao", () => {
  it("conclui o agendamento, soma 1 doação e recalcula o nível do doador", async () => {
    const agendamento = await reservar(await criarHorario(), ID_DOADOR, CONFIRMADO);

    const resultado = await concluirDoacao(agendamento._id, HEMOCENTRO_DONO);

    expect(resultado.ok).toBe(true);
    expect(resultado.agendamento.status).toBe(CONCLUIDO);
    expect(resultado.doador).toEqual({
      _id: ID_DOADOR,
      nome: "Carlos Eduardo Silva",
      qtdDoacoes: 4,
      rank: RANK_DOADOR.PRATA,
    });
    expect(await statusSalvo(agendamento._id)).toBe(CONCLUIDO);
    expect(await doadorSalvo()).toMatchObject({ qtdDoacoes: 4, rank: RANK_DOADOR.PRATA });
  });

  it("muda o nível quando a doação cruza uma faixa", async () => {
    const horario = await criarHorario();
    const casos = [
      [1, RANK_DOADOR.INICIANTE, 2, RANK_DOADOR.PRATA],
      [4, RANK_DOADOR.PRATA, 5, RANK_DOADOR.OURO],
      [29, RANK_DOADOR.DIAMANTE, 30, RANK_DOADOR.VETERANO],
    ];

    for (const [antes, rankAntes, depois, rankDepois] of casos) {
      await db.updateOne(COLECAO.DOADORES, ID_DOADOR, { qtdDoacoes: antes, rank: rankAntes });
      const agendamento = await reservar(horario, ID_DOADOR, CONFIRMADO);

      const resultado = await concluirDoacao(agendamento._id, HEMOCENTRO_DONO);

      expect(resultado.doador).toMatchObject({ qtdDoacoes: depois, rank: rankDepois });
      expect(await doadorSalvo()).toMatchObject({ qtdDoacoes: depois, rank: rankDepois });
    }
  });

  it("só conclui agendamento confirmado, e uma única vez", async () => {
    const horario = await criarHorario();

    for (const status of [PENDENTE, CANCELADO]) {
      const agendamento = await reservar(horario, ID_DOADOR, status);

      const resultado = await concluirDoacao(agendamento._id, HEMOCENTRO_DONO);

      expect(resultado.motivo).toBe("transicao");
      expect(await statusSalvo(agendamento._id)).toBe(status);
    }

    const confirmado = await reservar(horario, ID_DOADOR, CONFIRMADO);
    expect((await concluirDoacao(confirmado._id, HEMOCENTRO_DONO)).ok).toBe(true);

    const segunda = await concluirDoacao(confirmado._id, HEMOCENTRO_DONO);
    expect(segunda.motivo).toBe("transicao");
    expect(segunda.erros.geral).toBe("Agendamento concluído não muda mais.");
    expect((await doadorSalvo()).qtdDoacoes).toBe(4);
  });

  it("recusa outro hemocentro, doador e quem não entrou, sem alterar nada", async () => {
    const agendamento = await reservar(await criarHorario(), ID_DOADOR, CONFIRMADO);

    for (const usuario of [OUTRO_HEMOCENTRO, DOADOR, null, undefined]) {
      expect((await concluirDoacao(agendamento._id, usuario)).motivo).toBe("permissao");
    }
    expect(await statusSalvo(agendamento._id)).toBe(CONFIRMADO);
    expect((await doadorSalvo()).qtdDoacoes).toBe(3);
  });

  it("recusa agendamento inexistente e doador que não existe mais", async () => {
    expect((await concluirDoacao("ausente", HEMOCENTRO_DONO)).motivo).toBe("inexistente");

    const horario = await criarHorario();
    const semDoador = await reservar(horario, "removido", CONFIRMADO);

    expect((await concluirDoacao(semDoador._id, HEMOCENTRO_DONO)).motivo).toBe("doador");
    expect(await statusSalvo(semDoador._id)).toBe(CONFIRMADO);
  });

  describe("quando a gravação no doador falha", () => {
    const comFalhaNoDoador = async (agendamentoId, falharTambemAoDesfazer) => {
      const original = db.updateOne;
      let gravacoesNoAgendamento = 0;
      const espiao = vi.spyOn(db, "updateOne").mockImplementation((colecao, ...resto) => {
        if (colecao === COLECAO.DOADORES) return Promise.reject(new Error("falha de teste"));
        if (colecao === COLECAO.AGENDAMENTOS) {
          gravacoesNoAgendamento += 1;
          // a 1ª grava CONCLUIDO; a 2ª é o desfazer
          if (falharTambemAoDesfazer && gravacoesNoAgendamento > 1) {
            return Promise.reject(new Error("falha de teste ao desfazer"));
          }
        }
        return original(colecao, ...resto);
      });
      const silencio = vi.spyOn(console, "error").mockImplementation(() => {});

      try {
        return await concluirDoacao(agendamentoId, HEMOCENTRO_DONO);
      } finally {
        espiao.mockRestore();
        silencio.mockRestore();
      }
    };

    it("desfaz a conclusão do agendamento", async () => {
      const agendamento = await reservar(await criarHorario(), ID_DOADOR, CONFIRMADO);

      const resultado = await comFalhaNoDoador(agendamento._id, false);

      expect(resultado).toMatchObject({ ok: false, motivo: "gravacao" });
      expect(await statusSalvo(agendamento._id)).toBe(CONFIRMADO);
      expect((await doadorSalvo()).qtdDoacoes).toBe(3);
    });

    it("avisa quando nem o desfazer deu certo", async () => {
      const agendamento = await reservar(await criarHorario(), ID_DOADOR, CONFIRMADO);

      const resultado = await comFalhaNoDoador(agendamento._id, true);

      expect(resultado).toMatchObject({ ok: false, motivo: "gravacao-parcial" });
      expect((await doadorSalvo()).qtdDoacoes).toBe(3);
    });
  });
});
