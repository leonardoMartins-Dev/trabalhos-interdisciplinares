import { describe, expect, it } from "vitest";
import {
  CHAVE_MELHORES_RESULTADOS,
  corrigirResposta,
  ehMelhorResultado,
  lerMelhoresResultados,
  salvarMelhorResultado,
  somarAcertos,
} from "./quiz";

// Perguntas só de teste: o conteúdo de verdade fica em constants/quizzes.js.
const PERGUNTAS = [
  { pergunta: "Pergunta 1", opcoes: ["Verdade", "Mito"], correta: "Mito" },
  { pergunta: "Pergunta 2", opcoes: ["Verdade", "Mito"], correta: "Verdade" },
  { pergunta: "Pergunta 3", opcoes: ["A", "B", "C"], correta: "C" },
];

// localStorage de mentira: o ambiente dos testes (node) não tem navegador.
function criarArmazenamento(inicial = {}) {
  const dados = { ...inicial };
  return {
    getItem: (chave) => (chave in dados ? dados[chave] : null),
    setItem: (chave, valor) => {
      dados[chave] = String(valor);
    },
    dados,
  };
}

// Navegador que bloqueia o localStorage (aba anônima, cookies desligados).
const ARMAZENAMENTO_BLOQUEADO = {
  getItem: () => {
    throw new Error("bloqueado");
  },
  setItem: () => {
    throw new Error("bloqueado");
  },
};

describe("corrigirResposta", () => {
  it("acerta quando a resposta é a correta", () => {
    expect(corrigirResposta(PERGUNTAS[0], "Mito")).toBe(true);
  });

  it("erra quando a resposta é outra opção", () => {
    expect(corrigirResposta(PERGUNTAS[0], "Verdade")).toBe(false);
  });

  it("erra quando não há resposta", () => {
    expect(corrigirResposta(PERGUNTAS[0], undefined)).toBe(false);
  });

  it("não quebra sem pergunta", () => {
    expect(corrigirResposta(undefined, "Mito")).toBe(false);
  });
});

describe("somarAcertos", () => {
  it("conta todas certas", () => {
    expect(somarAcertos(["Mito", "Verdade", "C"], PERGUNTAS)).toEqual({ acertos: 3, total: 3 });
  });

  it("conta só as certas", () => {
    expect(somarAcertos(["Mito", "Mito", "A"], PERGUNTAS)).toEqual({ acertos: 1, total: 3 });
  });

  it("pergunta sem resposta conta como erro", () => {
    expect(somarAcertos(["Mito"], PERGUNTAS)).toEqual({ acertos: 1, total: 3 });
  });

  it("sem respostas, zero acertos", () => {
    expect(somarAcertos([], PERGUNTAS)).toEqual({ acertos: 0, total: 3 });
  });

  it("quiz sem perguntas devolve zero de zero", () => {
    expect(somarAcertos([], [])).toEqual({ acertos: 0, total: 0 });
  });
});

describe("ehMelhorResultado", () => {
  it("sem recorde, qualquer resultado é o melhor", () => {
    expect(ehMelhorResultado({ acertos: 0, total: 8 }, undefined)).toBe(true);
  });

  it("mais acertos bate o recorde", () => {
    expect(ehMelhorResultado({ acertos: 7, total: 8 }, { acertos: 5, total: 8 })).toBe(true);
  });

  it("menos acertos não bate o recorde", () => {
    expect(ehMelhorResultado({ acertos: 4, total: 8 }, { acertos: 5, total: 8 })).toBe(false);
  });

  it("empate não troca o recorde", () => {
    expect(ehMelhorResultado({ acertos: 5, total: 8 }, { acertos: 5, total: 8 })).toBe(false);
  });

  it("compara a proporção quando o total de perguntas mudou", () => {
    // 8 de 10 (80%) bate 7 de 8 (87,5%)? Não.
    expect(ehMelhorResultado({ acertos: 8, total: 10 }, { acertos: 7, total: 8 })).toBe(false);
    // 9 de 10 (90%) bate 7 de 8 (87,5%)? Sim.
    expect(ehMelhorResultado({ acertos: 9, total: 10 }, { acertos: 7, total: 8 })).toBe(true);
  });
});

