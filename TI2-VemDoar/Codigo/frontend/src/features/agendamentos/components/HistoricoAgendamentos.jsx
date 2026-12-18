import { rotuloDataCompleta } from "../../../utils/meusAgendamentos";
import SeloSituacao from "./SeloSituacao";
import "./HistoricoAgendamentos.css";

/**
 * Histórico de "Meus agendamentos" (wireframe 5): agendamentos anteriores, do mais recente para o
 * mais antigo, com data, campanha, hemocentro e situação. A ordem já vem da service.
 *
 * Campanha apagada depois do agendamento aparece como "Campanha removida" (seção 10 da
 * Documentação de Estrutura de Dados). No celular cada linha vira um cartão (ver o CSS); os `role`
 * repetem a semântica da tabela, que alguns leitores de tela perdem quando ela deixa de ser
 * desenhada como tabela.
 *
 * - agendamentos: o `historico` de listarAgendamentosDoDoador
 */
export default function HistoricoAgendamentos({ agendamentos }) {
  return (
    <section className="historico-agendamentos" aria-labelledby="titulo-historico">
      <h2 id="titulo-historico" className="historico-agendamentos__titulo">
        Histórico
      </h2>

      {agendamentos.length === 0 ? (
        <p className="historico-agendamentos__vazio">
          Nada por aqui ainda. Os agendamentos concluídos e cancelados aparecem nesta lista.
        </p>
      ) : (
        <div className="historico-agendamentos__caixa">
          <table className="historico-agendamentos__tabela" role="table">
            <caption className="sr-only">Agendamentos anteriores, do mais recente para o mais antigo</caption>
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">Data</th>
                <th scope="col" role="columnheader">Campanha</th>
                <th scope="col" role="columnheader">Hemocentro</th>
                <th scope="col" role="columnheader">Situação</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {agendamentos.map((agendamento) => (
                <tr key={agendamento._id} role="row">
                  <td className="historico-agendamentos__data" data-rotulo="Data" role="cell">
                    {rotuloDataCompleta(agendamento.data)}
                  </td>
                  <td className="historico-agendamentos__campanha" data-rotulo="Campanha" role="cell">
                    {agendamento.campanha?.nomeCampanha ?? "Campanha removida"}
                  </td>
                  <td data-rotulo="Hemocentro" role="cell">
                    {agendamento.hemocentro?.nome ?? "Hemocentro não informado"}
                  </td>
                  <td data-rotulo="Situação" role="cell">
                    <SeloSituacao status={agendamento.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
