import { describe, expect, it } from "vitest";
import {
  abreviarNome,
  diaDeHoje,
  diaParaIso,
  formatarDia,
  gerarHorarios,
  horariosSeSobrepoem,
  ordenarHorarios,
  rotuloHorario,
  somarDias,
} from "./horarios";
import { validarHorarios } from "./validacoes";

const DIA = "2026-10-28";

describe("gerarHorarios", () => {
  it("de 08:00 às 12:00, com 30 minutos, dá exatamente 8 horários", () => {
    const horarios = gerarHorarios(DIA, "08:00", "12:00", 30);

    expect(horarios).toHaveLength(8);
    expect(horarios[0]).toEqual({
      data: "2026-10-28T00:00:00.000Z",
      horaInicio: "08:00",
      horaTermino: "08:30",
    });
    expect(horarios.at(-1)).toMatchObject({ horaInicio: "11:30", horaTermino: "12:00" });
  });

  it("15 e 60 minutos mudam a quantidade", () => {
    expect(gerarHorarios(DIA, "08:00", "12:00", 15)).toHaveLength(16);
    expect(gerarHorarios(DIA, "08:00", "12:00", 60)).toHaveLength(4);
  });

  it("a sobra que não completa um atendimento fica de fora", () => {
    expect(gerarHorarios(DIA, "08:00", "08:45", 30).map(rotuloHorario)).toEqual(["08:00 – 08:30"]);
  });

  it("vai até o fim do dia e atravessa as horas", () => {
    expect(gerarHorarios(DIA, "22:45", "23:59", 30).map(rotuloHorario)).toEqual([
      "22:45 – 23:15",
      "23:15 – 23:45",
    ]);
  });

  it("dados que não formam um horário dão lista vazia", () => {
    expect(gerarHorarios(DIA, "12:00", "08:00", 30)).toEqual([]);
    expect(gerarHorarios(DIA, "08:00", "08:00", 30)).toEqual([]);
    expect(gerarHorarios(DIA, "08:00", "08:10", 30)).toEqual([]);
    expect(gerarHorarios(DIA, "8h", "12:00", 30)).toEqual([]);
    expect(gerarHorarios(DIA, "08:00", "24:00", 30)).toEqual([]);
    expect(gerarHorarios(DIA, "08:00", "12:00", 45)).toEqual([]);
    expect(gerarHorarios("2026-02-31", "08:00", "12:00", 30)).toEqual([]);
  });
});

describe("horariosSeSobrepoem", () => {
  const nove = { horaInicio: "09:00", horaTermino: "09:30" };

  it("detecta sobreposição total e parcial", () => {
    expect(horariosSeSobrepoem(nove, nove)).toBe(true);
    expect(horariosSeSobrepoem(nove, { horaInicio: "09:15", horaTermino: "09:45" })).toBe(true);
    expect(horariosSeSobrepoem(nove, { horaInicio: "08:00", horaTermino: "12:00" })).toBe(true);
  });

  it("um horário pode começar quando o outro termina", () => {
    expect(horariosSeSobrepoem(nove, { horaInicio: "09:30", horaTermino: "10:00" })).toBe(false);
    expect(horariosSeSobrepoem(nove, { horaInicio: "08:30", horaTermino: "09:00" })).toBe(false);
  });
});

describe("dias", () => {
  it("diaParaIso fica à meia-noite UTC e recusa dia que não existe", () => {
    expect(diaParaIso(DIA)).toBe("2026-10-28T00:00:00.000Z");
    expect(diaParaIso("2026-02-31")).toBeNull();
    expect(diaParaIso("28/10/2026")).toBeNull();
    expect(diaParaIso("")).toBeNull();
    expect(diaParaIso(undefined)).toBeNull();
  });

  it("diaDeHoje usa o dia local", () => {
    expect(diaDeHoje(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });

  it("somarDias atravessa mês e ano", () => {
    expect(somarDias("2026-10-31", 1)).toBe("2026-11-01");
    expect(somarDias("2027-01-01", -1)).toBe("2026-12-31");
  });

  it("formatarDia mostra o dia da semana sem o -feira", () => {
    expect(formatarDia(DIA)).toBe("quarta, 28/10/2026");
    expect(formatarDia("2026-10-31")).toBe("sábado, 31/10/2026");
  });
});

describe("ordenarHorarios", () => {
  it("ordena pelo início sem mexer na lista original", () => {
    const lista = [{ horaInicio: "10:00" }, { horaInicio: "08:30" }];
    expect(ordenarHorarios(lista).map((h) => h.horaInicio)).toEqual(["08:30", "10:00"]);
    expect(lista[0].horaInicio).toBe("10:00");
  });
});

describe("abreviarNome", () => {
  it("abrevia só os nomes do meio", () => {
    expect(abreviarNome("Maria Fernanda Souza")).toBe("Maria F. Souza");
    expect(abreviarNome("Carlos Eduardo Silva")).toBe("Carlos E. Silva");
    expect(abreviarNome("  Ana   Lima ")).toBe("Ana Lima");
  });
});

describe("validarHorarios", () => {
  const HOJE = "2026-10-25";
  const VALIDO = {
    dia: DIA,
    das: "08:00",
    ate: "12:00",
    duracao: 30,
    enfermeiroRegistro: "COREN-MG 123456",
  };
  const errosCom = (mudanca) => validarHorarios({ ...VALIDO, ...mudanca }, HOJE);

  it("aceita o formulário certo, inclusive para hoje", () => {
    expect(errosCom({})).toEqual({});
    expect(errosCom({ dia: HOJE })).toEqual({});
  });

  it("recusa dia que já passou, vazio ou que não existe", () => {
    expect(Object.keys(errosCom({ dia: "2026-10-24" }))).toEqual(["dia"]);
    expect(Object.keys(errosCom({ dia: "" }))).toEqual(["dia"]);
    expect(Object.keys(errosCom({ dia: "2026-02-31" }))).toEqual(["dia"]);
  });

  it("o término precisa ser depois do início", () => {
    expect(errosCom({ ate: "08:00" }).ate).toMatch(/depois do início/);
    expect(errosCom({ ate: "07:00" }).ate).toMatch(/depois do início/);
  });

  it("o intervalo precisa caber pelo menos um atendimento", () => {
    expect(errosCom({ ate: "08:10" }).ate).toMatch(/menor que um atendimento de 30 minutos/);
  });

  it("recusa hora fora do formato HH:mm", () => {
    expect(Object.keys(errosCom({ das: "8h" }))).toEqual(["das"]);
    expect(Object.keys(errosCom({ ate: "25:00" }))).toEqual(["ate"]);
  });

  it("só aceita as durações permitidas", () => {
    expect(Object.keys(errosCom({ duracao: 45 }))).toEqual(["duracao"]);
    expect(Object.keys(errosCom({ duracao: "30" }))).toEqual(["duracao"]);
  });

  it("exige o enfermeiro", () => {
    expect(Object.keys(errosCom({ enfermeiroRegistro: "" }))).toEqual(["enfermeiroRegistro"]);
  });
});
