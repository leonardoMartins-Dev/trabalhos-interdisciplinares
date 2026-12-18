import { describe, expect, it } from "vitest";
import { RESULTADO_PRE_TRIAGEM, TIPO_SANGUINEO } from "../constants/enums";
import { PERGUNTAS_PRE_TRIAGEM, PERGUNTA, RESPOSTA } from "../constants/perguntasPreTriagem";
import { STATUS_CAMPANHA } from "./campanhas";
import {
  SITUACAO_CRITERIO,
  avaliarAptidao,
  resumirCampanhasCompativeis,
  resumirCriterios,
} from "./preTriagem";

const HOJE = new Date(2026, 10, 7);

const RESPOSTAS_APTAS = Object.freeze({
  [PERGUNTA.JA_DOOU]: RESPOSTA.SIM,
  [PERGUNTA.INTERVALO]: RESPOSTA.NAO,
  [PERGUNTA.PESO]: RESPOSTA.SIM,
  [PERGUNTA.SONO]: RESPOSTA.SIM,
  [PERGUNTA.GRIPE]: RESPOSTA.NAO,
  [PERGUNTA.TATUAGEM]: RESPOSTA.NAO,
  [PERGUNTA.ALCOOL]: RESPOSTA.NAO,
  [PERGUNTA.GESTACAO]: RESPOSTA.NAO,
  [PERGUNTA.MEDICAMENTOS]: RESPOSTA.NAO,
  [PERGUNTA.PROCEDIMENTO]: RESPOSTA.NAO,
  [PERGUNTA.MALARIA]: RESPOSTA.NAO,
  [PERGUNTA.SAUDE_HOJE]: RESPOSTA.SIM,
});

const doadorComIdade = (anos, diasAMais = 0) => ({
  dataNascimento: new Date(Date.UTC(2026 - anos, 10, 7 + diasAMais)).toISOString(),
});

const ADULTO = doadorComIdade(30);

const avaliar = (alteracoes = {}, doador = ADULTO) =>
  avaliarAptidao({ ...RESPOSTAS_APTAS, ...alteracoes }, doador, HOJE);

const situacaoDe = (avaliacao, id) =>
  avaliacao.criterios.find((item) => item.id === id).situacao;

