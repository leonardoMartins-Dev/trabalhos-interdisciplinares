import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { PERFIL, TIPO_INTERACAO } from "../../../constants/enums";
import {
  buscarCampanhaVisivel,
  listarAgendamentosDaCampanha,
  registrarInteracao,
} from "../../../services/campanhaService";
import {
  podeEditarCampanha,
  ROTULO_PRIORIDADE,
  ROTULO_STATUS_CAMPANHA,
  STATUS_CAMPANHA,
  tituloDaCampanha,
} from "../../../utils/campanhas";
import { formatarDistancia } from "../../../utils/distancia";
import { useAuth } from "../../auth/authContext";
import CarimboTipo from "../components/CarimboTipo";
import EditarCampanhaDialog from "../components/EditarCampanhaDialog";
import ExcluirCampanhaDialog from "../components/ExcluirCampanhaDialog";
import ListaAgendados from "../components/ListaAgendados";
import MapaLocal from "../components/MapaLocal";
import SeloPrioridade from "../components/SeloPrioridade";
import useDistancias from "../useDistancias";
import "./DetalheCampanhaPage.css";


// Avisos que chegam de outra tela (a de criar campanha manda "criada")
const AVISOS_DE_CHEGADA = {
  criada: {
    tipo: "sucesso",
    titulo: "Campanha criada.",
    texto: "Ela já está na lista dos doadores. Compartilhe o link para chegar a mais gente.",
  },
  agendado: { tipo: "sucesso", titulo: "Agendamento enviado.", texto: "" },
};

const formatarPeriodo = (campanha) => {
  const dia = (data) => new Date(data).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
  return `${dia(campanha.dataInicio)} a ${dia(campanha.dataTermino)}`;
};

/**
 * Ver campanhas, tela 2 (details). Henrique, artefato "Ver campanhas".
 * Rota: /campanhas/:id
 *
 * Numeração do wireframe: 1 menu · 2 imagem · 3 tipo sanguíneo · 4 prioridade · 5 título ·
 * 6 descrição do apelo · 7 distância, prazo e prioridade · 8 Agendar doação · 9 Compartilhar ·
 * 10 mapa · 11 Como chegar.
 *
 * Sobre o 2 (imagem): a documentação não tem foto do hemocentro, então no lugar vai o
 * carimbo do tipo sanguíneo sobre uma faixa neutra, igual ao card da lista.
 *
 * Hemocentro dono da campanha (Gabriel Aguiar, "Editar e Deletar Campanhas"): no lugar de
 * "Agendar doação" aparecem "Editar campanha" e "Excluir campanha", e o painel lateral ganha a
 * lista de agendados (tela "Hemocentro · Detalhe" do molde do Igor).
 */
