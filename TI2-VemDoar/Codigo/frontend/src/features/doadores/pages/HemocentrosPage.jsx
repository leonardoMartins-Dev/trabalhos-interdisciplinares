import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { useAuth } from "../../auth/authContext";
import HemocentroProximo from "../components/HemocentroProximo";
import useDadosInicio from "../useDadosInicio";
import "./HemocentrosPage.css";

export default function HemocentrosPage() {
  const { usuario } = useAuth();
  const {
    campanhas,
    hemocentros,
    posicao,
    carregando,
    falhou,
    falhaLocalizacao,
    falhaGeocodificacao,
    tentarDeNovo,
  } = useDadosInicio(usuario);
  const campanhasPorHemocentro = new Map();

  for (const campanha of campanhas ?? []) {
    campanhasPorHemocentro.set(
      campanha.hemocentroId,
      (campanhasPorHemocentro.get(campanha.hemocentroId) ?? 0) + 1
    );
  }

  const semLocalizacao = posicao === null || falhaLocalizacao;

  return (
    <div className="hemocentros">
      <title>Hemocentros perto de você · VemDoar</title>
      <MenuNavegacao />

      <main className="hemocentros__conteudo">
        <header className="hemocentros__cabecalho">
          <div>
            <h1>Hemocentros perto de você</h1>
            <p>Veja os endereços, telefones e campanhas ativas em cada unidade.</p>
          </div>
          <Link to="/inicio">Voltar ao início</Link>
        </header>

        {semLocalizacao && (
          <Mensagem tipo="info" titulo="A lista está em ordem alfabética.">
            Permita a localização no navegador para ordenar os hemocentros pela distância.
          </Mensagem>
        )}
        {posicao === undefined && !falhou && (
          <p className="hemocentros__estado" role="status">Buscando sua localização…</p>
        )}
        {falhaGeocodificacao && (
          <Mensagem tipo="info" titulo="Não foi possível calcular algumas distâncias.">
            Confira sua conexão; os endereços continuam disponíveis.
          </Mensagem>
        )}
        {falhou && (
          <Mensagem tipo="erro" titulo="Não foi possível carregar os hemocentros.">
            Confira a conexão e tente de novo.{" "}
            <Botao variante="link" onClick={tentarDeNovo}>Tentar de novo</Botao>
          </Mensagem>
        )}
        {carregando && (
          <p className="hemocentros__estado" role="status">Carregando hemocentros…</p>
        )}

        {!carregando && !falhou && hemocentros.length === 0 && (
          <p className="hemocentros__vazio">Nenhum hemocentro cadastrado por enquanto.</p>
        )}
        {!falhou && hemocentros.length > 0 && (
          <ul className="hemocentros__lista">
            {hemocentros.map((hemocentro) => (
              <li key={hemocentro._id}>
                <HemocentroProximo
                  hemocentro={hemocentro}
                  quantidadeCampanhas={campanhasPorHemocentro.get(hemocentro._id) ?? 0}
                  compacto
                />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