describe("avaliarAptidao", () => {
  it("sem impedimento, é POSSIVELMENTE_APTO e todos os critérios passam", () => {
    const avaliacao = avaliar();

    expect(avaliacao.resultado).toBe(RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO);
    expect(avaliacao.criterios).toHaveLength(12);
    expect(avaliacao.criterios.every((item) => item.situacao === SITUACAO_CRITERIO.OK)).toBe(true);
  });

  it("o primeiro critério é a idade, calculada pela data de nascimento", () => {
    const [idade] = avaliar().criterios;

    expect(idade).toMatchObject({
      id: "idade",
      situacao: SITUACAO_CRITERIO.OK,
      texto: "Idade entre 16 e 69 anos",
    });
  });

  it.each([
    [PERGUNTA.INTERVALO, RESPOSTA.SIM],
    [PERGUNTA.PESO, RESPOSTA.NAO],
    [PERGUNTA.SONO, RESPOSTA.NAO],
    [PERGUNTA.GRIPE, RESPOSTA.SIM],
    [PERGUNTA.TATUAGEM, "menosDe7Dias"],
    [PERGUNTA.TATUAGEM, "semComprovacao"],
    [PERGUNTA.ALCOOL, RESPOSTA.SIM],
    [PERGUNTA.GESTACAO, RESPOSTA.SIM],
    [PERGUNTA.MEDICAMENTOS, "canetaEmagrecer"],
    [PERGUNTA.MALARIA, RESPOSTA.SIM],
    [PERGUNTA.SAUDE_HOJE, RESPOSTA.NAO],
  ])("%s = %s leva a INAPTO e diz o motivo e quando poderá doar", (pergunta, resposta) => {
    const avaliacao = avaliar({ [pergunta]: resposta });
    const item = avaliacao.criterios.find(({ id }) => id === pergunta);

    expect(avaliacao.resultado).toBe(RESULTADO_PRE_TRIAGEM.INAPTO);
    expect(item.situacao).toBe(SITUACAO_CRITERIO.IMPEDIMENTO);
    expect(item.texto).toBeTruthy();
    expect(item.quando).toBeTruthy();
  });

  it.each([
    [PERGUNTA.INTERVALO, RESPOSTA.NAO_SEI],
    [PERGUNTA.PESO, RESPOSTA.NAO_SEI],
    [PERGUNTA.TATUAGEM, "localRegularizado"],
    [PERGUNTA.MEDICAMENTOS, "outro"],
    [PERGUNTA.MEDICAMENTOS, RESPOSTA.NAO_SEI],
    [PERGUNTA.PROCEDIMENTO, RESPOSTA.SIM],
    [PERGUNTA.PROCEDIMENTO, RESPOSTA.NAO_SEI],
    [PERGUNTA.MALARIA, RESPOSTA.NAO_SEI],
    [PERGUNTA.SAUDE_HOJE, RESPOSTA.NAO_SEI],
  ])("%s = %s não bloqueia: fica para confirmar no hemocentro", (pergunta, resposta) => {
    const avaliacao = avaliar({ [pergunta]: resposta });

    expect(avaliacao.resultado).toBe(RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO);
    expect(situacaoDe(avaliacao, pergunta)).toBe(SITUACAO_CRITERIO.CONFIRMAR);
  });

  it("a opção 'Não se aplica' da gestação não é impedimento", () => {
    const avaliacao = avaliar({ [PERGUNTA.GESTACAO]: RESPOSTA.NAO_SE_APLICA });

    expect(avaliacao.resultado).toBe(RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO);
    expect(situacaoDe(avaliacao, PERGUNTA.GESTACAO)).toBe(SITUACAO_CRITERIO.OK);
  });

  it("lista todos os impedimentos, não só o primeiro", () => {
    const avaliacao = avaliar({
      [PERGUNTA.SONO]: RESPOSTA.NAO,
      [PERGUNTA.ALCOOL]: RESPOSTA.SIM,
      [PERGUNTA.PESO]: RESPOSTA.NAO_SEI,
    });
    const impedimentos = avaliacao.criterios.filter(
      ({ situacao }) => situacao === SITUACAO_CRITERIO.IMPEDIMENTO
    );

    expect(impedimentos.map(({ id }) => id)).toEqual([PERGUNTA.SONO, PERGUNTA.ALCOOL]);
    expect(situacaoDe(avaliacao, PERGUNTA.PESO)).toBe(SITUACAO_CRITERIO.CONFIRMAR);
  });

  it("a pergunta de já ter doado não gera critério próprio", () => {
    const ids = avaliar().criterios.map(({ id }) => id);

    expect(ids).not.toContain(PERGUNTA.JA_DOOU);
  });

  it("recusa resposta ausente ou que não existe na pergunta", () => {
    const { [PERGUNTA.SONO]: _sono, ...semSono } = RESPOSTAS_APTAS;

    expect(() => avaliarAptidao(semSono, ADULTO, HOJE)).toThrow(PERGUNTA.SONO);
    expect(() => avaliar({ [PERGUNTA.SONO]: "talvez" })).toThrow(PERGUNTA.SONO);
  });
});

