import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import { rotuloTipoSanguineo } from "../../../constants/enums";
import { formatarDistancia } from "../../../utils/distancia";
import { tituloDaCampanha } from "../../../utils/campanhas";
import SeloPrioridade from "../../campanhas/components/SeloPrioridade";
import "./DestaqueCampanha.css";

export default function DestaqueCampanha({
  campanha,
  distancia,
  interesseRegistrado,
  interesseCarregando = false,
  erroInteresse,
  onTenhoInteresse,
}) {
  if (!campanha) {
    return (
      <section className="inicio-destaque" aria-labelledby="titulo-destaque">
        <h2 id="titulo-destaque" className="inicio-secao__titulo">
          Campanha em destaque
        </h2>
        <div className="inicio-destaque__vazio">
          <h3>Nenhuma campanha compatível agora.</h3>
          <p>Veja todas as campanhas ativas ou confira seu tipo sanguíneo no perfil.</p>
          <Link className="botao botao--primario" to="/campanhas">
            Ver campanhas
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="inicio-destaque" aria-labelledby="titulo-destaque">
      <h2 id="titulo-destaque" className="inicio-secao__titulo">
        Campanha em destaque
      </h2>
      <article className="inicio-destaque__cartao">
        <div className="inicio-destaque__imagem" aria-hidden="true">
          <span className="inicio-destaque__gota">
            <Icone nome="local" tamanho={20} />
          </span>
          <SeloPrioridade prioridade={campanha.prioridade} status={campanha.status} />
        </div>

        <div className="inicio-destaque__conteudo">
          <p className="inicio-destaque__hemocentro">{campanha.hemocentro?.nome ?? "Hemocentro"}</p>
          <h3 className="inicio-destaque__nome">
            <Link to={`/campanhas/${campanha._id}`}>{tituloDaCampanha(campanha)}</Link>
          </h3>
          <p className="inicio-destaque__descricao">{campanha.descricao}</p>

          <dl className="inicio-destaque__dados">
            <div>
              <dt>Distância</dt>
              <dd>{formatarDistancia(distancia)}</dd>
            </div>
            <div>
              <dt>{campanha.prazo.rotulo}</dt>
              <dd>{campanha.prazo.valor}</dd>
            </div>
            <div>
              <dt>Tipo procurado</dt>
              <dd>{campanha.tiposSanguineosAceitos?.map(rotuloTipoSanguineo).filter(Boolean).join(", ")}</dd>
            </div>
          </dl>

          {erroInteresse && <p className="inicio-destaque__erro" role="alert">{erroInteresse}</p>}

          <div className="inicio-destaque__acoes">
            <Link className="botao botao--primario" to={`/campanhas/${campanha._id}/agendar`}>
              Agendar doação
            </Link>
            <Botao
              variante="secundario"
              onClick={onTenhoInteresse}
              carregando={interesseCarregando}
              disabled={interesseRegistrado}
            >
              {interesseRegistrado ? (
                <>
                  <Icone nome="check" tamanho={18} />
                  Interesse registrado
                </>
              ) : (
                "Tenho interesse"
              )}
            </Botao>
          </div>
        </div>
      </article>
    </section>
  );
}
