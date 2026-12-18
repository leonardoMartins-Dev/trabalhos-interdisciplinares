import { describe, expect, it } from "vitest";
import {
  campanhaPadraoDoFunil,
  contarFunil,
  montarEtapasDoFunil,
  ordenarPorRecencia,
  porcentagemDe,
  resumirAgendamentos,
  rotuloQuantidade,
  tempoDesdeAtualizacao,
} from "./painel";

// 8/11/2026, meio-dia no fuso de quem roda o teste (o app calcula "hoje" no fuso local)
const AGORA = new Date(2026, 10, 8, 12, 0);

const interacao = (tipo) => ({ tipo });
const agendamento = (status, data = "2026-11-08T00:00:00.000Z", extra = {}) => ({ status, data, ...extra });
const horario = (_id, dia, horaInicio) => ({ _id, data: `${dia}T00:00:00.000Z`, horaInicio, horaTermino: "23:59" });

describe("contarFunil", () => {
  it("conta cada tipo de interação e os agendamentos que não foram cancelados", () => {
    const funil = contarFunil(
      [
        interacao("VISUALIZACAO"),
        interacao("VISUALIZACAO"),
        interacao("VISUALIZACAO"),
        interacao("INTERESSE"),
        interacao("INTERESSE"),
      ],
      [agendamento("PENDENTE"), agendamento("CONFIRMADO"), agendamento("CONCLUIDO"), agendamento("CANCELADO")]
    );

    expect(funil).toEqual({ visualizacoes: 3, interesses: 2, agendamentos: 3, concluidos: 1 });
  });

  it("sem nada, tudo zero", () => {
    expect(contarFunil([], [])).toEqual({ visualizacoes: 0, interesses: 0, agendamentos: 0, concluidos: 0 });
  });
});

describe("porcentagemDe", () => {
  it("arredonda para o inteiro mais próximo", () => {
    expect(porcentagemDe(312, 1240)).toBe(25);
    expect(porcentagemDe(129, 312)).toBe(41);
    expect(porcentagemDe(96, 129)).toBe(74);
  });

  it("não existe porcentagem de zero", () => {
    expect(porcentagemDe(5, 0)).toBeNull();
    expect(porcentagemDe(0, 0)).toBeNull();
  });
});

describe("montarEtapasDoFunil", () => {
  const EXEMPLO = { visualizacoes: 1240, interesses: 312, agendamentos: 129, concluidos: 96 };

  it("devolve as quatro etapas na ordem do funil, com a porcentagem em relação à anterior", () => {
    const etapas = montarEtapasDoFunil(EXEMPLO);

    expect(etapas.map(({ id }) => id)).toEqual(["visualizacoes", "interesses", "agendamentos", "concluidos"]);
    expect(etapas.map(({ valor }) => valor)).toEqual([1240, 312, 129, 96]);
    expect(etapas.map(({ porcentagem }) => porcentagem)).toEqual([null, 25, 41, 74]);
  });

  it("a barra é proporcional à maior etapa", () => {
    const etapas = montarEtapasDoFunil(EXEMPLO);

    expect(etapas[0].largura).toBe(100);
    expect(etapas[1].largura).toBe(25);
    expect(etapas[2].largura).toBe(10);
  });

  it("etapa com algum valor nunca some: a barra tem largura mínima", () => {
    const etapas = montarEtapasDoFunil({ visualizacoes: 5000, interesses: 20, agendamentos: 1, concluidos: 0 });

    expect(etapas[2].largura).toBe(2);
    expect(etapas[3].largura).toBe(0);
  });

  it("funil vazio: barras zeradas e porcentagens em branco", () => {
    const etapas = montarEtapasDoFunil({ visualizacoes: 0, interesses: 0, agendamentos: 0, concluidos: 0 });

    expect(etapas.map(({ largura }) => largura)).toEqual([0, 0, 0, 0]);
    expect(etapas.map(({ porcentagem }) => porcentagem)).toEqual([null, null, null, null]);
  });

  it("não inventa o que não existe: agendamento sem interesse registrado mostra o que há", () => {
    const [, interesses, agendamentos] = montarEtapasDoFunil({
      visualizacoes: 10,
      interesses: 0,
      agendamentos: 3,
      concluidos: 1,
    });

    expect(interesses.porcentagem).toBe(0);
    expect(agendamentos.porcentagem).toBeNull();
  });
});

