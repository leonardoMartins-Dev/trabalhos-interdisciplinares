import { beforeEach, describe, expect, it } from "vitest";
import { CARGO_FUNCIONARIO, COLECAO, PERFIL, STATUS_AGENDAMENTO } from "../constants/enums";
import { diaDeHoje, rotuloHorario, somarDias } from "../utils/horarios";
import db from "./db";
import { resetar } from "./db/memoriaDb";
import {
  adicionarHorarios,
  listarEnfermeiros,
  listarHorariosDoDia,
  removerHorario,
  resumirHorariosDoMes,
} from "./horarioService";

const ID_CENTRAL = "65f1a2b3c4e5f6a7b8c9d002";
const ID_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d008";
const ID_DOADOR = "65f1a2b3c4e5f6a7b8c9d001";
const CENTRAL = { _id: ID_CENTRAL, perfil: PERFIL.HEMOCENTRO };
const CONTAGEM = { _id: ID_CONTAGEM, perfil: PERFIL.HEMOCENTRO };
const DOADOR = { _id: ID_DOADOR, perfil: PERFIL.DOADOR };

const AMANHA = somarDias(diaDeHoje(), 1);
const FORM = {
  dia: AMANHA,
  das: "08:00",
  ate: "12:00",
  duracao: 30,
  enfermeiroRegistro: "COREN-MG 123456",
};
const FORM_CONTAGEM = { ...FORM, enfermeiroRegistro: "COREN-MG 654321" };

const reservar = (horario, status = STATUS_AGENDAMENTO.PENDENTE) =>
  db.insertOne(COLECAO.AGENDAMENTOS, {
    doadorId: ID_DOADOR,
    campanhaId: "65f1a2b3c4e5f6a7b8c9d003",
    horarioDisponivelId: horario._id,
    data: horario.data,
    horario: horario.horaInicio,
    status,
  });

beforeEach(() => resetar());

describe("listarEnfermeiros", () => {
  it("devolve só nome e registro dos enfermeiros", async () => {
    await db.updateOne(COLECAO.HEMOCENTROS, ID_CENTRAL, {
      funcionarios: [
        {
          nome: "Ana Paula Ribeiro",
          dataNascimento: "1988-02-10T00:00:00.000Z",
          registro: "COREN-MG 123456",
          cargo: CARGO_FUNCIONARIO.ENFERMEIRO,
        },
        {
          nome: "João Recepção",
          dataNascimento: "1990-01-01T00:00:00.000Z",
          registro: "MAT-1",
          cargo: CARGO_FUNCIONARIO.FUNCIONARIO,
        },
      ],
    });

    expect(await listarEnfermeiros(ID_CENTRAL)).toEqual([
      { nome: "Ana Paula Ribeiro", registro: "COREN-MG 123456" },
    ]);
  });

  it("hemocentro que não existe não tem enfermeiros", async () => {
    expect(await listarEnfermeiros("naoexiste")).toEqual([]);
    expect(await listarEnfermeiros(undefined)).toEqual([]);
  });
});

