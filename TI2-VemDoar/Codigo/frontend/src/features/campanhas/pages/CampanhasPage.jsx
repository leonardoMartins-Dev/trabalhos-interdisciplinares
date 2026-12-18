import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { PERFIL } from "../../../constants/enums";
import { listarCampanhasVisiveis } from "../../../services/campanhaService";
import {
  contarFiltrosAtivos,
  FILTROS_VAZIOS,
  filtrarCampanhas,
  ordenarCampanhas,
} from "../../../utils/campanhas";
import { useAuth } from "../../auth/authContext";
import CartaoCampanha from "../components/CartaoCampanha";
import FiltroCampanhas from "../components/FiltroCampanhas";
import MapaLocal from "../components/MapaLocal";
import useDistancias from "../useDistancias";
import "./CampanhasPage.css";

/**
 * Ver campanhas, tela 1 (index). Henrique, artefato "Ver campanhas".
 *
 *   Doador:     campanhas ativas de todos os hemocentros, da mais urgente para a menos
 *               urgente e, na mesma urgência, da mais perto para a mais longe.
 *   Hemocentro: só as campanhas dele, com status e histórico, e o botão "Criar campanha".
 *
 * Numeração do wireframe (Planejamento da Sprint 1): 1 menu · 2 Filtrar · 3 card · 4 tipo
 * sanguíneo · 5 prioridade · 6 título · 7 distância e prazo · 8 mapa · 9 Criar campanha.
 */