describe("avaliarAptidao: limites de idade", () => {
  const situacaoIdade = (avaliacao) => situacaoDe(avaliacao, "idade");

  it("15 anos é INAPTO; o dia antes do aniversário de 16 ainda conta como 15", () => {
    expect(avaliar({}, doadorComIdade(15)).resultado).toBe(RESULTADO_PRE_TRIAGEM.INAPTO);
    expect(avaliar({}, doadorComIdade(16, 1)).resultado).toBe(RESULTADO_PRE_TRIAGEM.INAPTO);
  });

  it("16 e 17 anos podem doar, com a autorização dos responsáveis a confirmar", () => {
    for (const anos of [16, 17]) {
      const avaliacao = avaliar({}, doadorComIdade(anos));

      expect(avaliacao.resultado).toBe(RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO);
      expect(situacaoIdade(avaliacao)).toBe(SITUACAO_CRITERIO.CONFIRMAR);
    }
  });

  it("18 anos não precisa de autorização", () => {
    expect(situacaoIdade(avaliar({}, doadorComIdade(18)))).toBe(SITUACAO_CRITERIO.OK);
  });

  it("primeira doação: 60 anos pode, 61 anos é INAPTO", () => {
    const primeira = { [PERGUNTA.JA_DOOU]: RESPOSTA.NAO };

    expect(avaliar(primeira, doadorComIdade(60)).resultado).toBe(
      RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO
    );

    const aos61 = avaliar(primeira, doadorComIdade(61));
    expect(aos61.resultado).toBe(RESULTADO_PRE_TRIAGEM.INAPTO);
    expect(situacaoIdade(aos61)).toBe(SITUACAO_CRITERIO.IMPEDIMENTO);
  });

  it("quem já doou segue podendo aos 61 e aos 69 anos", () => {
    for (const anos of [61, 69]) {
      const avaliacao = avaliar({}, doadorComIdade(anos));

      expect(avaliacao.resultado).toBe(RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO);
      expect(situacaoIdade(avaliacao)).toBe(SITUACAO_CRITERIO.OK);
    }
  });

  it("aos 70 anos, quem já doa fica para confirmar e quem nunca doou é INAPTO", () => {
    const regular = avaliar({}, doadorComIdade(70));
    expect(regular.resultado).toBe(RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO);
    expect(situacaoIdade(regular)).toBe(SITUACAO_CRITERIO.CONFIRMAR);

    const iniciante = avaliar({ [PERGUNTA.JA_DOOU]: RESPOSTA.NAO }, doadorComIdade(70));
    expect(iniciante.resultado).toBe(RESULTADO_PRE_TRIAGEM.INAPTO);
  });
});

describe("PERGUNTAS_PRE_TRIAGEM", () => {
  it("cada pergunta tem opções com valores únicos e ao menos uma sem impedimento", () => {
    for (const pergunta of PERGUNTAS_PRE_TRIAGEM) {
      const valores = pergunta.opcoes.map(({ valor }) => valor);

      expect(new Set(valores).size).toBe(valores.length);
      expect(pergunta.opcoes.some((opcao) => !opcao.impedimento)).toBe(true);
    }
  });

  it("uma opção nunca é impedimento e confirmação ao mesmo tempo", () => {
    for (const pergunta of PERGUNTAS_PRE_TRIAGEM) {
      for (const opcao of pergunta.opcoes) {
        expect(Boolean(opcao.impedimento && opcao.confirmar)).toBe(false);
      }
    }
  });

  it("todo impedimento diz o motivo e quando a pessoa poderá doar", () => {
    const impedimentos = PERGUNTAS_PRE_TRIAGEM.flatMap(({ opcoes }) =>
      opcoes.filter(({ impedimento }) => impedimento)
    );

    expect(impedimentos.length).toBeGreaterThan(0);
    for (const { impedimento } of impedimentos) {
      expect(impedimento.motivo).toBeTruthy();
      expect(impedimento.quando).toBeTruthy();
    }
  });
});

