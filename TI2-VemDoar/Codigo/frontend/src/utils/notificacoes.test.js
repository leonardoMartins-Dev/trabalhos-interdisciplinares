import { describe, expect, it } from "vitest";
import { STATUS_AGENDAMENTO, TIPO_NOTIFICACAO, TIPO_SANGUINEO } from "../constants/enums";
import { descreverCampanha } from "./campanhas";
import {
  avisoDeCampanha,
  avisosDaProximaDoacao,
  calcularProximaDoacao,
  campanhaUrgenteCompativel,
  contarNaoLidas,
  criacaoDoId,
  estaLida,
  lembreteDoAgendamento,
  montarNotificacoes,
  tempoRelativo,
  ultimaDoacao,
} from "./notificacoes";

// 15/11/2026, 10:00 no fuso de quem roda o teste (o horário do agendamento também é local)
const AGORA = new Date(2026, 10, 15, 10, 0);
const HORA = 36e5;
const DIA = 24 * HORA;
const daquiA = (horas) => new Date(AGORA.getTime() + horas * HORA).toISOString();

// Id com a data de criação bem antiga (como os do seed), para não interferir em "criadaEm"
const ID_ANTIGO = "65f1a2b3c4e5f6a7b8c9d030";

const agendamento = (campos = {}) => ({
  _id: ID_ANTIGO,
  data: "2026-11-16T00:00:00.000Z",
  horario: "08:00",
  status: STATUS_AGENDAMENTO.PENDENTE,
  hemocentro: { nome: "Hemocentro Regional de Contagem", localColeta: "Térreo - Sala de Coleta" },
  ...campos,
});

const campanha = (campos = {}) =>
  descreverCampanha(
    {
      _id: "65f1a2b3c4e5f6a7b8c9d009",
      hemocentroId: "65f1a2b3c4e5f6a7b8c9d008",
      nomeCampanha: "Estoque de O+ em nível crítico",
      dataInicio: daquiA(-24),
      dataTermino: daquiA(48), // 48 h → crítica
      tiposSanguineosAceitos: [TIPO_SANGUINEO.O_POSITIVO],
      hemocentro: { nome: "Hemocentro Regional de Contagem" },
      ...campos,
    },
    AGORA
  );

const DOADOR_O_POSITIVO = { tipoSanguineo: TIPO_SANGUINEO.O_POSITIVO };

describe("lembreteDoAgendamento", () => {
  it("aparece nas 24 horas antes, com dia, hora e local", () => {
    const lembrete = lembreteDoAgendamento(agendamento(), AGORA);

    expect(lembrete.tipo).toBe(TIPO_NOTIFICACAO.LEMBRETE_AGENDAMENTO);
    expect(lembrete.titulo).toBe("Seu agendamento é amanhã, às 08:00");
    expect(lembrete.texto).toContain("Hemocentro Regional de Contagem · Térreo - Sala de Coleta");
    expect(lembrete.presencaConfirmada).toBe(false);
    // criada 24 h antes do horário: 15/11 às 08:00
    expect(new Date(lembrete.criadaEm)).toEqual(new Date(2026, 10, 15, 8, 0));
  });

  it("diz 'hoje' quando o horário é no mesmo dia", () => {
    const lembrete = lembreteDoAgendamento(
      agendamento({ data: "2026-11-15T00:00:00.000Z", horario: "15:30" }),
      AGORA
    );
    expect(lembrete.titulo).toBe("Seu agendamento é hoje, às 15:30");
  });

  it("não aparece antes das 24 horas nem depois do horário", () => {
    expect(lembreteDoAgendamento(agendamento({ horario: "10:30" }), AGORA)).toBeNull(); // 24,5 h antes
    expect(
      lembreteDoAgendamento(agendamento({ data: "2026-11-15T00:00:00.000Z", horario: "09:00" }), AGORA)
    ).toBeNull();
  });

  it("não aparece para agendamento cancelado ou concluído", () => {
    expect(lembreteDoAgendamento(agendamento({ status: STATUS_AGENDAMENTO.CANCELADO }), AGORA)).toBeNull();
    expect(lembreteDoAgendamento(agendamento({ status: STATUS_AGENDAMENTO.CONCLUIDO }), AGORA)).toBeNull();
  });

  it("mostra a presença já confirmada", () => {
    const lembrete = lembreteDoAgendamento(
      agendamento({ presencaConfirmadaEm: daquiA(-1) }),
      AGORA
    );
    expect(lembrete.presencaConfirmada).toBe(true);
    expect(lembrete.texto).toContain("Você confirmou que vai");
  });

  it("agendamento criado depois da janela usa a hora de criação (fica como nova)", () => {
    // ObjectId com os segundos de 15/11/2026 09:30 local
    const criadoAs = new Date(2026, 10, 15, 9, 30);
    const id = `${Math.floor(criadoAs.getTime() / 1000).toString(16)}0000000000000000`;
    const lembrete = lembreteDoAgendamento(agendamento({ _id: id }), AGORA);
    expect(new Date(lembrete.criadaEm)).toEqual(criadoAs);
  });
});

