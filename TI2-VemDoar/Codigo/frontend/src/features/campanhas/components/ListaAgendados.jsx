import { rotuloTipoSanguineo } from "../../../constants/enums";
import "./ListaAgendados.css";

const formatarHorario = (data, horario) =>
  `${new Date(data).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  })} · ${horario}`;

/**
 * Lista de agendados da campanha, no painel do hemocentro (Gabriel Aguiar).
 * A service junta cada agendamento aos dados públicos do doador.
 *
 * - agendamentos: lista do campanhaService, ou null enquanto carrega
 *   cada item: { _id, nomeDoador, tipoSanguineo, data, horario }
 */
export default function ListaAgendados({ agendamentos }) {
  return (
    <section className="agendados" aria-labelledby="titulo-agendados">
      <header className="agendados__cabecalho">
        <h2 id="titulo-agendados" className="agendados__titulo">
          Lista de agendados
        </h2>
        {agendamentos?.length > 0 && (
          <span className="agendados__total">
            {agendamentos.length} {agendamentos.length === 1 ? "agendado" : "agendados"}
          </span>
        )}
      </header>

      {agendamentos === null && (
        <p className="agendados__vazio" role="status">
          Carregando agendados…
        </p>
      )}

      {agendamentos?.length === 0 && (
        <p className="agendados__vazio">
          Ninguém agendou ainda. Quando um doador marcar horário pelo VemDoar, o nome aparece aqui.
        </p>
      )}

      {agendamentos?.length > 0 && (
        <table className="agendados__tabela">
          <thead>
            <tr>
              <th scope="col">Doador</th>
              <th scope="col">Tipo</th>
              <th scope="col">Horário</th>
            </tr>
          </thead>
          <tbody>
            {agendamentos.map((agendamento) => (
              <tr key={agendamento._id}>
                <td>{agendamento.nomeDoador}</td>
                <td className="agendados__tipo">
                  {rotuloTipoSanguineo(agendamento.tipoSanguineo) ?? "—"}
                </td>
                <td className="agendados__hora">{formatarHorario(agendamento.data, agendamento.horario)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
