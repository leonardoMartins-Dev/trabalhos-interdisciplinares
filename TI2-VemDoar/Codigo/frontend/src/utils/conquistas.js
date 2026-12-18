// Conquistas e progresso de nível do doador (Henrique, Sprint 3, artefato 4: RF-15).
// Funções puras: nada é salvo, tudo é calculado a partir das doações concluídas, então nunca fica
// desatualizado: a doação que o hemocentro conclui hoje já vale a conquista de hoje.
//
// Os níveis (Iniciante, Prata, Ouro...) são as faixas de utils/rank.js; aqui só se mede o caminho
// até o próximo.

import { FAIXAS_RANK, calcularRank } from "./rank";

/**
 * Catálogo na ordem em que aparece na tela. `descricao` diz o que a conquista pede.
 * `doacoes` (nas conquistas por quantidade) é o total de doações necessário.
 */
export const CONQUISTAS = Object.freeze([
  { id: "PRIMEIRA_DOACAO", titulo: "Primeira doação", descricao: "Concluir a primeira doação.", doacoes: 1 },
  {
    id: "DOADOR_DE_EMERGENCIA",
    titulo: "Doador de emergência",
    descricao: "Doar em uma campanha de prioridade crítica.",
  },
  { id: "TRES_DOACOES", titulo: "Três doações", descricao: "Três doações concluídas pelo VemDoar.", doacoes: 3 },
  { id: "CINCO_DOACOES", titulo: "Cinco doações", descricao: "Cinco doações concluídas pelo VemDoar.", doacoes: 5 },
  { id: "DEZ_DOACOES", titulo: "Dez doações", descricao: "Dez doações concluídas pelo VemDoar.", doacoes: 10 },
  { id: "UM_ANO_DOANDO", titulo: "Um ano doando", descricao: "Doações em dois semestres seguidos." },
]);

// Semestre como um número em sequência: 2026 1º semestre = 4052, 2º = 4053
const semestreDaDoacao = (data) => {
  const [ano, mes] = String(data).slice(0, 7).split("-").map(Number);
  return ano * 2 + (mes <= 6 ? 0 : 1);
};

const porData = (a, b) => String(a.data).localeCompare(String(b.data));

/**
 * @param {{ data: string, emergencia?: boolean }[]} doacoes  as doações concluídas, em qualquer
 *   ordem; `emergencia` é true se a campanha era de prioridade crítica no dia da doação
 * @param {number} [total]  quantas doações o doador tem (o `qtdDoacoes` do cadastro); por padrão,
 *   a quantidade de `doacoes`. Pode ser maior que a lista: doações antigas sem registro de data.
 * @returns {{ id, titulo, descricao, conquistada: boolean, conquistadaEm: string|null,
 *             falta: number|null, meta: number|null }[]}
 *   `conquistadaEm` é a data da doação que fez a conquista (null se ela não tem registro);
 *   `falta` é quantas doações faltam, só nas conquistas por quantidade ainda não alcançadas.
 *   `meta` é o total necessário, ou null nas conquistas com critérios especiais.
 */
export function calcularConquistas(doacoes, total = doacoes.length) {
  const ordenadas = [...doacoes].sort(porData);
  const quantidade = Math.max(total, 0);

  return CONQUISTAS.map(({ id, titulo, descricao, doacoes: necessarias }) => {
    let conquistadaEm = null;
    let conquistada = false;

    if (necessarias !== undefined) {
      conquistada = quantidade >= necessarias;
      conquistadaEm = conquistada ? (ordenadas[necessarias - 1]?.data ?? null) : null;
    } else if (id === "DOADOR_DE_EMERGENCIA") {
      const emergencia = ordenadas.find((doacao) => doacao.emergencia);
      conquistada = Boolean(emergencia);
      conquistadaEm = emergencia?.data ?? null;
    } else if (id === "UM_ANO_DOANDO") {
      // A doação que completa o par de semestres seguidos é a que dá a data
      const vistos = new Set();
      for (const doacao of ordenadas) {
        const semestre = semestreDaDoacao(doacao.data);
        if (vistos.has(semestre - 1)) {
          conquistada = true;
          conquistadaEm = doacao.data;
          break;
        }
        vistos.add(semestre);
      }
    }

    const falta = !conquistada && necessarias !== undefined ? necessarias - quantidade : null;
    return { id, titulo, descricao, conquistada, conquistadaEm, falta, meta: necessarias ?? null };
  });
}

// Primeiro a próxima meta de doações; depois, os critérios especiais ainda pendentes.
export function obterProximaConquista(conquistas) {
  return conquistas.find(({ conquistada, meta }) => !conquistada && meta !== null)
    ?? conquistas.find(({ conquistada }) => !conquistada)
    ?? null;
}

/**
 * Onde o doador está na escada de níveis.
 *
 * @returns {{ rank: string, proximo: { rank: string, minimo: number }|null,
 *             falta: number, percentual: number }}
 *   `proximo` é null no último nível (Veterano). `percentual` é de 0 a 100: as doações já feitas
 *   sobre as que o próximo nível pede, o mesmo "4 de 5" que a tela escreve.
 */
export function progressoDoNivel(totalDoacoes) {
  const total = Number.isFinite(totalDoacoes) ? Math.max(0, Math.floor(totalDoacoes)) : 0;
  const rank = calcularRank(total);

  // FAIXAS_RANK vai da faixa mais alta para a mais baixa: a de cima do nível atual vem antes dele
  const indice = FAIXAS_RANK.findIndex((faixa) => faixa.rank === rank);
  const acima = indice > 0 ? FAIXAS_RANK[indice - 1] : null;

  if (!acima) return { rank, proximo: null, falta: 0, percentual: 100 };

  return {
    rank,
    proximo: { rank: acima.rank, minimo: acima.minimo },
    falta: acima.minimo - total,
    percentual: Math.round((total / acima.minimo) * 100),
  };
}