describe("adicionarHorarios", () => {
  it("de 08:00 às 12:00, com 30 minutos, cria exatamente 8 horários numa ação só", async () => {
    const resultado = await adicionarHorarios(FORM, CENTRAL);

    expect(resultado.ok).toBe(true);
    expect(resultado.criados).toHaveLength(8);
    expect(resultado.ignorados).toEqual([]);
    expect(await listarHorariosDoDia(ID_CENTRAL, AMANHA)).toHaveLength(8);
  });

  it("salva no formato da documentação", async () => {
    const { criados } = await adicionarHorarios(FORM, CENTRAL);

    expect(await db.findOne(COLECAO.HORARIOS_DISPONIVEIS, { _id: criados[0]._id })).toEqual({
      _id: criados[0]._id,
      hemocentroId: ID_CENTRAL,
      enfermeiroRegistro: "COREN-MG 123456",
      data: `${AMANHA}T00:00:00.000Z`,
      horaInicio: "08:00",
      horaTermino: "08:30",
    });
  });

  it("repetir o mesmo intervalo não duplica e diz quais foram ignorados", async () => {
    await adicionarHorarios(FORM, CENTRAL);
    const resultado = await adicionarHorarios(FORM, CENTRAL);

    expect(resultado.ok).toBe(true);
    expect(resultado.criados).toEqual([]);
    expect(resultado.ignorados).toHaveLength(8);
    expect(await listarHorariosDoDia(ID_CENTRAL, AMANHA)).toHaveLength(8);
  });

  it("cria só o que não se sobrepõe, mesmo com durações diferentes", async () => {
    await adicionarHorarios({ ...FORM, das: "09:00", ate: "10:00", duracao: 60 }, CENTRAL);
    const resultado = await adicionarHorarios({ ...FORM, das: "08:00", ate: "11:00" }, CENTRAL);

    expect(resultado.criados.map(rotuloHorario)).toEqual([
      "08:00 – 08:30",
      "08:30 – 09:00",
      "10:00 – 10:30",
      "10:30 – 11:00",
    ]);
    expect(resultado.ignorados.map(rotuloHorario)).toEqual(["09:00 – 09:30", "09:30 – 10:00"]);
  });

  it("outro dia e outro hemocentro não contam como sobreposição", async () => {
    await adicionarHorarios(FORM, CENTRAL);

    expect((await adicionarHorarios({ ...FORM, dia: somarDias(AMANHA, 1) }, CENTRAL)).criados).toHaveLength(8);
    expect((await adicionarHorarios(FORM_CONTAGEM, CONTAGEM)).criados).toHaveLength(8);
  });

  it("recusa formulário inválido sem salvar nada", async () => {
    const resultado = await adicionarHorarios({ ...FORM, dia: somarDias(diaDeHoje(), -1), ate: "07:00" }, CENTRAL);

    expect(resultado.ok).toBe(false);
    expect(Object.keys(resultado.erros).sort()).toEqual(["ate", "dia"]);
    expect(await db.find(COLECAO.HORARIOS_DISPONIVEIS)).toEqual([]);
  });

  it("recusa enfermeiro de outro hemocentro ou quem não é enfermeiro", async () => {
    expect(await adicionarHorarios(FORM_CONTAGEM, CENTRAL)).toEqual({
      ok: false,
      erros: { enfermeiroRegistro: expect.any(String) },
    });

    await db.updateOne(COLECAO.HEMOCENTROS, ID_CENTRAL, {
      funcionarios: [{ nome: "João", registro: "MAT-1", cargo: CARGO_FUNCIONARIO.FUNCIONARIO }],
    });
    expect((await adicionarHorarios({ ...FORM, enfermeiroRegistro: "MAT-1" }, CENTRAL)).ok).toBe(false);
    expect(await db.find(COLECAO.HORARIOS_DISPONIVEIS)).toEqual([]);
  });

  it("só hemocentro abre horários", async () => {
    expect((await adicionarHorarios(FORM, DOADOR)).ok).toBe(false);
    expect((await adicionarHorarios(FORM, null)).ok).toBe(false);
    expect((await adicionarHorarios(FORM, { _id: "naoexiste", perfil: PERFIL.HEMOCENTRO })).ok).toBe(false);
    expect(await db.find(COLECAO.HORARIOS_DISPONIVEIS)).toEqual([]);
  });
});

