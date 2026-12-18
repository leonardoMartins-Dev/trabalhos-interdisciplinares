// Regras e funções puras do artefato 3 da Sprint 2, Confirmar, cancelar e concluir agendamentos
// (Gabriel Sousa Aguiar). Arquivo próprio para não mexer em utils/agendamentos.js, que é do Leonardo.

import { STATUS_AGENDAMENTO } from "../constants/enums";
import { rotuloDiaAgendamento } from "./agendamentos";
import { diaDeHoje } from "./horarios";

export const ROTULO_STATUS_AGENDAMENTO = Object.freeze({
  PENDENTE: "Pendente",
  CONFIRMADO: "Confirmado",
  CANCELADO: "Cancelado",
  CONCLUIDO: "Concluído",
});

/**
 * Mudanças de status permitidas (seção 8.3 da Documentação de Estrutura de Dados).
 * CONCLUIDO e CANCELADO são finais: não mudam mais.
 */
export const TRANSICOES_STATUS = Object.freeze({
  [STATUS_AGENDAMENTO.PENDENTE]: [STATUS_AGENDAMENTO.CONFIRMADO, STATUS_AGENDAMENTO.CANCELADO],
  [STATUS_AGENDAMENTO.CONFIRMADO]: [STATUS_AGENDAMENTO.CONCLUIDO, STATUS_AGENDAMENTO.CANCELADO],
  [STATUS_AGENDAMENTO.CONCLUIDO]: [],
  [STATUS_AGENDAMENTO.CANCELADO]: [],
});

/** podeMudarStatus("PENDENTE", "CONFIRMADO") → true · podeMudarStatus("CANCELADO", "CONFIRMADO") → false */
export const podeMudarStatus = (de, para) => TRANSICOES_STATUS[de]?.includes(para) ?? false;

/** Situação final: o agendamento não muda mais. */
export const statusFinal = (status) => TRANSICOES_STATUS[status]?.length === 0;

/** "2026-10-28T00:00:00.000Z" → "2026-10-28" (o dia salvo é sempre meia-noite UTC). */
export const diaDoAgendado = (agendado) => agendado.data.slice(0, 10);

/** Os dias que têm agendamento, sem repetir e em ordem. */
export function diasDosAgendados(agendados) {
  return [...new Set(agendados.map(diaDoAgendado))].sort();
}

/**
 * Dia que a tela mostra ao abrir: o primeiro de hoje em diante (é o que ainda pede ação) ou, se
 * todos já passaram, o último. Sem nenhum dia, "".
 */
export function diaInicial(dias, hoje = diaDeHoje()) {
  return dias.find((dia) => dia >= hoje) ?? dias.at(-1) ?? "";
}

/** Quantos agendados em cada situação: { PENDENTE: 1, CONFIRMADO: 0, CONCLUIDO: 2, CANCELADO: 0 } */
export function contarPorStatus(agendados) {
  const contagem = {
    [STATUS_AGENDAMENTO.PENDENTE]: 0,
    [STATUS_AGENDAMENTO.CONFIRMADO]: 0,
    [STATUS_AGENDAMENTO.CONCLUIDO]: 0,
    [STATUS_AGENDAMENTO.CANCELADO]: 0,
  };
  for (const { status } of agendados) {
    if (status in contagem) contagem[status] += 1;
  }
  return contagem;
}

/**
 * Filtra pela escolha da tela, mantendo a ordem. Filtro vazio ("" ou ausente) não filtra.
 * @param {{ dia?: string, status?: string }} filtros  dia "AAAA-MM-DD"; status um STATUS_AGENDAMENTO
 */
export function filtrarAgendados(agendados, { dia = "", status = "" } = {}) {
  return agendados.filter(
    (agendado) => (!dia || diaDoAgendado(agendado) === dia) && (!status || agendado.status === status)
  );
}

/** ("2026-10-28T00:00:00.000Z", "09:00") → "qua 28/10, 09:00" */
export function rotuloDataHorario(dataSalva, horario) {
  const { semana, data } = rotuloDiaAgendamento(dataSalva.slice(0, 10));
  return `${semana.toLowerCase()} ${data}, ${horario}`;
}
