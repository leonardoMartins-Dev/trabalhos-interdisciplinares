import { rotuloHorario } from "../../../utils/horarios";
import "./SeletorAgendamento.css";

/** Seletor de horários. Props: horarios, selecionado, diaRotulo e onChange. */
export default function SeletorHorario({ horarios, selecionado, diaRotulo, onChange }) {
  return (
    <fieldset className="seletor-agendamento">
      <legend className="seletor-agendamento__legenda">
        2. Escolha o horário · {diaRotulo}
      </legend>
      <div className="seletor-agendamento__opcoes">
        {horarios.map((horario) => (
          <label
            className={`seletor-agendamento__opcao ${
              horario.livre ? "" : "seletor-agendamento__opcao--indisponivel"
            }`}
            key={horario._id}
          >
            <input
              type="radio"
              name="horario-agendamento"
              value={horario._id}
              checked={selecionado === horario._id}
              disabled={!horario.livre}
              aria-label={`${rotuloHorario(horario)}${horario.livre ? "" : ", reservado"}`}
              onChange={() => onChange(horario._id)}
            />
            <span className="seletor-agendamento__face">{horario.horaInicio}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
