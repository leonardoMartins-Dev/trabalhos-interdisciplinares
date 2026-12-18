import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { STATUS_AGENDAMENTO, TIPO_INTERACAO } from "../../../constants/enums";
import { interesseRegistradoHoje, registrarInteracao } from "../../../services/campanhaService";
import { ordenarCampanhas } from "../../../utils/campanhas";
import { escolherDestaque } from "../../../utils/inicio";
import { diaDeHoje } from "../../../utils/horarios";
import { podeDoarEm, proximaDataElegivel } from "../../../utils/proximaDoacao";
import { useAuth } from "../../auth/authContext";
import CartaoCampanha from "../../campanhas/components/CartaoCampanha";
import DestaqueCampanha from "../components/DestaqueCampanha";
import HemocentroProximo from "../components/HemocentroProximo";
import ProximaDoacao from "../components/ProximaDoacao";
import ResumoConquistas from "../components/ResumoConquistas";
import useDadosInicio from "../useDadosInicio";
import "./InicioDoadorPage.css";

export default function InicioDoadorPage() {
  const { usuario } = useAuth();
  const {
    doador,
    campanhas,
    agendamentos,
    hemocentros,
    distancias,
    posicao,
    carregando,
    falhou,
    falhaLocalizacao,
    falhaGeocodificacao,
    tentarDeNovo,
  } = useDadosInicio(usuario);
  const [interesseCarregando, setInteresseCarregando] = useState(false);
  const [estadosInteresse, setEstadosInteresse] = useState({});
  const [agora] = useState(() => new Date());

  const destaque = useMemo(
    () => escolherDestaque(campanhas, doador, distancias),
    [campanhas, doador, distancias]
  );
  const outrasCampanhas = useMemo(() => {
    const tipo = doador?.tipoSanguineo;
    if (!tipo || tipo === "DESCONHECIDO") return [];
    return ordenarCampanhas(
      (campanhas ?? []).filter(
        (campanha) =>
          campanha._id !== destaque?._id &&
          campanha.tiposSanguineosAceitos?.includes(tipo)
      ),
      distancias
    );
  }, [campanhas, doador, destaque, distancias]);
  const hemocentroMaisProximo = hemocentros[0] ?? null;
  const campanhaIdDestaque = destaque?._id;

  useEffect(() => {
    if (!campanhaIdDestaque || !usuario) return undefined;

    let ativo = true;
    interesseRegistradoHoje(campanhaIdDestaque, usuario)
      .then((registrado) => {
        if (ativo) {
          setEstadosInteresse((anteriores) => ({
            ...anteriores,
            [campanhaIdDestaque]: { registrado, erro: "" },
          }));
        }
      })
      .catch(() => {
        if (ativo) {
          setEstadosInteresse((anteriores) => ({
            ...anteriores,
            [campanhaIdDestaque]: {
              registrado: false,
              erro: "Não foi possível consultar seu interesse. Tente novamente.",
            },
          }));
        }
      });

    return () => {
      ativo = false;
    };
  }, [campanhaIdDestaque, usuario]);

  const estadoInteresse = campanhaIdDestaque ? estadosInteresse[campanhaIdDestaque] : null;

  const demonstrarInteresse = async () => {
    if (!campanhaIdDestaque || interesseCarregando) return;
    setInteresseCarregando(true);

    try {
      const resultado = await registrarInteracao(destaque._id, TIPO_INTERACAO.INTERESSE, usuario);
      setEstadosInteresse((anteriores) => ({
        ...anteriores,
        [campanhaIdDestaque]: resultado.ok
          ? { registrado: true, erro: "" }
          : {
              registrado: false,
              erro: resultado.erros?.geral ?? "Não foi possível registrar seu interesse.",
            },
      }));
    } catch {
      setEstadosInteresse((anteriores) => ({
        ...anteriores,
        [campanhaIdDestaque]: {
          registrado: false,
          erro: "Não foi possível registrar seu interesse. Confira a conexão e tente novamente.",
        },
      }));
    } finally {
      setInteresseCarregando(false);
    }
  };

  const todasDoacoes = agendamentos
    ? [...agendamentos.historico, ...(agendamentos.proximo ? [agendamentos.proximo] : [])]
    : [];
  // Mesma regra de Meus agendamentos (utils/proximaDoacao.js, artefato 4): sem doação concluída
  // ou com a data já alcançada, pode doar hoje.
  const datasDasDoacoes = todasDoacoes
    .filter(({ status }) => status === STATUS_AGENDAMENTO.CONCLUIDO)
    .map(({ data }) => data);
  const aPartirDe = doador ? proximaDataElegivel(datasDasDoacoes, doador.sexo) : null;
  const dataElegivel = doador ? (podeDoarEm(aPartirDe, agora) ? diaDeHoje(agora) : aPartirDe) : null;

  return (
    <div className="inicio-doador">
      <title>Início · VemDoar</title>
      <MenuNavegacao />

      <main className="inicio-doador__conteudo">
        <header className="inicio-doador__cabecalho">
          <div>
            <h1>Olá, {usuario.nome.split(" ")[0]}.</h1>
            <p>Encontre uma campanha que precisa de você e acompanhe sua próxima doação.</p>
          </div>
          <Link className="inicio-doador__quiz" to="/pre-triagem">
            <Icone nome="mais" tamanho={18} />
            Fazer pré-triagem
          </Link>
        </header>

        {falhaLocalizacao && (
          <Mensagem tipo="info" titulo="Não foi possível acessar sua localização.">
            As distâncias serão exibidas como “—”. Você pode permitir o acesso no navegador e tentar de novo.
          </Mensagem>
        )}
        {posicao === null && !falhaLocalizacao && (
          <Mensagem tipo="info" titulo="A lista está em ordem alfabética.">
            Permita a localização no navegador para ver os hemocentros mais próximos.
          </Mensagem>
        )}
        {falhaGeocodificacao && (
          <Mensagem tipo="info" titulo="Não foi possível calcular algumas distâncias.">
            Confira sua conexão; os endereços continuam disponíveis na lista.
          </Mensagem>
        )}

        {falhou && (
          <Mensagem tipo="erro" titulo="Não foi possível carregar o início.">
            Confira a conexão e tente de novo.{" "}
            <Botao variante="link" onClick={tentarDeNovo}>Tentar de novo</Botao>
          </Mensagem>
        )}
        {carregando && (
          <p className="inicio-doador__estado" role="status">Carregando seu início…</p>
        )}

        {doador && (
          <div className="inicio-doador__grade">
            <div className="inicio-doador__principal">
              <DestaqueCampanha
                campanha={destaque}
                distancia={destaque ? distancias[destaque._id] : null}
                interesseRegistrado={estadoInteresse?.registrado ?? false}
                interesseCarregando={interesseCarregando || !estadoInteresse}
                erroInteresse={estadoInteresse?.erro}
                onTenhoInteresse={demonstrarInteresse}
              />

              {outrasCampanhas.length > 0 && (
                <section className="inicio-outras" aria-labelledby="titulo-outras-campanhas">
                  <header className="inicio-outras__cabecalho">
                    <h2 id="titulo-outras-campanhas" className="inicio-secao__titulo">
                      Outras campanhas para seu tipo
                    </h2>
                    <Link to="/campanhas">Ver todas</Link>
                  </header>
                  <ul className="inicio-outras__lista">
                    {outrasCampanhas.map((campanha) => (
                      <CartaoCampanha
                        key={campanha._id}
                        campanha={campanha}
                        distancia={distancias[campanha._id]}
                        mostrarDistancia
                      />
                    ))}
                  </ul>
                </section>
              )}
              {outrasCampanhas.length === 0 && (
                <p className="inicio-doador__sem-outras">
                  <Link to="/campanhas">Ver todas as campanhas ativas</Link>
                </p>
              )}
            </div>

            <aside className="inicio-doador__lateral">
              <ProximaDoacao
                aPartirDe={dataElegivel}
                rank={doador.rank}
                qtdDoacoes={doador.qtdDoacoes}
                agora={agora}
              />
              <ResumoConquistas />
              <HemocentroProximo hemocentro={hemocentroMaisProximo} />
              <Link className="inicio-doador__pre-triagem" to="/pre-triagem">
                <span className="inicio-doador__pre-triagem-icone"><Icone nome="check" tamanho={18} /></span>
                <span>
                  <strong>Faça sua pré-triagem</strong>
                  <small>Responda algumas perguntas antes de agendar.</small>
                </span>
              </Link>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