describe("lerMelhoresResultados", () => {
  it("devolve o que está salvo", () => {
    const salvo = { "verdade-ou-mito": { acertos: 7, total: 8 } };
    const armazenamento = criarArmazenamento({
      [CHAVE_MELHORES_RESULTADOS]: JSON.stringify(salvo),
    });

    expect(lerMelhoresResultados(armazenamento)).toEqual(salvo);
  });

  it("sem nada salvo, devolve vazio", () => {
    expect(lerMelhoresResultados(criarArmazenamento())).toEqual({});
  });

  it("com JSON estragado, devolve vazio", () => {
    const armazenamento = criarArmazenamento({ [CHAVE_MELHORES_RESULTADOS]: "{estragado" });
    expect(lerMelhoresResultados(armazenamento)).toEqual({});
  });

  it("com algo que não é objeto salvo, devolve vazio", () => {
    const armazenamento = criarArmazenamento({ [CHAVE_MELHORES_RESULTADOS]: "[1, 2]" });
    expect(lerMelhoresResultados(armazenamento)).toEqual({});
  });

  it("com o navegador bloqueando, devolve vazio", () => {
    expect(lerMelhoresResultados(ARMAZENAMENTO_BLOQUEADO)).toEqual({});
  });

  it("sem localStorage nenhum, devolve vazio", () => {
    expect(lerMelhoresResultados(undefined)).toEqual({});
  });
});

describe("salvarMelhorResultado", () => {
  it("na primeira vez, salva e avisa que é recorde", () => {
    const armazenamento = criarArmazenamento();

    expect(salvarMelhorResultado("verdade-ou-mito", { acertos: 6, total: 8 }, armazenamento)).toBe(true);
    expect(lerMelhoresResultados(armazenamento)).toEqual({
      "verdade-ou-mito": { acertos: 6, total: 8 },
    });
  });

  it("troca o recorde quando o resultado é melhor", () => {
    const armazenamento = criarArmazenamento();
    salvarMelhorResultado("verdade-ou-mito", { acertos: 5, total: 8 }, armazenamento);

    expect(salvarMelhorResultado("verdade-ou-mito", { acertos: 7, total: 8 }, armazenamento)).toBe(true);
    expect(lerMelhoresResultados(armazenamento)["verdade-ou-mito"]).toEqual({ acertos: 7, total: 8 });
  });

  it("mantém o recorde quando o resultado é pior", () => {
    const armazenamento = criarArmazenamento();
    salvarMelhorResultado("verdade-ou-mito", { acertos: 7, total: 8 }, armazenamento);

    expect(salvarMelhorResultado("verdade-ou-mito", { acertos: 3, total: 8 }, armazenamento)).toBe(false);
    expect(lerMelhoresResultados(armazenamento)["verdade-ou-mito"]).toEqual({ acertos: 7, total: 8 });
  });

  it("não mexe nos recordes dos outros quizzes", () => {
    const armazenamento = criarArmazenamento();
    salvarMelhorResultado("tipo-sanguineo", { acertos: 8, total: 8 }, armazenamento);
    salvarMelhorResultado("verdade-ou-mito", { acertos: 4, total: 8 }, armazenamento);

    expect(lerMelhoresResultados(armazenamento)).toEqual({
      "tipo-sanguineo": { acertos: 8, total: 8 },
      "verdade-ou-mito": { acertos: 4, total: 8 },
    });
  });

  it("com o navegador bloqueando, não quebra e devolve false", () => {
    expect(
      salvarMelhorResultado("verdade-ou-mito", { acertos: 6, total: 8 }, ARMAZENAMENTO_BLOQUEADO)
    ).toBe(false);
  });
});
