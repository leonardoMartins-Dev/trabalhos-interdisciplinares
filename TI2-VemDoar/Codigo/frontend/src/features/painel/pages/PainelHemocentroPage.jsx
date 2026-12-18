import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { carregarPainel } from "../../../services/painelService";
import { INTERVALO_ATUALIZACAO_MS } from "../../../utils/painel";
import { useAuth } from "../../auth/authContext";
import FunilCampanha from "../components/FunilCampanha";
import ResumoPainel from "../components/ResumoPainel";
import TabelaCampanhasPainel from "../components/TabelaCampanhasPainel";
import "./PainelHemocentroPage.css";

/**
 * Painel do hemocentro (Gabriel Sousa Aguiar, artefato 3 da Sprint 3). Só hemocentro.
 * Rota: /inicio, no lugar da página provisória (o doador vê o Início do artefato 6).
 *
 * Wireframe: 1 resumo · 2 escolha da campanha do funil · 3 funil · 4 atualização automática ·
 * 5 tabela das campanhas · 6 Criar campanha.
 *
 * ATUALIZAÇÃO (RNF-05): busca tudo de novo a cada 30 segundos, sem recarregar a página.
 *   - Com a aba escondida não busca (ninguém está olhando); ao voltar para a aba, busca na hora.
 *   - Uma busca não começa enquanto a anterior não terminou.
 *   - Se uma atualização falhar, os números de antes continuam na tela com um aviso; só a primeira
 *     busca falhar mostra a tela de erro, porque aí não há o que mostrar.
 */
export default function PainelHemocentroPage() {
  const { usuario } = useAuth();

  const [painel, setPainel] = useState(null); // null = ainda não chegou
  const [falhou, setFalhou] = useState(false); // a última busca falhou
  const [versao, setVersao] = useState(0); // trocar este número busca agora e reinicia os 30 segundos
  const [campanhaEscolhida, setCampanhaEscolhida] = useState("");

  useEffect(() => {
    let ativo = true;
    let buscando = false;

    const buscar = async () => {
      if (buscando) return;
      buscando = true;
      try {
        const dados = await carregarPainel(usuario);
        if (!ativo) return;
        setPainel(dados);
        setFalhou(false);
      } catch {
        if (ativo) setFalhou(true);
      } finally {
        buscando = false;
      }
    };

    const buscarSeVisivel = () => {
      if (!document.hidden) buscar();
    };

    buscar();
    const temporizador = setInterval(buscarSeVisivel, INTERVALO_ATUALIZACAO_MS);
    document.addEventListener("visibilitychange", buscarSeVisivel);

    return () => {
      ativo = false;
      clearInterval(temporizador);
      document.removeEventListener("visibilitychange", buscarSeVisivel);
    };
  }, [usuario, versao]);

  const atualizarAgora = () => setVersao((numero) => numero + 1);

  return (
    <div className="painel-hemocentro">
      <title>Painel do hemocentro · VemDoar</title>
      <MenuNavegacao />

      <main className="painel-hemocentro__conteudo">
        <header className="painel-hemocentro__cabecalho">
          <div>
            <h1 className="painel-hemocentro__titulo">Painel do hemocentro</h1>
            <p className="painel-hemocentro__subtitulo">Acompanhe as campanhas e o engajamento dos doadores.</p>
          </div>
          <Link to="/campanhas/nova" className="botao botao--primario">
            <Icone nome="mais" tamanho={20} />
            Criar campanha
          </Link>
        </header>

        {!painel && falhou ? (
          <Mensagem tipo="erro" titulo="Não foi possível carregar o painel.">
            Confira a conexão e tente de novo.
            <Botao variante="link" onClick={atualizarAgora}>
              Tentar de novo
            </Botao>
          </Mensagem>
        ) : (
          <>
            <ResumoPainel resumo={painel?.resumo ?? null} />

            {painel ? (
              <FunilCampanha
                campanhas={painel.campanhas}
                campanhaId={campanhaEscolhida}
                onEscolher={setCampanhaEscolhida}
                atualizadoEm={painel.atualizadoEm}
                falhou={falhou}
                onAtualizar={atualizarAgora}
              />
            ) : (
              <div className="painel-hemocentro__carregando" role="status">
                Carregando os números das campanhas…
              </div>
            )}

            {painel && painel.campanhas.length > 0 && (
              <section className="painel-hemocentro__cartao" aria-labelledby="titulo-campanhas">
                <h2 id="titulo-campanhas">Campanhas</h2>
                <TabelaCampanhasPainel campanhas={painel.campanhas} />
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
