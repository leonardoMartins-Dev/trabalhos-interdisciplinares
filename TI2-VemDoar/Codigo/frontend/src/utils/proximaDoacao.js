// Quando o doador pode doar de novo (Henrique, Sprint 3, artefato 4: RF-13 e RNF-09).
// Funções puras: recebem as datas das doações concluídas e o sexo, e não mexem em nada.
// Também usadas pela notificação de "próxima doação" (artefato 2) e pelo Início (artefato 6).
//
// REGRAS (intervalos do Ministério da Saúde)
//   Intervalo entre duas doações: 60 dias para homens e 90 dias para mulheres.
//   Limite em 12 meses: 4 doações para homens e 3 para mulheres.
//   Sem o sexo informado no Perfil, vale a regra mais cuidadosa: 90 dias e 3 doações por ano.
//
// DATAS
//   As doações vêm como as datas salvas nos agendamentos ("2026-11-05T00:00:00.000Z", meia-noite
//   UTC) e a resposta é um dia "AAAA-MM-DD", sem horário, para não depender de fuso.
//
// COMO USAR
//   const datas = agendamentosConcluidos.map(({ data }) => data);
//   const aPartirDe = proximaDataElegivel(datas, doador.sexo);       // "2027-01-04" ou null
//   const podeDoar = podeDoarEm(aPartirDe);                          // true se já chegou
//   const restantes = doacoesRestantesNoAno(datas, doador.sexo);     // quantas ainda cabem

import { SEXO } from "../constants/enums";
import { diaDeHoje, somarDias } from "./horarios";

const INTERVALO_DIAS = Object.freeze({ [SEXO.MASCULINO]: 60, [SEXO.FEMININO]: 90 });
const LIMITE_ANUAL = Object.freeze({ [SEXO.MASCULINO]: 4, [SEXO.FEMININO]: 3 });
const INTERVALO_PADRAO = 90;
const LIMITE_PADRAO = 3;

/** Dias de espera depois de uma doação. Sexo ausente ou desconhecido usa o mais cuidadoso (90). */
export const intervaloEmDias = (sexo) => INTERVALO_DIAS[sexo] ?? INTERVALO_PADRAO;

/** Doações permitidas em 12 meses. Sexo ausente ou desconhecido usa o mais cuidadoso (3). */
export const limiteAnual = (sexo) => LIMITE_ANUAL[sexo] ?? LIMITE_PADRAO;

// A data salva é meia-noite UTC: os dez primeiros caracteres já são o dia
const diaDaDoacao = (data) => String(data).slice(0, 10);

// "2026-11-05" → "2027-11-05". 29/02 cai em 28/02 do ano seguinte.
function somarUmAno(dia) {
  const data = new Date(`${dia}T00:00:00.000Z`);
  const mes = data.getUTCMonth();
  data.setUTCFullYear(data.getUTCFullYear() + 1);
  if (data.getUTCMonth() !== mes) data.setUTCDate(0);
  return data.toISOString().slice(0, 10);
}

/**
 * A partir de que dia o doador pode doar de novo: a mais tardia entre
 *   1. a última doação + o intervalo (60 ou 90 dias) e
 *   2. o dia em que a doação mais antiga que ainda conta para o limite completa 12 meses.
 * O dia calculado já pode doar ("a partir de"): 60 dias depois da doação é o primeiro dia liberado.
 *
 * @param {string[]} datasDasDoacoes  datas das doações concluídas, em qualquer ordem
 * @param {string} [sexo]             SEXO.MASCULINO ou SEXO.FEMININO (ausente = regra mais cuidadosa)
 * @returns {string|null}  "AAAA-MM-DD", ou null se ainda não doou (pode doar a qualquer dia)
 */
export function proximaDataElegivel(datasDasDoacoes, sexo) {
  const dias = datasDasDoacoes.map(diaDaDoacao).sort();
  if (dias.length === 0) return null;

  const porIntervalo = somarDias(dias[dias.length - 1], intervaloEmDias(sexo));

  const limite = limiteAnual(sexo);
  if (dias.length < limite) return porIntervalo;

  // Com o limite já usado, só libera quando a doação que está há `limite` posições do fim sai dos 12 meses
  const porLimite = somarUmAno(dias[dias.length - limite]);
  return porLimite > porIntervalo ? porLimite : porIntervalo;
}

/**
 * Quantas doações ainda cabem nos 12 meses de hoje (nunca menos que 0). Uma doação conta até o dia
 * anterior ao seu aniversário de um ano.
 *
 * @param {string[]} datasDasDoacoes
 * @param {string} [sexo]
 * @param {Date} [agora]
 */
export function doacoesRestantesNoAno(datasDasDoacoes, sexo, agora = new Date()) {
  const hoje = diaDeHoje(agora);
  const naJanela = datasDasDoacoes.filter((data) => somarUmAno(diaDaDoacao(data)) > hoje).length;

  return Math.max(0, limiteAnual(sexo) - naJanela);
}

/** O dia liberado já chegou? `aPartirDe` null (nunca doou) sempre pode. */
export const podeDoarEm = (aPartirDe, agora = new Date()) => aPartirDe === null || aPartirDe <= diaDeHoje(agora);

/** Dias que faltam até `aPartirDe` (0 se já chegou ou se é null). */
export function diasAte(aPartirDe, agora = new Date()) {
  if (podeDoarEm(aPartirDe, agora)) return 0;

  const dia = new Date(`${aPartirDe}T00:00:00.000Z`);
  const hoje = new Date(`${diaDeHoje(agora)}T00:00:00.000Z`);
  return Math.round((dia - hoje) / 864e5);
}
