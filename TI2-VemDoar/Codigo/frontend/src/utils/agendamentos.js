import { STATUS_AGENDAMENTO } from "../constants/enums";

const ATIVOS = [STATUS_AGENDAMENTO.PENDENTE, STATUS_AGENDAMENTO.CONFIRMADO];

/** Status que ainda reserva horário e impede outro agendamento. */
export const agendamentoAtivo = (status) => ATIVOS.includes(status);

/** Início futuro, dentro do período da campanha, interpretado no fuso local. */
export function horarioAgendavel(horario, campanha, agora = new Date()) {
  const inicio = new Date(`${horario.data.slice(0, 10)}T${horario.horaInicio}:00`);
  const termino = new Date(campanha.dataTermino);

  return inicio > agora && inicio < termino;
}

/** Dia em UTC para a lista compacta de opções. */
export function rotuloDiaAgendamento(dia) {
  const data = new Date(`${dia}T00:00:00.000Z`);

  return {
    semana: data
      .toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" })
      .replace(".", "")
      .replace(/^./, (letra) => letra.toUpperCase()),
    data: data.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      timeZone: "UTC",
    }),
  };
}