describe("criacaoDoId", () => {
  it("lê os segundos do ObjectId e ignora o que não é ObjectId", () => {
    expect(criacaoDoId("000000010000000000000000")).toBe(1000);
    expect(Number.isNaN(criacaoDoId("abc"))).toBe(true);
    expect(Number.isNaN(criacaoDoId(undefined))).toBe(true);
  });
});

describe("campanhaUrgenteCompativel", () => {
  it("campanha crítica do tipo do doador, sem localização: aparece", () => {
    expect(campanhaUrgenteCompativel(campanha(), DOADOR_O_POSITIVO)).toBe(true);
  });

  it("campanha de outro tipo: não aparece", () => {
    const outra = campanha({ tiposSanguineosAceitos: [TIPO_SANGUINEO.O_NEGATIVO] });
    expect(campanhaUrgenteCompativel(outra, DOADOR_O_POSITIVO, 2)).toBe(false);
  });

  it("até 20 km aparece; mais longe, não", () => {
    expect(campanhaUrgenteCompativel(campanha(), DOADOR_O_POSITIVO, 20)).toBe(true);
    expect(campanhaUrgenteCompativel(campanha(), DOADOR_O_POSITIVO, 20.1)).toBe(false);
  });

  it("prioridade alta só com a distância conhecida; média nunca", () => {
    const alta = campanha({ dataTermino: daquiA(5 * 24) });
    const media = campanha({ dataTermino: daquiA(20 * 24) });
    expect(alta.prioridade).toBe("ALTA");
    expect(campanhaUrgenteCompativel(alta, DOADOR_O_POSITIVO, 5)).toBe(true);
    expect(campanhaUrgenteCompativel(alta, DOADOR_O_POSITIVO)).toBe(false);
    expect(campanhaUrgenteCompativel(media, DOADOR_O_POSITIVO, 1)).toBe(false);
  });

  it("campanha encerrada ou que ainda não começou: não aparece", () => {
    const encerrada = campanha({ dataInicio: daquiA(-48), dataTermino: daquiA(-1) });
    const agendada = campanha({ dataInicio: daquiA(2), dataTermino: daquiA(48) });
    expect(campanhaUrgenteCompativel(encerrada, DOADOR_O_POSITIVO, 1)).toBe(false);
    expect(campanhaUrgenteCompativel(agendada, DOADOR_O_POSITIVO, 1)).toBe(false);
  });

  it("doador que ainda não sabe o tipo recebe só as críticas", () => {
    const desconhecido = { tipoSanguineo: TIPO_SANGUINEO.DESCONHECIDO };
    expect(campanhaUrgenteCompativel(campanha(), desconhecido, 3)).toBe(true);
    expect(campanhaUrgenteCompativel(campanha({ dataTermino: daquiA(5 * 24) }), desconhecido, 3)).toBe(false);
  });
});

describe("avisoDeCampanha", () => {
  it("monta o título com o tipo e a distância e leva à campanha", () => {
    const aviso = avisoDeCampanha(campanha(), DOADOR_O_POSITIVO, 4.2);
    expect(aviso.titulo).toBe("Campanha crítica para O+ a 4,2 km de você");
    expect(aviso.texto).toContain("Hemocentro Regional de Contagem precisa de O+");
    expect(aviso.campanhaId).toBe("65f1a2b3c4e5f6a7b8c9d009");
  });

  it("criada quando a campanha ficou crítica (72 h antes do fim)", () => {
    const aviso = avisoDeCampanha(campanha(), DOADOR_O_POSITIVO);
    // começou há 24 h; ficou crítica há 24 h (48 h para o fim < 72) → vale o início
    expect(aviso.criadaEm).toBe(daquiA(-24));

    const longa = avisoDeCampanha(campanha({ dataInicio: daquiA(-10 * 24) }), DOADOR_O_POSITIVO);
    expect(longa.criadaEm).toBe(daquiA(48 - 72));
  });
});