describe("resumirCampanhasCompativeis", () => {
  const campanha = (tipos, status = STATUS_CAMPANHA.ATIVA) => ({
    status,
    tiposSanguineosAceitos: tipos,
  });

  const CAMPANHAS = [
    campanha([TIPO_SANGUINEO.O_NEGATIVO, TIPO_SANGUINEO.A_POSITIVO]),
    campanha([TIPO_SANGUINEO.O_NEGATIVO]),
    campanha([TIPO_SANGUINEO.B_POSITIVO]),
    campanha([TIPO_SANGUINEO.O_NEGATIVO], STATUS_CAMPANHA.ENCERRADA),
    campanha([TIPO_SANGUINEO.O_NEGATIVO], STATUS_CAMPANHA.AGENDADA),
  ];

  it("conta só as campanhas ativas que pedem o tipo do doador", () => {
    expect(resumirCampanhasCompativeis(CAMPANHAS, TIPO_SANGUINEO.O_NEGATIVO)).toBe(
      "Há 2 campanhas ativas que pedem o seu tipo sanguíneo (O−)."
    );
  });

  it("usa o singular quando há uma campanha", () => {
    expect(resumirCampanhasCompativeis(CAMPANHAS, TIPO_SANGUINEO.B_POSITIVO)).toBe(
      "Há 1 campanha ativa que pede o seu tipo sanguíneo (B+)."
    );
  });

  it("sem campanha para o tipo, avisa e mantém o caminho para ver todas", () => {
    expect(resumirCampanhasCompativeis(CAMPANHAS, TIPO_SANGUINEO.AB_NEGATIVO)).toBe(
      "Nenhuma campanha ativa pede o seu tipo sanguíneo (AB−) agora, mas você pode ver todas as campanhas."
    );
    expect(resumirCampanhasCompativeis([], TIPO_SANGUINEO.O_NEGATIVO)).toContain("Nenhuma campanha");
  });

  it("sem tipo sanguíneo conhecido, não resume nada", () => {
    for (const tipo of [TIPO_SANGUINEO.DESCONHECIDO, undefined, null]) {
      expect(resumirCampanhasCompativeis(CAMPANHAS, tipo)).toBeNull();
    }
  });

  it("campanha sem lista de tipos não conta", () => {
    expect(resumirCampanhasCompativeis([{ status: STATUS_CAMPANHA.ATIVA }], TIPO_SANGUINEO.O_NEGATIVO)).toContain(
      "Nenhuma campanha"
    );
  });
});

describe("resumirCriterios", () => {
  const criterios = (...situacoes) => situacoes.map((situacao, i) => ({ id: `c${i}`, situacao }));
  const { OK, CONFIRMAR, IMPEDIMENTO } = SITUACAO_CRITERIO;

  it("conta os critérios por situação", () => {
    const resumo = resumirCriterios(criterios(OK, OK, CONFIRMAR, IMPEDIMENTO));

    expect(resumo).toMatchObject({ total: 4, ok: 2, confirmar: 1, impedimento: 1 });
    expect(resumo.porcentagens).toEqual({ ok: 50, confirmar: 25, impedimento: 25 });
  });

  it("as porcentagens somam 100 mesmo com dízima", () => {
    const { porcentagens } = resumirCriterios(criterios(OK, CONFIRMAR, IMPEDIMENTO));
    expect(porcentagens.ok + porcentagens.confirmar + porcentagens.impedimento).toBe(100);
  });

  it("situação sem nenhum critério fica com 0%", () => {
    const { porcentagens } = resumirCriterios(criterios(OK, OK, OK, CONFIRMAR, CONFIRMAR, CONFIRMAR, CONFIRMAR));
    expect(porcentagens.impedimento).toBe(0);
    expect(porcentagens.ok + porcentagens.confirmar).toBe(100);
  });

  it("sem critérios, tudo zero", () => {
    expect(resumirCriterios([])).toEqual({
      total: 0,
      ok: 0,
      confirmar: 0,
      impedimento: 0,
      porcentagens: { ok: 0, confirmar: 0, impedimento: 0 },
    });
  });

  it("funciona com a avaliação de verdade", () => {
    const resumo = resumirCriterios(avaliar().criterios);
    expect(resumo.ok).toBe(resumo.total);
    expect(resumo.porcentagens.ok).toBe(100);
  });
});
