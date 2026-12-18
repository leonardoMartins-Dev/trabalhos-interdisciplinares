// Regras e funções puras do Painel do hemocentro (Gabriel Sousa Aguiar, Sprint 3, artefato 3):
// contagens do resumo, etapas do funil, porcentagens e o texto de "atualizado há...".
// Recebem os documentos como estão no banco e o "agora"; não mexem em nada nem chamam o banco.

import { STATUS_AGENDAMENTO, TIPO_INTERACAO } from "../constants/enums";
import { diaDoAgendado } from "./agendados";
import { STATUS_CAMPANHA } from "./campanhas";
import { agendamentoAtivo } from "./agendamentos";
import { diaDeHoje, somarDias } from "./horarios";

/** De quanto em quanto tempo o painel busca os números de novo (RNF-05). */
export const INTERVALO_ATUALIZACAO_MS = 30_000;

/**
 * As etapas do funil, na ordem. `deQuem` completa a frase "41% dos interessados": a porcentagem
 * de cada etapa é sempre em relação à anterior.
 */
export const ETAPAS_DO_FUNIL = Object.freeze([
  { id: "visualizacoes", rotulo: "Visualizações", detalhe: "doadores que abriram a campanha", deQuem: null },
  {
    id: "interesses",
    rotulo: "Interesses",
    detalhe: "clicaram em Tenho interesse ou Agendar",
    deQuem: "das visualizações",
  },
  { id: "agendamentos", rotulo: "Agendamentos", detalhe: "", deQuem: "dos interessados" },
  { id: "concluidos", rotulo: "Doações concluídas", detalhe: "", deQuem: "dos agendados" },
]);

/**
 * Os quatro números do funil de uma campanha.
 *
 * - visualizacoes e interesses: uma interação por doador, campanha, tipo e dia (o banco já
 *   guarda assim), então um doador que volta em outro dia conta de novo
 * - agendamentos: todos os que não foram cancelados (pendentes, confirmados e concluídos), os
 *   mesmos que a lista de agendados da campanha mostra
 * - concluidos: os agendamentos com a doação concluída
 *
 * @param {object[]} interacoes   documentos de interacoesCampanha DA campanha
 * @param {object[]} agendamentos documentos de agendamentos DA campanha
 * @returns {{ visualizacoes: number, interesses: number, agendamentos: number, concluidos: number }}
 */
export function contarFunil(interacoes, agendamentos) {
  const contarTipo = (tipo) => interacoes.filter((interacao) => interacao.tipo === tipo).length;

  return {
    visualizacoes: contarTipo(TIPO_INTERACAO.VISUALIZACAO),
    interesses: contarTipo(TIPO_INTERACAO.INTERESSE),
    agendamentos: agendamentos.filter(({ status }) => status !== STATUS_AGENDAMENTO.CANCELADO).length,
    concluidos: agendamentos.filter(({ status }) => status === STATUS_AGENDAMENTO.CONCLUIDO).length,
  };
}

/** porcentagemDe(129, 312) → 41 · null quando o total é 0 (não existe "x% de zero"). */
export function porcentagemDe(parte, total) {
  return total > 0 ? Math.round((parte / total) * 100) : null;
}

/**
 * As etapas prontas para desenhar o funil.
 *   porcentagem: em relação à etapa anterior (null na primeira e quando a anterior é 0)
 *   largura:     a barra, de 0 a 100, proporcional à maior etapa; uma etapa com algum valor nunca
 *                some (largura mínima 2), para uma doação entre mil visualizações continuar visível
 *
 * @param {{ visualizacoes: number, interesses: number, agendamentos: number, concluidos: number }} funil
 */
export function montarEtapasDoFunil(funil) {
  const maior = Math.max(0, ...ETAPAS_DO_FUNIL.map(({ id }) => funil[id]));

  return ETAPAS_DO_FUNIL.map((etapa, indice) => {
    const valor = funil[etapa.id];
    const anterior = indice === 0 ? null : funil[ETAPAS_DO_FUNIL[indice - 1].id];
    const proporcional = maior > 0 ? Math.round((valor / maior) * 100) : 0;

    return {
      ...etapa,
      valor,
      porcentagem: anterior === null ? null : porcentagemDe(valor, anterior),
      largura: valor > 0 ? Math.max(proporcional, 2) : 0,
    };
  });
}

