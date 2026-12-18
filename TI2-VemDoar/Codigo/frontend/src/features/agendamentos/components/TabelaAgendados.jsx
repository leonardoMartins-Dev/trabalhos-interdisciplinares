import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import "../../notificacoes/components/SeloPresenca.css";
import { STATUS_AGENDAMENTO, rotuloTipoSanguineo } from "../../../constants/enums";
import { ROTULO_STATUS_AGENDAMENTO } from "../../../utils/agendados";

// "(31) 99887-7665" → "31998877665", para o link de ligar do celular
const soDigitos = (telefone) => telefone.replace(/\D/g, "");

/**
 * Tabela dos agendados do dia (wireframe 3 a 6): horário, doador, tipo, telefone, situação e ações.
 * Cada situação mostra só as ações que a tabela de TRANSICOES_STATUS permite:
 *   PENDENTE   → Confirmar e Cancelar
 *   CONFIRMADO → Concluir doação e Cancelar
 *   CONCLUIDO e CANCELADO → nenhuma (situações finais)
 *
 * No celular cada linha vira um cartão (ver o CSS). Os `role` repetem a semântica da tabela, que
 * alguns leitores de tela perdem quando a tabela deixa de ser desenhada como tabela.
 *
 * - agendados: itens de listarAgendadosDaCampanha, já filtrados
 * - ocupado: _id do agendamento que está sendo confirmado (bloqueia os botões) ou null
 * - onConfirmar(agendado) · onConcluir(agendado) · onCancelar(agendado)
 */
export default function TabelaAgendados({ agendados, ocupado, onConfirmar, onConcluir, onCancelar }) {
  if (agendados.length === 0) {
    return (
      <p className="agendados-pagina__vazio">
        Nenhum agendamento com esses filtros neste dia. Troque o dia ou a situação para ver os outros.
      </p>
    );
  }

  return (
    <div className="agendados-pagina__tabela-caixa">
      <table className="agendados-pagina__tabela" role="table">
        <caption className="sr-only">Agendamentos do dia</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">Horário</th>
            <th scope="col" role="columnheader">Doador</th>
            <th scope="col" role="columnheader">Tipo</th>
            <th scope="col" role="columnheader">Telefone</th>
            <th scope="col" role="columnheader">Situação</th>
            <th scope="col" role="columnheader">Ações</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {agendados.map((agendado) => {
            const pendente = agendado.status === STATUS_AGENDAMENTO.PENDENTE;
            const confirmado = agendado.status === STATUS_AGENDAMENTO.CONFIRMADO;
            const nome = agendado.nomeDoador;

            return (
              <tr key={agendado._id} role="row">
                <td className="agendados-pagina__hora" data-rotulo="Horário" role="cell">
                  {agendado.horario}
                </td>
                <td data-rotulo="Doador" role="cell">{nome}</td>
                <td className="agendados-pagina__tipo" data-rotulo="Tipo" role="cell">
                  {rotuloTipoSanguineo(agendado.tipoSanguineo) ?? "—"}
                </td>
                <td data-rotulo="Telefone" role="cell">
                  {agendado.telefone ? (
                    <a className="agendados-pagina__telefone" href={`tel:${soDigitos(agendado.telefone)}`}>
                      {agendado.telefone}
                    </a>
                  ) : (
                    "Não informado"
                  )}
                </td>
                <td data-rotulo="Situação" role="cell">
                  <span
                    className={`agendados-pagina__selo agendados-pagina__selo--${agendado.status.toLowerCase()}`}
                  >
                    {ROTULO_STATUS_AGENDAMENTO[agendado.status] ?? agendado.status}
                  </span>
                  {/* Gabriel Mota (Notificações, Sprint 3): o doador clicou em "Vou comparecer" */}
                  {(pendente || confirmado) && agendado.presencaConfirmadaEm && (
                    <span className="selo-presenca">
                      <Icone nome="check" tamanho={14} />
                      Presença confirmada
                    </span>
                  )}
                </td>
                <td className="agendados-pagina__acoes" data-rotulo="Ações" role="cell">
                  {pendente && (
                    <Botao
                      onClick={() => onConfirmar(agendado)}
                      carregando={ocupado === agendado._id}
                      disabled={Boolean(ocupado)}
                      aria-label={`Confirmar o agendamento de ${nome}`}
                    >
                      Confirmar
                    </Botao>
                  )}
                  {confirmado && (
                    <Botao
                      onClick={() => onConcluir(agendado)}
                      disabled={Boolean(ocupado)}
                      aria-label={`Concluir a doação de ${nome}`}
                    >
                      Concluir doação
                    </Botao>
                  )}
                  {(pendente || confirmado) && (
                    <Botao
                      variante="secundario"
                      onClick={() => onCancelar(agendado)}
                      disabled={Boolean(ocupado)}
                      aria-label={`Cancelar o agendamento de ${nome}`}
                    >
                      Cancelar
                    </Botao>
                  )}
                  {!pendente && !confirmado && (
                    <>
                      <span aria-hidden="true">—</span>
                      <span className="sr-only">Sem ações: a situação é final.</span>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
