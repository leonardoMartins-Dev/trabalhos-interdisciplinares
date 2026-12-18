import { describe, expect, it } from "vitest";
import { STATUS_AGENDAMENTO } from "../constants/enums";
import {
  contarPorStatus,
  diaInicial,
  diasDosAgendados,
  filtrarAgendados,
  podeMudarStatus,
  rotuloDataHorario,
  statusFinal,
} from "./agendados";

const { PENDENTE, CONFIRMADO, CONCLUIDO, CANCELADO } = STATUS_AGENDAMENTO;

describe("mudanças de status", () => {
  const TODOS = Object.values(STATUS_AGENDAMENTO);
  const PERMITIDAS = [
    [PENDENTE, CONFIRMADO],
    [PENDENTE, CANCELADO],
    [CONFIRMADO, CONCLUIDO],
    [CONFIRMADO, CANCELADO],
  ];

  it("permite só as quatro mudanças da tabela", () => {
    for (const de of TODOS) {
      for (const para of TODOS) {
        const permitida = PERMITIDAS.some(([a, b]) => a === de && b === para);
        expect(podeMudarStatus(de, para), `${de} → ${para}`).toBe(permitida);
      }
    }
  });

  it("não permite mudar de ou para uma situação que não existe", () => {
    expect(podeMudarStatus("XPTO", CONFIRMADO)).toBe(false);
    expect(podeMudarStatus(PENDENTE, "XPTO")).toBe(false);
    expect(podeMudarStatus(undefined, undefined)).toBe(false);
  });

  it("concluído e cancelado são situações finais", () => {
    expect(statusFinal(CONCLUIDO)).toBe(true);
    expect(statusFinal(CANCELADO)).toBe(true);
    expect(statusFinal(PENDENTE)).toBe(false);
    expect(statusFinal(CONFIRMADO)).toBe(false);
    expect(statusFinal("XPTO")).toBe(false);
  });
});

describe("lista de agendados", () => {
  const agendados = [
    { _id: "a", data: "2026-10-28T00:00:00.000Z", horario: "08:30", status: CONCLUIDO },
    { _id: "b", data: "2026-10-28T00:00:00.000Z", horario: "09:00", status: CONFIRMADO },
    { _id: "c", data: "2026-10-30T00:00:00.000Z", horario: "10:00", status: CANCELADO },
    { _id: "d", data: "2026-10-29T00:00:00.000Z", horario: "09:30", status: PENDENTE },
    { _id: "e", data: "2026-10-28T00:00:00.000Z", horario: "10:30", status: CANCELADO },
  ];

  it("lista os dias que têm agendamento, sem repetir e em ordem", () => {
    expect(diasDosAgendados(agendados)).toEqual(["2026-10-28", "2026-10-29", "2026-10-30"]);
    expect(diasDosAgendados([])).toEqual([]);
  });

  it("abre no primeiro dia de hoje em diante, ou no último se todos já passaram", () => {
    const dias = ["2026-10-28", "2026-10-29", "2026-10-30"];

    expect(diaInicial(dias, "2026-10-27")).toBe("2026-10-28");
    expect(diaInicial(dias, "2026-10-29")).toBe("2026-10-29");
    expect(diaInicial(dias, "2026-10-30")).toBe("2026-10-30");
    expect(diaInicial(dias, "2026-11-02")).toBe("2026-10-30");
    expect(diaInicial([], "2026-10-28")).toBe("");
  });

  it("conta os agendados de cada situação, inclusive as que não têm nenhum", () => {
    expect(contarPorStatus(agendados)).toEqual({
      PENDENTE: 1,
      CONFIRMADO: 1,
      CONCLUIDO: 1,
      CANCELADO: 2,
    });
    expect(contarPorStatus([])).toEqual({ PENDENTE: 0, CONFIRMADO: 0, CONCLUIDO: 0, CANCELADO: 0 });
  });

  it("filtra por dia e por situação, mantendo a ordem, e filtro vazio não filtra", () => {
    const ids = (lista) => lista.map(({ _id }) => _id);

    expect(ids(filtrarAgendados(agendados))).toEqual(["a", "b", "c", "d", "e"]);
    expect(ids(filtrarAgendados(agendados, { dia: "2026-10-28" }))).toEqual(["a", "b", "e"]);
    expect(ids(filtrarAgendados(agendados, { status: CANCELADO }))).toEqual(["c", "e"]);
    expect(ids(filtrarAgendados(agendados, { dia: "2026-10-28", status: CANCELADO }))).toEqual(["e"]);
    expect(ids(filtrarAgendados(agendados, { dia: "2026-11-01" }))).toEqual([]);
  });

  it("monta o rótulo de dia e horário da janela de concluir", () => {
    expect(rotuloDataHorario("2026-10-28T00:00:00.000Z", "09:00")).toBe("qua 28/10, 09:00");
  });
});
