import { Link, useNavigate } from "react-router-dom";
import SeloPrioridade from "../../campanhas/components/SeloPrioridade";
import { rotulosDosTipos, tituloDaCampanha } from "../../../utils/campanhas";

const dataCurta = (data) => new Date(data).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

/**
 * Tabela das campanhas do hemocentro com os números de cada uma (wireframe 5): término, campanha,
 * situação, tipos, visualizações, interesses e agendados. O nome da campanha é o link para a tela
 * de agendados (é ele que o teclado e o leitor de tela usam); o clique em qualquer outro ponto da
 * linha leva ao mesmo lugar, para quem usa mouse ou o dedo.
 *
 * No celular cada linha vira um cartão (ver o CSS). Os `role` repetem a semântica da tabela, que
 * alguns leitores de tela perdem quando a tabela deixa de ser desenhada como tabela.
 *
 * - campanhas: de painelService.listarCampanhasComNumeros (ou carregarPainel), com `funil`
 */
export default function TabelaCampanhasPainel({ campanhas }) {
  const navigate = useNavigate();
  if (campanhas.length === 0) return null;

  // Clicou no link? Ele mesmo navega. Em qualquer outro ponto da linha, navega daqui.
  const abrirAgendados = (evento, campanhaId) => {
    if (evento.target.closest("a")) return;
    navigate(`/campanhas/${campanhaId}/agendados`);
  };

  return (
    <div className="painel-hemocentro__tabela-caixa">
      <table className="painel-hemocentro__tabela" role="table">
        <caption className="sr-only">Campanhas do hemocentro, com visualizações, interesses e agendados</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">Término</th>
            <th scope="col" role="columnheader">Campanha</th>
            <th scope="col" role="columnheader">Situação</th>
            <th scope="col" role="columnheader">Tipos</th>
            <th scope="col" role="columnheader" className="painel-hemocentro__numerico">Visualizações</th>
            <th scope="col" role="columnheader" className="painel-hemocentro__numerico">Interesses</th>
            <th scope="col" role="columnheader" className="painel-hemocentro__numerico">Agendados</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {campanhas.map((campanha) => (
            <tr
              key={campanha._id}
              role="row"
              className="painel-hemocentro__linha"
              onClick={(evento) => abrirAgendados(evento, campanha._id)}
            >
              <td data-rotulo="Término" role="cell">{dataCurta(campanha.dataTermino)}</td>
              <td className="painel-hemocentro__campanha" data-rotulo="Campanha" role="cell">
                <Link to={`/campanhas/${campanha._id}/agendados`} className="painel-hemocentro__link-campanha">
                  {tituloDaCampanha(campanha)}
                  <span className="sr-only"> (abrir os agendados)</span>
                </Link>
              </td>
              <td data-rotulo="Situação" role="cell">
                <SeloPrioridade prioridade={campanha.prioridade} status={campanha.status} />
              </td>
              <td data-rotulo="Tipos" role="cell">
                <span className="painel-hemocentro__tipos">
                  {rotulosDosTipos(campanha.tiposSanguineosAceitos).map((rotulo) => (
                    <span className="painel-hemocentro__tipo" key={rotulo}>{rotulo}</span>
                  ))}
                </span>
              </td>
              <td className="painel-hemocentro__numerico" data-rotulo="Visualizações" role="cell">
                {campanha.funil.visualizacoes.toLocaleString("pt-BR")}
              </td>
              <td className="painel-hemocentro__numerico" data-rotulo="Interesses" role="cell">
                {campanha.funil.interesses.toLocaleString("pt-BR")}
              </td>
              <td className="painel-hemocentro__numerico" data-rotulo="Agendados" role="cell">
                {campanha.funil.agendamentos.toLocaleString("pt-BR")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