describe("próxima doação", () => {
  it("60 dias para homens e 90 sem o sexo informado ou para mulheres", () => {
    const ultima = [
      agendamento({ status: STATUS_AGENDAMENTO.CONCLUIDO, data: "2026-09-01T00:00:00.000Z" }),
      agendamento({ status: STATUS_AGENDAMENTO.CANCELADO, data: "2026-10-01T00:00:00.000Z" }),
    ];
    expect(calcularProximaDoacao(ultima, "MASCULINO")).toEqual({
      aPartirDe: new Date(2026, 9, 31),
      intervaloDias: 60,
    });
    expect(calcularProximaDoacao(ultima).intervaloDias).toBe(90);
    expect(calcularProximaDoacao(ultima, "FEMININO").aPartirDe).toEqual(new Date(2026, 10, 30));
    expect(calcularProximaDoacao([])).toBeNull();
  });

  it("última doação é o agendamento concluído mais recente", () => {
    expect(
      ultimaDoacao([
        agendamento({ status: STATUS_AGENDAMENTO.CONCLUIDO, data: "2026-03-01T00:00:00.000Z" }),
        agendamento({ status: STATUS_AGENDAMENTO.CONCLUIDO, data: "2026-09-01T00:00:00.000Z" }),
        agendamento({ status: STATUS_AGENDAMENTO.CANCELADO, data: "2026-10-01T00:00:00.000Z" }),
      ])
    ).toBe("2026-09-01T00:00:00.000Z");
    expect(ultimaDoacao([])).toBeNull();
  });

  it("avisa nos 10 dias antes, com quantos dias faltam", () => {
    const proxima = { aPartirDe: new Date(AGORA.getTime() + 4 * DIA), intervaloDias: 60 };
    const [aviso] = avisosDaProximaDoacao(proxima, false, AGORA);
    expect(aviso.tipo).toBe(TIPO_NOTIFICACAO.PROXIMA_DOACAO);
    expect(aviso.titulo).toBe("Faltam 4 dias para você poder doar de novo");
  });

  it("não avisa com mais de 10 dias de antecedência", () => {
    const proxima = { aPartirDe: new Date(AGORA.getTime() + 11 * DIA), intervaloDias: 60 };
    expect(avisosDaProximaDoacao(proxima, false, AGORA)).toEqual([]);
  });

  it("depois da data avisa que já pode doar, menos para quem já agendou", () => {
    const proxima = { aPartirDe: new Date(AGORA.getTime() - DIA), intervaloDias: 60 };
    const [aviso] = avisosDaProximaDoacao(proxima, false, AGORA);
    expect(aviso.tipo).toBe(TIPO_NOTIFICACAO.PODE_DOAR);
    expect(aviso.texto).toContain("60 dias");
    expect(avisosDaProximaDoacao(proxima, true, AGORA)).toEqual([]);
  });
});

describe("lidas e não lidas", () => {
  it("lida = criada até notificacoesLidasEm", () => {
    const notificacao = { criadaEm: daquiA(-2) };
    expect(estaLida(notificacao, daquiA(-1))).toBe(true);
    expect(estaLida(notificacao, daquiA(-2))).toBe(true);
    expect(estaLida(notificacao, daquiA(-3))).toBe(false);
    expect(estaLida(notificacao, undefined)).toBe(false);
  });

  it("conta as não lidas", () => {
    expect(contarNaoLidas([{ lida: false }, { lida: true }, { lida: false }])).toBe(2);
    expect(contarNaoLidas()).toBe(0);
  });
});

describe("tempoRelativo", () => {
  it("minutos, horas e dias", () => {
    expect(tempoRelativo(daquiA(-0.001), AGORA)).toBe("Agora há pouco");
    expect(tempoRelativo(daquiA(-0.5), AGORA)).toBe("Há 30 minutos");
    expect(tempoRelativo(daquiA(-1), AGORA)).toBe("Há 1 hora");
    expect(tempoRelativo(daquiA(-5), AGORA)).toBe("Há 5 horas");
    expect(tempoRelativo(daquiA(-30), AGORA)).toBe("Há 1 dia");
  });
});

describe("montarNotificacoes", () => {
  it("junta os tipos, da mais nova para a mais antiga, com a marca de lida", () => {
    const lista = montarNotificacoes({
      doador: { ...DOADOR_O_POSITIVO, notificacoesLidasEm: daquiA(-12) },
      agendamentos: [
        agendamento(),
        agendamento({ _id: "x1", status: STATUS_AGENDAMENTO.CONCLUIDO, data: "2026-08-20T00:00:00.000Z" }),
      ],
      campanhas: [campanha()],
      agora: AGORA,
    });

    // Com agendamento em aberto não há aviso de campanha (não daria para agendar outra)
    expect(lista.map(({ tipo }) => tipo)).toEqual([
      TIPO_NOTIFICACAO.LEMBRETE_AGENDAMENTO,
      TIPO_NOTIFICACAO.PROXIMA_DOACAO,
    ]);
    expect(lista[0].lida).toBe(false); // criada às 08:00 de hoje, depois da leitura
    expect(lista[1].lida).toBe(true); // criada dias atrás
  });

  it("sem agendamento em aberto e podendo doar, avisa da campanha urgente", () => {
    const lista = montarNotificacoes({
      doador: DOADOR_O_POSITIVO,
      campanhas: [campanha(), campanha({ _id: "outra", tiposSanguineosAceitos: [TIPO_SANGUINEO.A_NEGATIVO] })],
      agora: AGORA,
    });
    expect(lista).toHaveLength(1);
    expect(lista[0].tipo).toBe(TIPO_NOTIFICACAO.CAMPANHA_URGENTE);
  });

  it("quem ainda não pode doar não recebe aviso de campanha", () => {
    const lista = montarNotificacoes({
      doador: DOADOR_O_POSITIVO,
      agendamentos: [agendamento({ status: STATUS_AGENDAMENTO.CONCLUIDO, data: "2026-11-01T00:00:00.000Z" })],
      campanhas: [campanha()],
      agora: AGORA,
    });
    expect(lista).toEqual([]);
  });
});