export default function CampanhasPage() {
  const { usuario } = useAuth();
  const location = useLocation();
  const ehHemocentro = usuario.perfil === PERFIL.HEMOCENTRO;

  const [campanhas, setCampanhas] = useState(null); // null = carregando
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [destacadaId, setDestacadaId] = useState(null);
  const [filtroAberto, setFiltroAberto] = useState(false);
  const [filtros, setFiltros] = useState(FILTROS_VAZIOS);

  // A tela de detalhes manda o nome da campanha que acabou de ser excluída
  const excluida = location.state?.aviso === "excluida" ? location.state.titulo : null;

  useEffect(() => {
    let ativo = true;
    listarCampanhasVisiveis(usuario)
      .then((lista) => ativo && setCampanhas(lista))
      .catch(() => ativo && setFalhou(true));
    return () => {
      ativo = false;
    };
  }, [usuario, tentativa]);

  // Recomeça do zero: volta ao "carregando" e busca de novo
  const tentarDeNovo = () => {
    setCampanhas(null);
    setFalhou(false);
    setTentativa((n) => n + 1);
  };

  const { distancias, situacao } = useDistancias(campanhas, !ehHemocentro);

  const ordenadas = useMemo(() => ordenarCampanhas(campanhas ?? [], distancias), [campanhas, distancias]);
  const filtradas = useMemo(() => filtrarCampanhas(ordenadas, filtros), [ordenadas, filtros]);
  const filtrosAtivos = contarFiltrosAtivos(filtros);

  // O mapa mostra o hemocentro da campanha sob o mouse/foco; sem nenhuma, o da primeira da lista
  const noMapa = filtradas.find((c) => c._id === destacadaId) ?? filtradas[0];

  return (
    <div className="campanhas">
      <title>Campanhas · VemDoar</title>
      <MenuNavegacao />

      <main className="campanhas__conteudo">
        <section className="campanhas__lista" aria-labelledby="titulo-campanhas">
          <header className="campanhas__cabecalho">
            <div>
              <h1 id="titulo-campanhas" className="campanhas__titulo">
                {ehHemocentro ? "Suas campanhas" : "Campanhas ativas"}
              </h1>
              <p className="campanhas__subtitulo">
                {ehHemocentro
                  ? "Campanhas ativas, agendadas e encerradas do seu hemocentro."
                  : "Quanto menos tempo falta, mais no alto a campanha aparece."}
              </p>
            </div>

            {/* 2: o filtro é do artefato "Filtrar Campanhas" (Gabriel Sousa Aguiar) */}
            <Botao
              variante="secundario"
              aria-expanded={filtroAberto}
              aria-controls="filtro-campanhas"
              onClick={() => setFiltroAberto((aberto) => !aberto)}
              disabled={!campanhas?.length && filtrosAtivos === 0}
            >
              <Icone nome="filtro" tamanho={18} />
              Filtrar
              {filtrosAtivos > 0 && (
                <span className="campanhas__contador">
                  {filtrosAtivos}
                  <span className="sr-only"> {filtrosAtivos === 1 ? "filtro ativo" : "filtros ativos"}</span>
                </span>
              )}
            </Botao>
          </header>

          {excluida && (
            <Mensagem tipo="sucesso" titulo="Campanha excluída.">
              “{excluida}” não aparece mais para os doadores.
            </Mensagem>
          )}

          {filtroAberto && (
            <FiltroCampanhas
              id="filtro-campanhas"
              filtros={filtros}
              onChange={setFiltros}
              ehHemocentro={ehHemocentro}
              total={ordenadas.length}
              visiveis={filtradas.length}
            />
          )}

          {situacao === "sem-posicao" && (
            <Mensagem tipo="info" titulo="Não foi possível saber onde você está.">
              Permita a localização no navegador e recarregue a página para ver a distância até cada
              campanha.
            </Mensagem>
          )}

          {falhou && (
            <Mensagem tipo="erro" titulo="Não foi possível carregar as campanhas.">
              Confira a conexão e tente de novo.
              <Botao variante="link" onClick={tentarDeNovo}>
                Tentar de novo
              </Botao>
            </Mensagem>
          )}

          {!falhou && campanhas === null && (
            <p className="campanhas__estado" role="status">
              Carregando campanhas…
            </p>
          )}

          {campanhas?.length === 0 && (
            <div className="campanhas__vazio">
              <h2 className="campanhas__vazio-titulo">
                {ehHemocentro ? "Você ainda não criou campanhas." : "Nenhuma campanha ativa agora."}
              </h2>
              <p>
                {ehHemocentro
                  ? "Crie a primeira para chamar doadores do tipo sanguíneo que está faltando."
                  : "Quando um hemocentro precisar de doadores, a campanha aparece aqui."}
              </p>
            </div>
          )}

          {ordenadas.length > 0 && filtradas.length === 0 && (
            <div className="campanhas__vazio">
              <h2 className="campanhas__vazio-titulo">Nenhuma campanha com esses filtros.</h2>
              <p>
                Desmarque alguma opção ou{" "}
                <Botao variante="link" onClick={() => setFiltros(FILTROS_VAZIOS)}>
                  limpe os filtros
                </Botao>{" "}
                para ver todas as {ordenadas.length} campanhas.
              </p>
            </div>
          )}

          {filtradas.length > 0 && (
            <ul className="campanhas__cartoes">
              {filtradas.map((campanha) => (
                <CartaoCampanha
                  key={campanha._id}
                  campanha={campanha}
                  distancia={distancias[campanha._id]}
                  mostrarDistancia={!ehHemocentro}
                  destacada={noMapa?._id === campanha._id}
                  aoDestacar={() => setDestacadaId(campanha._id)}
                />
              ))}
            </ul>
          )}
        </section>

        <aside className="campanhas__lateral">
          {noMapa && (
            <section className="campanhas__painel" aria-labelledby="titulo-mapa">
              <h2 id="titulo-mapa" className="campanhas__painel-titulo">
                Mapa das campanhas
              </h2>
              <MapaLocal
                endereco={noMapa.hemocentro?.endereco}
                titulo={`Mapa de ${noMapa.hemocentro?.nome ?? "hemocentro"}`}
              />
              <p className="campanhas__legenda">
                <Icone nome="local" tamanho={16} />
                <span>{noMapa.hemocentro?.nome ?? "Hemocentro não informado"}</span>
              </p>
            </section>
          )}

          {/* 9: só o hemocentro cria campanha; a tela é do artefato do Gabriel Mota */}
          {ehHemocentro && (
            <Link to="/campanhas/nova" className="botao botao--primario botao--largura-total">
              <Icone nome="mais" tamanho={20} />
              Criar campanha
            </Link>
          )}
        </aside>
      </main>
    </div>
  );
}