describe("resumirAgendamentos", () => {
  it("agendados hoje: não cancelados do dia (concluídos de hoje também contam)", () => {
    const resumo = resumirAgendamentos(
      [
        agendamento("PENDENTE"),
        agendamento("CONFIRMADO"),
        agendamento("CONCLUIDO"),
        agendamento("CANCELADO"),
        agendamento("PENDENTE", "2026-11-09T00:00:00.000Z"),
      ],
      [],
      AGORA
    );

    expect(resumo.agendadosHoje).toBe(3);
  });

  it("aguardando confirmação: só os pendentes, de qualquer dia", () => {
    const resumo = resumirAgendamentos(
      [
        agendamento("PENDENTE"),
        agendamento("PENDENTE", "2026-11-20T00:00:00.000Z"),
        agendamento("CONFIRMADO"),
        agendamento("CANCELADO"),
      ],
      [],
      AGORA
    );

    expect(resumo.aguardandoConfirmacao).toBe(2);
  });

  it("concluídas no mês: só as do mês de hoje", () => {
    const resumo = resumirAgendamentos(
      [
        agendamento("CONCLUIDO", "2026-11-01T00:00:00.000Z"),
        agendamento("CONCLUIDO", "2026-11-30T00:00:00.000Z"),
        agendamento("CONCLUIDO", "2026-10-31T00:00:00.000Z"),
        agendamento("CONCLUIDO", "2025-11-08T00:00:00.000Z"),
        agendamento("CONFIRMADO", "2026-11-05T00:00:00.000Z"),
      ],
      [],
      AGORA
    );

    expect(resumo.concluidosNoMes).toBe(2);
  });

  it("horários livres na semana: sem agendamento ativo, que ainda não começaram, de hoje a hoje+6", () => {
    const resumo = resumirAgendamentos(
      [
        agendamento("PENDENTE", undefined, { horarioDisponivelId: "reservado" }),
        agendamento("CANCELADO", undefined, { horarioDisponivelId: "liberado" }),
      ],
      [
        horario("reservado", "2026-11-08", "14:00"), // reservado por agendamento ativo
        horario("liberado", "2026-11-08", "16:00"), // o agendamento foi cancelado: livre
        horario("hoje-tarde", "2026-11-08", "15:00"), // livre
        horario("hoje-cedo", "2026-11-08", "08:00"), // já começou
        horario("ultimo-dia", "2026-11-14", "09:00"), // hoje + 6: ainda é a semana
        horario("semana-que-vem", "2026-11-15", "09:00"), // hoje + 7: fora
        horario("passado", "2026-11-01", "09:00"),
      ],
      AGORA
    );

    expect(resumo.horariosLivresNaSemana).toBe(3); // liberado, hoje-tarde e ultimo-dia
  });

  it("sem nada, tudo zero", () => {
    expect(resumirAgendamentos([], [], AGORA)).toEqual({
      agendadosHoje: 0,
      aguardandoConfirmacao: 0,
      concluidosNoMes: 0,
      horariosLivresNaSemana: 0,
    });
  });
});

describe("ordenarPorRecencia", () => {
  it("da campanha que começou mais recentemente para a mais antiga, sem alterar a lista original", () => {
    const antiga = { _id: "a", dataInicio: "2026-09-01T00:00:00.000Z", dataTermino: "2026-09-10T00:00:00.000Z" };
    const nova = { _id: "b", dataInicio: "2026-11-01T00:00:00.000Z", dataTermino: "2026-11-10T00:00:00.000Z" };
    const novaMaisLonga = { _id: "c", dataInicio: "2026-11-01T00:00:00.000Z", dataTermino: "2026-11-28T00:00:00.000Z" };
    const original = [antiga, nova, novaMaisLonga];

    expect(ordenarPorRecencia(original).map(({ _id }) => _id)).toEqual(["c", "b", "a"]);
    expect(original.map(({ _id }) => _id)).toEqual(["a", "b", "c"]);
  });
});

describe("rotuloQuantidade", () => {
  it("usa o singular só para 1", () => {
    expect(rotuloQuantidade(1, "doador", "doadores")).toBe("1 doador");
    expect(rotuloQuantidade(0, "doador", "doadores")).toBe("0 doadores");
    expect(rotuloQuantidade(12, "doador", "doadores")).toBe("12 doadores");
  });
});

describe("tempoDesdeAtualizacao", () => {
  const atualizadoEm = new Date(2026, 10, 8, 12, 0, 0).toISOString();
  const depois = (segundos) => new Date(2026, 10, 8, 12, 0, segundos);

  it("fala em segundos no primeiro minuto", () => {
    expect(tempoDesdeAtualizacao(atualizadoEm, depois(0))).toBe("agora");
    expect(tempoDesdeAtualizacao(atualizadoEm, depois(4))).toBe("agora");
    expect(tempoDesdeAtualizacao(atualizadoEm, depois(12))).toBe("há 12 segundos");
    expect(tempoDesdeAtualizacao(atualizadoEm, depois(59))).toBe("há 59 segundos");
  });

  it("depois fala em minutos, com o singular certo", () => {
    expect(tempoDesdeAtualizacao(atualizadoEm, depois(60))).toBe("há 1 minuto");
    expect(tempoDesdeAtualizacao(atualizadoEm, depois(150))).toBe("há 2 minutos");
  });

  it("passada uma hora, não conta mais", () => {
    expect(tempoDesdeAtualizacao(atualizadoEm, depois(3600))).toBe("há mais de 1 hora");
  });

  it("relógio que andou para trás não dá tempo negativo", () => {
    expect(tempoDesdeAtualizacao(atualizadoEm, depois(-30))).toBe("agora");
  });
});

describe("campanhaPadraoDoFunil", () => {
  it("pula as campanhas agendadas e fica com a mais recente que já começou", () => {
    const lista = [{ _id: "futura", status: "AGENDADA" }, { _id: "ativa", status: "ATIVA" }, { _id: "velha", status: "ENCERRADA" }];

    expect(campanhaPadraoDoFunil(lista)._id).toBe("ativa");
  });

  it("só com campanhas agendadas, fica a primeira; sem campanhas, nada", () => {
    expect(campanhaPadraoDoFunil([{ _id: "futura", status: "AGENDADA" }])._id).toBe("futura");
    expect(campanhaPadraoDoFunil([])).toBeUndefined();
  });
});