/**
 * Os quatro números do resumo, para os agendamentos das campanhas DO hemocentro.
 *
 * - agendadosHoje: agendamentos de hoje que não foram cancelados (os já concluídos também contam:
 *   é o total do dia, que não diminui conforme as doações acontecem)
 * - aguardandoConfirmacao: agendamentos PENDENTE, de qualquer dia
 * - concluidosNoMes: doações concluídas com a data no mês de hoje (o agendamento não guarda a hora
 *   em que foi concluído, então vale o dia marcado)
 * - horariosLivresNaSemana: horários sem agendamento ativo, que ainda não começaram, de hoje até
 *   daqui a 6 dias
 *
 * @param {object[]} agendamentos agendamentos das campanhas do hemocentro
 * @param {object[]} horarios     horariosDisponiveis do hemocentro
 * @param {Date} [agora]
 */
export function resumirAgendamentos(agendamentos, horarios, agora = new Date()) {
  const hoje = diaDeHoje(agora);
  const mes = hoje.slice(0, 7);
  const ultimoDiaDaSemana = somarDias(hoje, 6);
  const reservados = new Set(
    agendamentos.filter(({ status }) => agendamentoAtivo(status)).map((agendamento) => agendamento.horarioDisponivelId)
  );

  const horarioLivre = (horario) => {
    const dia = horario.data.slice(0, 10);
    const inicio = new Date(`${dia}T${horario.horaInicio}:00`);
    return dia <= ultimoDiaDaSemana && inicio > agora && !reservados.has(horario._id);
  };

  return {
    agendadosHoje: agendamentos.filter(
      (agendamento) => agendamento.status !== STATUS_AGENDAMENTO.CANCELADO && diaDoAgendado(agendamento) === hoje
    ).length,
    aguardandoConfirmacao: agendamentos.filter(({ status }) => status === STATUS_AGENDAMENTO.PENDENTE).length,
    concluidosNoMes: agendamentos.filter(
      (agendamento) => agendamento.status === STATUS_AGENDAMENTO.CONCLUIDO && diaDoAgendado(agendamento).startsWith(mes)
    ).length,
    horariosLivresNaSemana: horarios.filter(horarioLivre).length,
  };
}

/** Da mais recente para a mais antiga: começou depois vem antes; empate, termina depois vem antes. */
export function ordenarPorRecencia(campanhas) {
  return [...campanhas].sort(
    (a, b) => b.dataInicio.localeCompare(a.dataInicio) || b.dataTermino.localeCompare(a.dataTermino)
  );
}

/**
 * A campanha que o funil mostra ao abrir o painel: a mais recente que já começou. Uma campanha
 * agendada ainda não teve visualização nenhuma, e abrir o painel com tudo zerado parece vazio.
 * Só há campanhas agendadas? Fica a primeira da lista. `campanhas` já vem da mais recente para a
 * mais antiga (painelService).
 */
export const campanhaPadraoDoFunil = (campanhas) =>
  campanhas.find(({ status }) => status !== STATUS_CAMPANHA.AGENDADA) ?? campanhas[0];

/** rotuloQuantidade(1, "doador", "doadores") → "1 doador" · (12, ...) → "12 doadores" */
export const rotuloQuantidade = (quantidade, singular, plural) =>
  `${quantidade} ${quantidade === 1 ? singular : plural}`;

/**
 * "Atualizado ..." do painel: devolve o final da frase.
 *   0 a 4 s → "agora" · 12 s → "há 12 segundos" · 1 min → "há 1 minuto" · 5 min → "há 5 minutos"
 * Passou de uma hora, a conexão caiu há muito tempo: "há mais de 1 hora".
 */
export function tempoDesdeAtualizacao(atualizadoEm, agora = new Date()) {
  const segundos = Math.max(0, Math.floor((agora.getTime() - new Date(atualizadoEm).getTime()) / 1000));

  if (segundos < 5) return "agora";
  if (segundos < 60) return `há ${segundos} segundos`;
  const minutos = Math.floor(segundos / 60);
  if (minutos < 60) return `há ${rotuloQuantidade(minutos, "minuto", "minutos")}`;
  return "há mais de 1 hora";
}
