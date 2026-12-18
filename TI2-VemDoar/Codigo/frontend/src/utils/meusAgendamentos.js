// Regras de apresentação de "Meus agendamentos" (Henrique, Sprint 2, artefato 4).
// Funções puras: recebem os agendamentos e o "agora" e não mexem em nada.
// Arquivo próprio para não mexer em utils/agendamentos.js (Leonardo) nem em utils/agendados.js
// (Gabriel Aguiar); as regras de início do horário e de status ativo são as mesmas deles.

import { agendamentoAtivo } from "./agendamentos";
import { diaDeHoje } from "./horarios";

/**
 * Quando o agendamento começa, no fuso de quem usa. `data` é meia-noite UTC e `horario` é "HH:mm":
 * a hora vale no fuso local, do mesmo jeito que `horarioAgendavel` interpreta o horário ao agendar.
 */
export function inicioDoAgendamento({ data, horario }) {
  return new Date(`${data.slice(0, 10)}T${horario}:00`);
}

/**
 * Regra do cancelamento pelo doador: só PENDENTE ou CONFIRMADO e só até o horário marcado.
 * CONCLUIDO e CANCELADO são finais; depois do horário, só o hemocentro resolve.
 */
export const podeCancelarAgendamento = (agendamento, agora = new Date()) =>
  agendamentoAtivo(agendamento.status) && inicioDoAgendamento(agendamento) > agora;

const porInicio = (a, b) => inicioDoAgendamento(a) - inicioDoAgendamento(b);

/**
 * Separa o que a tela mostra em duas partes:
 *   proximo    o agendamento em aberto (PENDENTE ou CONFIRMADO), ou null
 *   historico  o resto, do mais recente para o mais antigo (concluídos e cancelados)
 *
 * O banco só deixa um agendamento em aberto por doador (seção 11 da Documentação de Estrutura de
 * Dados). Se mesmo assim houver mais de um, o de horário mais cedo é o "próximo" e os outros vão
 * para o histórico, para nenhum sumir da tela.
 */
export function separarAgendamentos(agendamentos) {
  const ativos = agendamentos.filter(({ status }) => agendamentoAtivo(status)).sort(porInicio);
  const [proximo = null, ...sobras] = ativos;
  const encerrados = agendamentos.filter(({ status }) => !agendamentoAtivo(status));

  return {
    proximo,
    historico: [...sobras, ...encerrados].sort((a, b) => porInicio(b, a)),
  };
}

/** ("2026-10-28T00:00:00.000Z") → "quarta, 28/10". O dia salvo é UTC: ler em UTC não troca o dia. */
export function rotuloDiaExtenso(dataSalva) {
  const data = new Date(dataSalva);
  const semana = data.toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" }).replace("-feira", "");
  const diaMes = data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });

  return `${semana}, ${diaMes}`;
}

/** ("2026-08-02T00:00:00.000Z") → "02/08/2026" */
export const rotuloDataCompleta = (dataSalva) =>
  new Date(dataSalva).toLocaleDateString("pt-BR", { timeZone: "UTC" });

/**
 * ("2026-11", agora) → "neste mês" se for o mês de agora; senão "em outubro de 2026".
 * O impacto é do mês da última doação, que pode já ter passado.
 */
export function rotuloDoMes(mes, agora = new Date()) {
  if (mes === diaDeHoje(agora).slice(0, 7)) return "neste mês";

  const nome = new Date(`${mes}-01T00:00:00.000Z`).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return `em ${nome}`;
}

/** Link da rota no Google Maps, igual ao "Como chegar" dos detalhes da campanha. */
export const linkComoChegar = (endereco) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(endereco)}`;
