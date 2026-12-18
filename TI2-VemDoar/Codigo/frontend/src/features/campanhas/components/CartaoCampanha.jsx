import { Link } from "react-router-dom";
import { STATUS_CAMPANHA, tituloDaCampanha } from "../../../utils/campanhas";
import { formatarDistancia } from "../../../utils/distancia";
import CarimboTipo from "./CarimboTipo";
import SeloPrioridade from "./SeloPrioridade";
import "./CartaoCampanha.css";

/**
 * Card de uma campanha na lista. O card todo é clicável: o único link é o título (um link só
 * para o leitor de tela e o teclado), e o CSS estica a área de clique para o card inteiro.
 *
 * - campanha: já descrita pelo campanhaService (status, prioridade, prazo, hemocentro)
 * - distancia: km até o hemocentro, ou null/undefined se ainda não dá para calcular
 * - mostrarDistancia: só o doador vê (a distância parte da localização dele)
 * - aoDestacar: avisa a página qual campanha está sob o mouse/foco (o mapa acompanha)
 *
 * Campanha sem _id (a prévia da tela "Criar campanha") mostra o título sem link.
 */
export default function CartaoCampanha({
  campanha,
  distancia,
  mostrarDistancia = false,
  destacada = false,
  aoDestacar,
}) {
  const encerrada = campanha.status === STATUS_CAMPANHA.ENCERRADA;

  return (
    <li
      className={`cartao-campanha ${destacada ? "cartao-campanha--destacada" : ""} ${encerrada ? "cartao-campanha--encerrada" : ""}`.trim()}
      onMouseEnter={aoDestacar}
      onFocus={aoDestacar}
    >
      <div className="cartao-campanha__topo">
        <CarimboTipo tipos={campanha.tiposSanguineosAceitos} />
        <SeloPrioridade prioridade={campanha.prioridade} status={campanha.status} />
      </div>

      <div className="cartao-campanha__corpo">
        <h2 className="cartao-campanha__titulo">
          {campanha._id ? (
            <Link className="cartao-campanha__link" to={`/campanhas/${campanha._id}`}>
              {tituloDaCampanha(campanha)}
            </Link>
          ) : (
            tituloDaCampanha(campanha)
          )}
        </h2>
        <p className="cartao-campanha__local">
          {campanha.hemocentro?.nome ?? "Hemocentro não informado"}
        </p>

        <dl className="cartao-campanha__dados">
          {mostrarDistancia && (
            <div>
              <dt>Distância</dt>
              <dd>{formatarDistancia(distancia)}</dd>
            </div>
          )}
          <div>
            <dt>{campanha.prazo.rotulo}</dt>
            <dd>{campanha.prazo.valor}</dd>
          </div>
        </dl>
      </div>
    </li>
  );
}
