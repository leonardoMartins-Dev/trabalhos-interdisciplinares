import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { ROTULO_RANK } from "../../../constants/enums";
import { obterImpactoDoDoador } from "../../../services/impactoService";
import { obterProximaConquista, progressoDoNivel } from "../../../utils/conquistas";
import { useAuth } from "../../auth/authContext";
import ConquistaItem, { SeloConquista } from "../components/ConquistaItem";
import "./ConquistasPage.css";

// Conquistas e nível são calculados das doações concluídas; nada é salvo nesta tela.
export default function ConquistasPage() {
  const { usuario } = useAuth();
  const [resumo, setResumo] = useState(null);
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    obterImpactoDoDoador(usuario._id, usuario)
      .then((dados) => {
        if (!ativo) return;
        if (!dados) return setFalhou(true);
        setResumo(dados);
      })
      .catch(() => ativo && setFalhou(true));

    return () => { ativo = false; };
  }, [usuario, tentativa]);

  const tentarDeNovo = () => {
    setFalhou(false);
    setResumo(null);
    setTentativa((numero) => numero + 1);
  };

  const nivel = resumo ? progressoDoNivel(resumo.totalDoacoes) : null;
  const proxima = resumo ? obterProximaConquista(resumo.conquistas) : null;
  const alcancadas = resumo?.conquistas.filter(({ conquistada }) => conquistada).length ?? 0;
  const progresso = nivel?.proximo
    ? `Falta${nivel.falta === 1 ? "" : "m"} ${nivel.falta} ${nivel.falta === 1 ? "doação" : "doações"} para ${ROTULO_RANK[nivel.proximo.rank]}`
    : "Nível mais alto alcançado";

  return (
    <div className="conquistas">
      <title>Conquistas · VemDoar</title>
      <MenuNavegacao />
      <main className="conquistas__conteudo">
        <header>
          <h1 className="conquistas__titulo">Suas conquistas</h1>
          <p className="conquistas__subtitulo">Cada doação conta. Veja o seu caminho como doador.</p>
        </header>

        {falhou && (
          <div className="conquistas__falha">
            <Mensagem tipo="erro" titulo="Não foi possível carregar as suas conquistas.">
              Confira a conexão e tente de novo.
            </Mensagem>
            <Botao variante="secundario" onClick={tentarDeNovo}>Tentar de novo</Botao>
          </div>
        )}
        {!falhou && !resumo && (
          <p className="conquistas__estado" role="status">Carregando as suas conquistas…</p>
        )}

        {resumo && (
          <>
            <section className="conquistas__nivel" aria-labelledby="titulo-nivel">
              <div className="conquistas__nivel-topo">
                <span className="conquistas__nivel-selo"><Icone nome="medalha" tamanho={40} /></span>
                <div>
                  <h2 id="titulo-nivel">Nível {ROTULO_RANK[nivel.rank]}</h2>
                  <p>{resumo.totalDoacoes} {resumo.totalDoacoes === 1 ? "doação concluída" : "doações concluídas"}</p>
                </div>
              </div>
              <div>
                <p className="conquistas__nivel-progresso">{progresso}</p>
                <div
                  className="conquistas__barra conquistas__barra--nivel"
                  role="progressbar"
                  aria-label="Caminho até o próximo nível"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={nivel.percentual}
                  aria-valuetext={progresso}
                >
                  <span style={{ width: `${nivel.percentual}%` }} />
                </div>
              </div>
              <p className="conquistas__impacto">Você já pode ajudar até {resumo.totalDoacoes * 4} pessoas.</p>
              {resumo.totalDoacoes === 0 && <p>Sua primeira doação pode ser o começo de muitas conquistas.</p>}
            </section>

            <section className="conquistas__proxima" aria-labelledby="titulo-proxima-conquista">
              <h2 id="titulo-proxima-conquista">{proxima ? "Próxima conquista" : "Todos os selos conquistados!"}</h2>
              {proxima ? (
                <>
                  <div className="conquistas__proxima-topo">
                    <div>
                      <h3>{proxima.titulo}</h3>
                      <p>{proxima.descricao}</p>
                    </div>
                    <SeloConquista conquista={proxima} />
                  </div>
                  {proxima.meta !== null && (
                    <div>
                      <p className="conquistas__proxima-contagem">{Math.min(resumo.totalDoacoes, proxima.meta)} de {proxima.meta} {proxima.meta === 1 ? "doação" : "doações"}</p>
                      <div
                        className="conquistas__barra"
                        role="progressbar"
                        aria-label={`Progresso para ${proxima.titulo}`}
                        aria-valuemin={0}
                        aria-valuemax={proxima.meta}
                        aria-valuenow={Math.min(resumo.totalDoacoes, proxima.meta)}
                        aria-valuetext={`${resumo.totalDoacoes} de ${proxima.meta} ${proxima.meta === 1 ? "doação" : "doações"}`}
                      >
                        <span style={{ width: `${Math.min(100, (resumo.totalDoacoes / proxima.meta) * 100)}%` }} />
                      </div>
                      <p className="conquistas__proxima-falta">Falta{proxima.falta === 1 ? "" : "m"} {proxima.falta} {proxima.falta === 1 ? "doação" : "doações"} para este selo.</p>
                    </div>
                  )}
                </>
              ) : <p>Seu cuidado já virou história. A próxima doação pode fazer a diferença de novo.</p>}
            </section>

            <section className="conquistas__colecao" aria-labelledby="titulo-seus-selos">
              <header className="conquistas__colecao-topo">
                <h2 id="titulo-seus-selos">Seus selos</h2>
                <p>{alcancadas} de {resumo.conquistas.length} conquistas</p>
              </header>
              <ul className="conquistas__lista" aria-label="Conquistas">
                {resumo.conquistas.map((conquista) => <ConquistaItem key={conquista.id} conquista={conquista} />)}
              </ul>
            </section>

            <section className="conquistas__convite" aria-labelledby="titulo-proxima-doacao">
              <h2 id="titulo-proxima-doacao">Sua próxima doação faz a diferença</h2>
              {resumo.proximaDoacao.podeDoar ? (
                <>
                  <p>Você já pode doar de novo. Encontre uma campanha e continue sua jornada.</p>
                  <Link className="botao botao--primario" to="/campanhas">Ver campanhas</Link>
                </>
              ) : (
                <p>Você poderá doar de novo em {resumo.proximaDoacao.dias} {resumo.proximaDoacao.dias === 1 ? "dia" : "dias"}.</p>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