describe("listarHorariosDoDia", () => {
  it("vem em ordem, só do dia e só do hemocentro", async () => {
    await adicionarHorarios({ ...FORM, das: "10:00", ate: "11:00", duracao: 60 }, CENTRAL);
    await adicionarHorarios({ ...FORM, das: "08:00", ate: "09:00", duracao: 60 }, CENTRAL);
    await adicionarHorarios({ ...FORM, dia: somarDias(AMANHA, 1) }, CENTRAL);
    await adicionarHorarios(FORM_CONTAGEM, CONTAGEM);

    const lista = await listarHorariosDoDia(ID_CENTRAL, AMANHA);
    expect(lista.map((horario) => horario.horaInicio)).toEqual(["08:00", "10:00"]);
    expect(lista.every((horario) => horario.hemocentroId === ID_CENTRAL)).toBe(true);
  });

  it("calcula livre ou reservado pelo agendamento ativo", async () => {
    const { criados } = await adicionarHorarios({ ...FORM, ate: "10:00" }, CENTRAL);
    await reservar(criados[0], STATUS_AGENDAMENTO.PENDENTE);
    await reservar(criados[1], STATUS_AGENDAMENTO.CONFIRMADO);
    await reservar(criados[2], STATUS_AGENDAMENTO.CANCELADO);
    await reservar(criados[3], STATUS_AGENDAMENTO.CONCLUIDO);

    const lista = await listarHorariosDoDia(ID_CENTRAL, AMANHA);
    expect(lista.map((horario) => horario.reservado)).toEqual([true, true, false, false]);
  });

  it("do doador só vem o nome abreviado", async () => {
    const { criados } = await adicionarHorarios({ ...FORM, ate: "08:30" }, CENTRAL);
    await reservar(criados[0]);

    const [horario] = await listarHorariosDoDia(ID_CENTRAL, AMANHA);
    expect(horario.doadorNome).toBe("Carlos E. Silva");
    expect(JSON.stringify(horario)).not.toMatch(/cpf|senhaHash|email/);
  });

  it("dia inválido ou sem hemocentro dá lista vazia", async () => {
    expect(await listarHorariosDoDia(ID_CENTRAL, "2026-02-31")).toEqual([]);
    expect(await listarHorariosDoDia(undefined, AMANHA)).toEqual([]);
  });
});

describe("resumirHorariosDoMes", () => {
  const criar = (dia, hemocentroId = ID_CENTRAL) => db.insertOne(COLECAO.HORARIOS_DISPONIVEIS, {
    hemocentroId,
    data: `${dia}T00:00:00.000Z`,
    horaInicio: "08:00",
    horaTermino: "08:30",
  });

  it("conta cada horário uma vez e só considera pendentes e confirmados como reservados", async () => {
    const horarios = await Promise.all(Array.from({ length: 5 }, () => criar("2026-11-15")));
    await reservar(horarios[0], STATUS_AGENDAMENTO.PENDENTE);
    await reservar(horarios[0], STATUS_AGENDAMENTO.CONFIRMADO);
    await reservar(horarios[1], STATUS_AGENDAMENTO.CONFIRMADO);
    await reservar(horarios[2], STATUS_AGENDAMENTO.CANCELADO);
    await reservar(horarios[3], STATUS_AGENDAMENTO.CONCLUIDO);
    await criar("2026-11-16");

    expect(await resumirHorariosDoMes(ID_CENTRAL, 2026, 11)).toEqual({
      "2026-11-15": { livres: 3, reservados: 2 },
      "2026-11-16": { livres: 1, reservados: 0 },
    });
  });

  it("isola hemocentro, mês e ano, incluindo os limites do mês", async () => {
    await criar("2026-10-31");
    await criar("2026-11-01");
    await criar("2026-11-30");
    await criar("2026-12-01");
    await criar("2025-11-15");
    const outro = await criar("2026-11-01", ID_CONTAGEM);
    await reservar(outro);

    expect(await resumirHorariosDoMes(ID_CENTRAL, 2026, 11)).toEqual({
      "2026-11-01": { livres: 1, reservados: 0 },
      "2026-11-30": { livres: 1, reservados: 0 },
    });
  });

  it("considera fevereiro bissexto e a virada de ano em UTC", async () => {
    await criar("2028-02-29");
    await criar("2028-03-01");
    await criar("2027-12-31");
    await criar("2028-01-01");
    expect(await resumirHorariosDoMes(ID_CENTRAL, 2028, 2)).toEqual({
      "2028-02-29": { livres: 1, reservados: 0 },
    });
    expect(await resumirHorariosDoMes(ID_CENTRAL, 2028, 1)).toEqual({
      "2028-01-01": { livres: 1, reservados: 0 },
    });
  });

  it("atualiza as contagens depois de cancelar e remover", async () => {
    const horario = await criar("2026-11-15");
    const agendamento = await reservar(horario);
    expect(await resumirHorariosDoMes(ID_CENTRAL, 2026, 11)).toEqual({
      "2026-11-15": { livres: 0, reservados: 1 },
    });
    await db.updateOne(COLECAO.AGENDAMENTOS, agendamento._id, { status: STATUS_AGENDAMENTO.CANCELADO });
    expect(await resumirHorariosDoMes(ID_CENTRAL, 2026, 11)).toEqual({
      "2026-11-15": { livres: 1, reservados: 0 },
    });
    await removerHorario(horario._id, CENTRAL);
    expect(await resumirHorariosDoMes(ID_CENTRAL, 2026, 11)).toEqual({});
  });

  it("devolve mapa vazio sem horários ou com parâmetros inválidos", async () => {
    expect(await resumirHorariosDoMes(ID_CENTRAL, 2026, 11)).toEqual({});
    await criar("2026-11-15");
    expect(await resumirHorariosDoMes(undefined, 2026, 11)).toEqual({});
    for (const mes of [0, 13, 1.5, undefined]) {
      expect(await resumirHorariosDoMes(ID_CENTRAL, 2026, mes)).toEqual({});
    }
    expect(await resumirHorariosDoMes(ID_CENTRAL, NaN, 11)).toEqual({});
  });
});

