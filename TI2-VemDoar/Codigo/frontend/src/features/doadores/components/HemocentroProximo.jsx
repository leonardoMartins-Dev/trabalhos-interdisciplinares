import { Link } from "react-router-dom";
import { formatarDistancia } from "../../../utils/distancia";
import { linkComoChegar } from "../../../utils/meusAgendamentos";
import MapaLocal from "../../campanhas/components/MapaLocal";
import "./HemocentroProximo.css";

export default function HemocentroProximo({ hemocentro, quantidadeCampanhas = 0, compacto = false }) {
  if (!hemocentro) {
    return (
      <section className="hemocentro-proximo" aria-labelledby="titulo-hemocentro-proximo">
        <h2 id="titulo-hemocentro-proximo" className="inicio-secao__titulo">
          Hemocentro mais próximo
        </h2>
        <p>Nenhum hemocentro cadastrado por enquanto.</p>
      </section>
    );
  }

  return (
    <article className={`hemocentro-proximo ${compacto ? "hemocentro-proximo--compacto" : ""}`}>
      {!compacto && (
        <>
          <h2 className="inicio-secao__titulo">Hemocentro mais próximo</h2>
          {hemocentro.endereco && <MapaLocal endereco={hemocentro.endereco} titulo={`Mapa: ${hemocentro.nome}`} />}
        </>
      )}
      <div className="hemocentro-proximo__conteudo">
        <h3>{hemocentro.nome}</h3>
        <dl>
          <div>
            <dt>Distância</dt>
            <dd>{formatarDistancia(hemocentro.distanciaKm)}</dd>
          </div>
          {compacto && (
            <div>
              <dt>Campanhas ativas</dt>
              <dd>{quantidadeCampanhas}</dd>
            </div>
          )}
        </dl>
        {hemocentro.endereco && <p>{hemocentro.endereco}</p>}
        {hemocentro.telefone && <p>Telefone: {hemocentro.telefone}</p>}
        <div className="hemocentro-proximo__acoes">
          {hemocentro.endereco && (
            <a href={linkComoChegar(hemocentro.endereco)} target="_blank" rel="noreferrer">
              Como chegar
            </a>
          )}
          {!compacto && <Link to="/hemocentros">Ver todos os hemocentros</Link>}
        </div>
      </div>
    </article>
  );
}
