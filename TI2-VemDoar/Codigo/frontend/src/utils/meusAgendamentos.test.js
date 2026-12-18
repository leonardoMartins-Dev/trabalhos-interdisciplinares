import { describe, expect, it } from "vitest";
import { STATUS_AGENDAMENTO } from "../constants/enums";
import {
  inicioDoAgendamento,
  linkComoChegar,
  podeCancelarAgendamento,
  rotuloDataCompleta,
  rotuloDoMes,
  rotuloDiaExtenso,
  separarAgendamentos,
} from "./meusAgendamentos";

// Datas sem "Z" são interpretadas no fuso local, como o horário do agendamento
const agora = new Date("2026-10-27T12:00:00");

const agendamento = (id, dia, horario, status) => ({
  _id: id,
  data: `${dia}T00:00:00.000Z`,
  horario,
  status,
});

describe("podeCancelarAgendamento", () => {
  it("permite PENDENTE e CONFIRMADO antes do horário marcado", () => {
    const pendente = agendamento("a", "2026-10-28", "09:00", STATUS_AGENDAMENTO.PENDENTE);
    const confirmado = agendamento("b", "2026-10-28", "09:00", STATUS_AGENDAMENTO.CONFIRMADO);

    expect(podeCancelarAgendamento(pendente, agora)).toBe(true);
    expect(podeCancelarAgendamento(confirmado, agora)).toBe(true);
  });

  it("vale até o horário marcado: um minuto antes pode, no horário e depois não", () => {
    const ativo = agendamento("a", "2026-10-28", "09:00", STATUS_AGENDAMENTO.CONFIRMADO);

    expect(podeCancelarAgendamento(ativo, new Date("2026-10-28T08:59:00"))).toBe(true);
    expect(podeCancelarAgendamento(ativo, new Date("2026-10-28T09:00:00"))).toBe(false);
    expect(podeCancelarAgendamento(ativo, new Date("2026-10-28T09:01:00"))).toBe(false);
  });

  it("não permite CONCLUIDO nem CANCELADO, mesmo no futuro", () => {
    for (const status of [STATUS_AGENDAMENTO.CONCLUIDO, STATUS_AGENDAMENTO.CANCELADO]) {
      expect(podeCancelarAgendamento(agendamento("a", "2026-10-30", "09:00", status), agora)).toBe(false);
    }
  });
});

describe("inicioDoAgendamento", () => {
  it("junta o dia salvo e a hora no fuso local", () => {
    expect(inicioDoAgendamento(agendamento("a", "2026-10-28", "09:30", "PENDENTE"))).toEqual(
      new Date("2026-10-28T09:30:00")
    );
  });
});

describe("separarAgendamentos", () => {
  it("separa o agendamento em aberto do histórico", () => {
    const aberto = agendamento("aberto", "2026-10-28", "09:00", STATUS_AGENDAMENTO.CONFIRMADO);
    const concluido = agendamento("concluido", "2026-08-02", "10:30", STATUS_AGENDAMENTO.CONCLUIDO);
    const cancelado = agendamento("cancelado", "2026-05-15", "08:00", STATUS_AGENDAMENTO.CANCELADO);

    const { proximo, historico } = separarAgendamentos([cancelado, aberto, concluido]);

    expect(proximo._id).toBe("aberto");
    expect(historico.map(({ _id }) => _id)).toEqual(["concluido", "cancelado"]);
  });

  it("ordena o histórico do mais recente para o mais antigo, pelo dia e pelo horário", () => {
    const { historico } = separarAgendamentos([
      agendamento("antigo", "2026-05-15", "08:00", STATUS_AGENDAMENTO.CANCELADO),
      agendamento("tarde", "2026-08-02", "15:00", STATUS_AGENDAMENTO.CONCLUIDO),
      agendamento("manha", "2026-08-02", "09:00", STATUS_AGENDAMENTO.CANCELADO),
    ]);

    expect(historico.map(({ _id }) => _id)).toEqual(["tarde", "manha", "antigo"]);
  });

  it("sem agendamento em aberto, o próximo é null e tudo vai para o histórico", () => {
    const resultado = separarAgendamentos([
      agendamento("a", "2026-08-02", "10:30", STATUS_AGENDAMENTO.CONCLUIDO),
    ]);

    expect(resultado.proximo).toBeNull();
    expect(resultado.historico).toHaveLength(1);
  });

  it("lista vazia dá próximo null e histórico vazio", () => {
    expect(separarAgendamentos([])).toEqual({ proximo: null, historico: [] });
  });

  it("com mais de um em aberto, o mais cedo é o próximo e o outro não some", () => {
    const { proximo, historico } = separarAgendamentos([
      agendamento("depois", "2026-10-30", "09:00", STATUS_AGENDAMENTO.PENDENTE),
      agendamento("antes", "2026-10-28", "09:00", STATUS_AGENDAMENTO.CONFIRMADO),
    ]);

    expect(proximo._id).toBe("antes");
    expect(historico.map(({ _id }) => _id)).toEqual(["depois"]);
  });

  it("não altera a lista recebida", () => {
    const lista = [
      agendamento("b", "2026-08-02", "10:30", STATUS_AGENDAMENTO.CONCLUIDO),
      agendamento("a", "2026-10-28", "09:00", STATUS_AGENDAMENTO.PENDENTE),
    ];
    separarAgendamentos(lista);

    expect(lista.map(({ _id }) => _id)).toEqual(["b", "a"]);
  });
});

describe("rótulos de data", () => {
  it("escreve o dia por extenso sem trocar o dia pelo fuso", () => {
    expect(rotuloDiaExtenso("2026-10-28T00:00:00.000Z")).toBe("quarta, 28/10");
    expect(rotuloDiaExtenso("2026-11-01T00:00:00.000Z")).toBe("domingo, 01/11");
  });

  it("escreve a data completa", () => {
    expect(rotuloDataCompleta("2026-08-02T00:00:00.000Z")).toBe("02/08/2026");
  });
});

describe("rotuloDoMes", () => {
  it("no mês de agora diz \"neste mês\"", () => {
    expect(rotuloDoMes("2026-11", new Date("2026-11-08T12:00:00"))).toBe("neste mês");
  });

  it("em outro mês escreve o mês e o ano", () => {
    expect(rotuloDoMes("2026-10", new Date("2026-11-08T12:00:00"))).toBe("em outubro de 2026");
    expect(rotuloDoMes("2025-11", new Date("2026-11-08T12:00:00"))).toBe("em novembro de 2025");
  });
});

describe("linkComoChegar", () => {
  it("codifica o endereço na rota do Google Maps", () => {
    expect(linkComoChegar("Alameda Ezequiel Dias, 321 - Santa Efigênia")).toBe(
      "https://www.google.com/maps/dir/?api=1&destination=Alameda%20Ezequiel%20Dias%2C%20321%20-%20Santa%20Efig%C3%AAnia"
    );
  });
});
