// Nível (rank) do doador pela quantidade de doações concluídas.
// Gabriel Sousa Aguiar, Sprint 2 (artefato 3, Confirmar, cancelar e concluir agendamentos).
// Função pura: recebe um número e devolve o enum RANK_DOADOR; não mexe em nada.
//
// As faixas são a proposta do planejamento da Sprint 2 (seção 4.3 da Documentação de Estrutura de
// Dados), ainda a validar com o grupo. O doador de exemplo do seed (3 doações) é PRATA.
//
//   INICIANTE 0 a 1 · PRATA 2 a 4 · OURO 5 a 9 · PLATINA 10 a 19 · DIAMANTE 20 a 29 · VETERANO 30+
//
// Para mudar uma faixa, mude só o `minimo` dela aqui: a tela e a service usam esta lista.

import { RANK_DOADOR } from "../constants/enums";

// Da faixa mais alta para a mais baixa: a primeira em que a quantidade chega é o nível
export const FAIXAS_RANK = Object.freeze([
  { rank: RANK_DOADOR.VETERANO, minimo: 30 },
  { rank: RANK_DOADOR.DIAMANTE, minimo: 20 },
  { rank: RANK_DOADOR.PLATINA, minimo: 10 },
  { rank: RANK_DOADOR.OURO, minimo: 5 },
  { rank: RANK_DOADOR.PRATA, minimo: 2 },
  { rank: RANK_DOADOR.INICIANTE, minimo: 0 },
]);

/**
 * calcularRank(3) → "PRATA"
 * Quantidade inválida (negativa, texto, ausente) conta como 0.
 */
export function calcularRank(qtdDoacoes) {
  const quantidade = Number.isFinite(qtdDoacoes) ? Math.max(0, Math.floor(qtdDoacoes)) : 0;
  return FAIXAS_RANK.find(({ minimo }) => quantidade >= minimo).rank;
}
