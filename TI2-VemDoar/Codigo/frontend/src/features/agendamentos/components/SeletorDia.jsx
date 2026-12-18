import { rotuloDiaAgendamento } from "../../../utils/agendamentos";
import "./SeletorAgendamento.css";

/** Seletor de dias. Props: dias, selecionado e onChange. */
export default function SeletorDia({ dias, selecionado, onChange }) {
  return (
    <fieldset className="seletor-agendamento">
      <legend className="seletor-agendamento__legenda">1. Escolha o dia</legend>
      <div className="seletor-agendamento__opcoes seletor-agendamento__opcoes--dias">
        {dias.map(({ dia, lotado }) => {
          const rotulo = rotuloDiaAgendamento(dia);
          return (
            <label
              className={`seletor-agendamento__opcao ${
                lotado ? "seletor-agendamento__opcao--indisponivel" : ""
              }`}
              key={dia}
            >
              <input
                type="radio"
                name="dia-agendamento"
                value={dia}
                checked={selecionado === dia}
                disabled={lotado}
                onChange={() => onChange(dia)}
              />
              <span className="seletor-agendamento__face">
                <span>{rotulo.semana}</span>
                <strong>{rotulo.data}</strong>
                {lotado && <small>lotado</small>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
