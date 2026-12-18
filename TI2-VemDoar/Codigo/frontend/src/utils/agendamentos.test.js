import { describe, expect, it } from "vitest";
import { STATUS_AGENDAMENTO } from "../constants/enums";
import {
  agendamentoAtivo,
  horarioAgendavel,
  rotuloDiaAgendamento,
} from "./agendamentos";

describe("regras de agendamento", () => {
  it("considera ativos somente pendente e confirmado", () => {
    expect(agendamentoAtivo(STATUS_AGENDAMENTO.PENDENTE)).toBe(true);
    expect(agendamentoAtivo(STATUS_AGENDAMENTO.CONFIRMADO)).toBe(true);
    expect(agendamentoAtivo(STATUS_AGENDAMENTO.CANCELADO)).toBe(false);
    expect(agendamentoAtivo(STATUS_AGENDAMENTO.CONCLUIDO)).toBe(false);
  });

  it("aceita apenas início futuro antes do término da campanha", () => {
    const agora = new Date("2026-10-27T08:00:00");
    const campanha = { dataTermino: "2026-10-28T08:00:00" };
    const amanhaAsNove = {
      data: "2026-10-27T00:00:00.000Z",
      horaInicio: "09:00",
    };
    const agoraMesmo = { ...amanhaAsNove, horaInicio: "08:00" };
    const depoisDoTermino = {
      data: "2026-10-28T00:00:00.000Z",
      horaInicio: "09:00",
    };

    expect(horarioAgendavel(amanhaAsNove, campanha, agora)).toBe(true);
    expect(horarioAgendavel(agoraMesmo, campanha, agora)).toBe(false);
    expect(horarioAgendavel(depoisDoTermino, campanha, agora)).toBe(false);
  });

  it("formata o rótulo do dia usando UTC", () => {
    expect(rotuloDiaAgendamento("2026-10-28")).toEqual({
      semana: "Qua",
      data: "28/10",
    });
  });
});
