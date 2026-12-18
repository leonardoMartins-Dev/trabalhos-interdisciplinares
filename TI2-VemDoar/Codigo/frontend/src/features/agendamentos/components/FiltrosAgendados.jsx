import { STATUS_AGENDAMENTO } from "../../../constants/enums";
import { rotuloDiaAgendamento } from "../../../utils/agendamentos";
import "./SeletorAgendamento.css";

// "" = todas as situações
const SITUACOES = [
  { valor: "", rotulo: "Todos" },
  { valor: STATUS_AGENDAMENTO.PENDENTE, rotulo: "Pendentes" },
  { valor: STATUS_AGENDAMENTO.CONFIRMADO, rotulo: "Confirmados" },
  { valor: STATUS_AGENDAMENTO.CONCLUIDO, rotulo: "Concluídos" },
  { valor: STATUS_AGENDAMENTO.CANCELADO, rotulo: "Cancelados" },
];

/**
 * Filtros dos agendados (wireframe 1): o dia, entre os que têm agendamento, e a situação.
 * Os dias usam o mesmo visual do SeletorDia da tela de agendar (SeletorAgendamento.css).
 * Os dois grupos são botões de rádio de verdade: o teclado e o leitor de tela funcionam sem código extra.
 *
 * - dias: lista de "AAAA-MM-DD" (diasDosAgendados)
 * - dia: o dia escolhido · onDia(dia)
 * - situacao: "" (todas) ou um STATUS_AGENDAMENTO · onSituacao(situacao)
 */
export default function FiltrosAgendados({ dias, dia, onDia, situacao, onSituacao }) {
  return (
    <div className="filtros-agendados">
      <fieldset className="seletor-agendamento filtros-agendados__grupo">
        <legend className="sr-only">Dia</legend>
        <div className="seletor-agendamento__opcoes">
          {dias.map((valor) => {
            const rotulo = rotuloDiaAgendamento(valor);
            return (
              <label className="seletor-agendamento__opcao" key={valor}>
                <input
                  type="radio"
                  name="dia-agendados"
                  value={valor}
                  checked={dia === valor}
                  onChange={() => onDia(valor)}
                />
                <span className="seletor-agendamento__face">
                  <span>{rotulo.semana}</span>
                  <strong>{rotulo.data}</strong>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="filtros-agendados__grupo">
        <legend className="sr-only">Situação</legend>
        <div className="filtros-agendados__segmentos">
          {SITUACOES.map(({ valor, rotulo }) => (
            <label className="filtros-agendados__segmento" key={rotulo}>
              <input
                type="radio"
                name="situacao-agendados"
                value={valor}
                checked={situacao === valor}
                onChange={() => onSituacao(valor)}
              />
              <span className="filtros-agendados__face">{rotulo}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