describe("removerHorario", () => {
  const criarUm = async () => (await adicionarHorarios({ ...FORM, ate: "08:30" }, CENTRAL)).criados[0];

  it("o dono remove um horário livre", async () => {
    const horario = await criarUm();

    expect(await removerHorario(horario._id, CENTRAL)).toEqual({ ok: true });
    expect(await listarHorariosDoDia(ID_CENTRAL, AMANHA)).toEqual([]);
  });

  it("horário reservado não pode ser removido", async () => {
    const horario = await criarUm();
    await reservar(horario, STATUS_AGENDAMENTO.CONFIRMADO);

    const resultado = await removerHorario(horario._id, CENTRAL);
    expect(resultado.ok).toBe(false);
    expect(resultado.erros.geral).toMatch(/reservado/);
    expect(await listarHorariosDoDia(ID_CENTRAL, AMANHA)).toHaveLength(1);
  });

  it("depois de cancelar o agendamento, o horário volta a poder ser removido", async () => {
    const horario = await criarUm();
    const agendamento = await reservar(horario);
    await db.updateOne(COLECAO.AGENDAMENTOS, agendamento._id, { status: STATUS_AGENDAMENTO.CANCELADO });

    expect(await removerHorario(horario._id, CENTRAL)).toEqual({ ok: true });
  });

  it("outro hemocentro e doador não removem", async () => {
    const horario = await criarUm();

    expect((await removerHorario(horario._id, CONTAGEM)).ok).toBe(false);
    expect((await removerHorario(horario._id, DOADOR)).ok).toBe(false);
    expect((await removerHorario(horario._id, null)).ok).toBe(false);
    expect(await listarHorariosDoDia(ID_CENTRAL, AMANHA)).toHaveLength(1);
  });

  it("remover duas vezes dá erro na segunda", async () => {
    const horario = await criarUm();
    await removerHorario(horario._id, CENTRAL);

    expect((await removerHorario(horario._id, CENTRAL)).ok).toBe(false);
  });
});