export default function DetalheCampanhaPage() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const ehDoador = usuario.perfil === PERFIL.DOADOR;

  // undefined = carregando · null = não existe (ou o usuário não pode ver) · objeto = campanha
  const [campanha, setCampanha] = useState(undefined);
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [aviso, setAviso] = useState(() => {
    const recebido = AVISOS_DE_CHEGADA[location.state?.aviso] ?? null;
    return recebido && location.state?.texto ? { ...recebido, texto: location.state.texto } : recebido;
  });
  const [editando, setEditando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [agendamentos, setAgendamentos] = useState(null);
  const [falhouAgendamentos, setFalhouAgendamentos] = useState(false);
  const [tentativaAgendamentos, setTentativaAgendamentos] = useState(0);

  useEffect(() => {
    let ativo = true;
    buscarCampanhaVisivel(id, usuario)
      .then((encontrada) => ativo && setCampanha(encontrada))
      .catch(() => ativo && setFalhou(true));
    return () => {
      ativo = false;
    };
  }, [id, usuario, tentativa]);

  const tentarCarregarCampanha = () => {
    setCampanha(undefined);
    setFalhou(false);
    setTentativa((n) => n + 1);
  };

  // Painel do hemocentro (Gabriel Sousa Aguiar): abrir a campanha conta uma visualização por dia.
  // Roda sem esperar e sem mostrar nada; se falhar, a campanha continua abrindo normalmente.
  const campanhaAbertaId = campanha?._id;
  useEffect(() => {
    if (!campanhaAbertaId || !ehDoador) return;
    registrarInteracao(campanhaAbertaId, TIPO_INTERACAO.VISUALIZACAO, usuario).catch(() => {});
  }, [campanhaAbertaId, ehDoador, usuario]);

  const { distancias, situacao } = useDistancias(campanha ? [campanha] : null, ehDoador);

  const titulo = campanha ? tituloDaCampanha(campanha) : "Campanha";
  const encerrada = campanha?.status === STATUS_CAMPANHA.ENCERRADA;
  const endereco = campanha?.hemocentro?.endereco;
  const ehDono = podeEditarCampanha(campanha, usuario);

  // Só o hemocentro dono vê quem agendou
  useEffect(() => {
    if (!ehDono) return;
    let ativo = true;
    listarAgendamentosDaCampanha(id)
      .then((lista) => ativo && setAgendamentos(lista))
      .catch(() => ativo && setFalhouAgendamentos(true));
    return () => {
      ativo = false;
    };
  }, [ehDono, id, tentativaAgendamentos]);

  const tentarCarregarAgendamentos = () => {
    setAgendamentos(null);
    setFalhouAgendamentos(false);
    setTentativaAgendamentos((n) => n + 1);
  };

  const aoSalvar = (atualizada) => {
    setCampanha(atualizada);
    setEditando(false);
    setAviso({ tipo: "sucesso", titulo: "Alterações salvas.", texto: "Os doadores já veem a versão nova." });
  };

  const aoExcluir = () =>
    navigate("/campanhas", { replace: true, state: { aviso: "excluida", titulo } });

  // 9: usa a janela de compartilhar do aparelho; sem ela, copia o link da campanha
  const compartilhar = async () => {
    const dados = {
      title: titulo,
      text: `Campanha de doação de sangue: ${titulo}`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(dados);
        return;
      }
      await navigator.clipboard.writeText(dados.url);
      setAviso({
        tipo: "sucesso",
        titulo: "Link copiado.",
        texto: "Cole em uma conversa ou rede social para divulgar a campanha.",
      });
    } catch (erro) {
      if (erro?.name === "AbortError") return; // a pessoa fechou a janela de compartilhar
      setAviso({
        tipo: "erro",
        titulo: "Não foi possível compartilhar.",
        texto: "Copie o endereço da barra do navegador e envie para quem quiser ajudar.",
      });
    }
  };

  return (
    <div className="detalhe">
      <title>{`${titulo} · VemDoar`}</title>
      <MenuNavegacao />

      <main className="detalhe__conteudo">
        <Link to="/campanhas" className="detalhe__voltar">
          <Icone nome="voltar" tamanho={18} />
          Voltar para campanhas
        </Link>

        {falhou && (
          <Mensagem tipo="erro" titulo="Não foi possível carregar esta campanha.">
            Confira a conexão e tente de novo.
            <Botao variante="link" onClick={tentarCarregarCampanha}>
              Tentar de novo
            </Botao>
          </Mensagem>
        )}

        {!falhou && campanha === undefined && (
          <p className="detalhe__estado" role="status">
            Carregando campanha…
          </p>
        )}

        {campanha === null && (
          <div className="detalhe__vazio">
            <h1 className="detalhe__vazio-titulo">Campanha não encontrada</h1>
            <p>O link pode estar errado, ou a campanha foi removida.</p>
          </div>
        )}

        {campanha && (
          <div className="detalhe__grade">
            <article className="detalhe__cartao">
              <div className="detalhe__faixa">
                <CarimboTipo tipos={campanha.tiposSanguineosAceitos} tamanho="lg" animar />
                <SeloPrioridade prioridade={campanha.prioridade} status={campanha.status} />
              </div>

              <div className="detalhe__corpo">
                <header className="detalhe__cabecalho">
                  <h1 className="detalhe__titulo">{titulo}</h1>
                  <p className="detalhe__hemocentro">
                    {campanha.hemocentro?.nome ?? "Hemocentro não informado"}
                  </p>
                </header>

                <p className="detalhe__descricao">{campanha.descricao}</p>

                <dl className="detalhe__indicadores">
                  {ehDoador && (
                    <div>
                      <dt>Distância</dt>
                      <dd>{formatarDistancia(distancias[campanha._id])}</dd>
                    </div>
                  )}
                  <div>
                    <dt>{campanha.prazo.rotulo}</dt>
                    <dd>{campanha.prazo.valor}</dd>
                  </div>
                  <div>
                    <dt>{campanha.prioridade ? "Prioridade" : "Situação"}</dt>
                    <dd className={campanha.prioridade ? "detalhe__prioridade" : undefined}>
                      {campanha.prioridade
                        ? ROTULO_PRIORIDADE[campanha.prioridade]
                        : ROTULO_STATUS_CAMPANHA[campanha.status]}
                    </dd>
                  </div>
                </dl>

                <p className="detalhe__periodo">Período da campanha: {formatarPeriodo(campanha)}</p>

                {ehDoador && situacao === "sem-posicao" && (
                  <Mensagem tipo="info" titulo="Não foi possível saber onde você está.">
                    Permita a localização no navegador e recarregue a página para ver a distância.
                  </Mensagem>
                )}

                {aviso && (
                  <Mensagem tipo={aviso.tipo} titulo={aviso.titulo}>
                    {aviso.texto}
                  </Mensagem>
                )}

                <div className="detalhe__acoes">
                  {ehDoador && (
                    campanha.status === STATUS_CAMPANHA.ATIVA ? (
                      <Link
                        className="botao botao--primario botao--largura-total"
                        to={`/campanhas/${id}/agendar`}
                      >
                        Agendar doação
                      </Link>
                    ) : (
                      <Botao disabled larguraTotal>
                        {encerrada ? "Campanha encerrada" : "A campanha ainda não começou"}
                      </Botao>
                    )
                  )}
                  {ehDono && (
                    <Botao onClick={() => setEditando(true)} larguraTotal>
                      <Icone nome="editar" tamanho={18} />
                      Editar campanha
                    </Botao>
                  )}
                  <Botao variante="secundario" onClick={compartilhar} larguraTotal>
                    <Icone nome="compartilhar" tamanho={18} />
                    Compartilhar
                  </Botao>
                </div>

                {ehDono && (
                  <button type="button" className="detalhe__excluir" onClick={() => setExcluindo(true)}>
                    <Icone nome="lixeira" tamanho={18} />
                    Excluir campanha
                  </button>
                )}
              </div>
            </article>

            <div className="detalhe__lateral">
              {ehDono && (falhouAgendamentos ? (
                <Mensagem tipo="erro" titulo="Não foi possível carregar os agendamentos.">
                  Confira a conexão e tente de novo.
                  <Botao variante="link" onClick={tentarCarregarAgendamentos}>
                    Tentar de novo
                  </Botao>
                </Mensagem>
              ) : (
                <ListaAgendados agendamentos={agendamentos} />
              ))}
              {ehDono && (
                <Link to={`/campanhas/${campanha._id}/agendados`} className="botao botao--secundario">
                  Gerenciar agendamentos
                </Link>
              )}

              <aside className="detalhe__painel" aria-labelledby="titulo-localizacao">
                <h2 id="titulo-localizacao" className="detalhe__painel-titulo">
                  Localização
                </h2>
                <MapaLocal endereco={endereco} titulo={`Mapa de ${campanha.hemocentro?.nome ?? "hemocentro"}`} />

                {endereco && (
                  <address className="detalhe__endereco">
                    {endereco}
                    {campanha.hemocentro.localColeta && (
                      <span>Local de coleta: {campanha.hemocentro.localColeta}</span>
                    )}
                    {campanha.hemocentro.telefone && (
                      <span>
                        Telefone:{" "}
                        <a href={`tel:+55${campanha.hemocentro.telefone.replace(/\D/g, "")}`}>
                          {campanha.hemocentro.telefone}
                        </a>
                      </span>
                    )}
                  </address>
                )}

                {/* 11: abre a rota no Google Maps, em outra aba */}
                {endereco && (
                  <a
                    className="botao botao--secundario botao--largura-total"
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(endereco)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icone nome="local" tamanho={18} />
                    Como chegar
                    <span className="sr-only"> (abre em uma nova aba)</span>
                  </a>
                )}
              </aside>
            </div>
          </div>
        )}
      </main>

      {ehDono && (
        <>
          <EditarCampanhaDialog
            campanha={editando ? campanha : null}
            usuario={usuario}
            onFechar={() => setEditando(false)}
            onSalvo={aoSalvar}
          />
          <ExcluirCampanhaDialog
            campanha={excluindo ? campanha : null}
            usuario={usuario}
            onFechar={() => setExcluindo(false)}
            onExcluida={aoExcluir}
          />
        </>
      )}
    </div>
  );
}
