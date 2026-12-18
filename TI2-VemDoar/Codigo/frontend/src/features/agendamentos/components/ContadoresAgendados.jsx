import { STATUS_AGENDAMENTO } from "../../../constants/enums";

const CONTADORES = [
  { status: STATUS_AGENDAMENTO.PENDENTE, rotulo: "Pendentes" },
  { status: STATUS_AGENDAMENTO.CONFIRMADO, rotulo: "Confirmados" },
  { status: STATUS_AGENDAMENTO.CONCLUIDO, rotulo: "Concluídos" },
  { status: STATUS_AGENDAMENTO.CANCELADO, rotulo: "Cancelados" },
];

/**
 * Contadores por situação (wireframe 2). Contam a campanha inteira, não só o dia escolhido, e
 * mudam a cada ação porque a página busca a lista de novo.
 *
 * - contagem: { PENDENTE, CONFIRMADO, CONCLUIDO, CANCELADO }, de contarPorStatus
 */
export default function ContadoresAgendados({ contagem }) {
  return (
    <dl className="agendados-pagina__contadores">
      {CONTADORES.map(({ status, rotulo }) => (
        <div className="agendados-pagina__contador" key={status}>
          <dt>{rotulo}</dt>
          <dd>{contagem[status]}</dd>
        </div>
      ))}
    </dl>
  );
}
