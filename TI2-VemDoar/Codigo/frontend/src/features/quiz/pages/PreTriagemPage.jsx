import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { RESULTADO_PRE_TRIAGEM } from "../../../constants/enums";
import { PERGUNTAS_PRE_TRIAGEM, PERGUNTA, RESPOSTA } from "../../../constants/perguntasPreTriagem";
import { listarCampanhasVisiveis } from "../../../services/campanhaService";
import { buscarDoadorPorId } from "../../../services/doadorService";
import { salvarResultado } from "../../../services/preTriagemService";
import { avaliarAptidao, resumirCampanhasCompativeis } from "../../../utils/preTriagem";
import { useAuth } from "../../auth/authContext";
import AvisoPreTriagem from "../components/AvisoPreTriagem";
import CartaoPergunta from "../components/CartaoPergunta";
import ProgressoQuiz from "../components/ProgressoQuiz";
import ResultadoPreTriagem from "../components/ResultadoPreTriagem";
import "./PreTriagemPage.css";

const TOTAL_PERGUNTAS = PERGUNTAS_PRE_TRIAGEM.length;

const PESO_MENOR_50KG = { [RESPOSTA.SIM]: false, [RESPOSTA.NAO]: true };

export default function PreTriagemPage() {
  const { usuario } = useAuth();
  const [doador, setDoador] = useState(undefined);
  const [falha, setFalha] = useState(false);
  const [versao, setVersao] = useState(0);
  const [respostas, setRespostas] = useState({});
  const [indice, setIndice] = useState(0);
  const [navegou, setNavegou] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [resumoCampanhas, setResumoCampanhas] = useState(null);
  const tituloResultado = useRef(null);

  const pergunta = PERGUNTAS_PRE_TRIAGEM[indice];
  const podeAgendar = resultado?.avaliacao.resultado === RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO;

  useEffect(() => {
    let ativo = true;
    buscarDoadorPorId(usuario._id)
      .then((encontrado) => ativo && setDoador(encontrado))
      .catch(() => ativo && setFalha(true));

    return () => {
      ativo = false;
    };
  }, [usuario._id, versao]);

  useEffect(() => {
    if (resultado) tituloResultado.current?.focus();
  }, [resultado]);

  useEffect(() => {
    if (!podeAgendar) return;

    let ativo = true;
    listarCampanhasVisiveis(usuario)
      .then((campanhas) => {
        if (ativo) setResumoCampanhas(resumirCampanhasCompativeis(campanhas, doador.tipoSanguineo));
      })
      .catch(() => ativo && setResumoCampanhas(null));

    return () => {
      ativo = false;
    };
  }, [podeAgendar, usuario, doador]);

  const tentarDeNovo = () => {
    setFalha(false);
    setDoador(undefined);
    setVersao((atual) => atual + 1);
  };

  const responder = (valor) => setRespostas((atuais) => ({ ...atuais, [pergunta.id]: valor }));

  const voltar = () => {
    setNavegou(true);
    setIndice((atual) => atual - 1);
  };

  const concluir = async () => {
    const avaliacao = avaliarAptidao(respostas, doador);
    setEnviando(true);

    try {
      const salvo = await salvarResultado(usuario, {
        resultado: avaliacao.resultado,
        pesoMenor50kg: PESO_MENOR_50KG[respostas[PERGUNTA.PESO]],
      });

      setResultado({
        avaliacao,
        respondidoEm: salvo.ok ? new Date(salvo.preTriagem.data) : new Date(),
        erro: salvo.ok ? null : salvo.erros.geral,
      });
    } catch (falhaInesperada) {
      console.error("Erro inesperado ao salvar a pré-triagem:", falhaInesperada);
      setResultado({
        avaliacao,
        respondidoEm: new Date(),
        erro: "Confira a conexão e tente de novo.",
      });
    } finally {
      setEnviando(false);
    }
  };

  const avancar = () => {
    if (indice < TOTAL_PERGUNTAS - 1) {
      setNavegou(true);
      setIndice((atual) => atual + 1);
      return;
    }

    concluir();
  };

  const refazer = () => {
    setRespostas({});
    setIndice(0);
    setNavegou(true);
    setResultado(null);
    setResumoCampanhas(null);
  };

  return (
    <div className="pre-triagem">
      <title>Pré-triagem · VemDoar</title>
      <MenuNavegacao />

      <main className="pre-triagem__conteudo">
        <Link to="/campanhas" className="pre-triagem__voltar">
          <Icone nome="voltar" tamanho={18} />
          Voltar para campanhas
        </Link>

        {falha && (
          <Mensagem tipo="erro" titulo="Não foi possível carregar a pré-triagem.">
            <Botao variante="link" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          </Mensagem>
        )}

        {!falha && doador === undefined && <p role="status">Carregando pré-triagem…</p>}

        {doador === null && (
          <section className="pre-triagem__cartao">
            <h1 className="pre-triagem__titulo">Cadastro não encontrado</h1>
            <p>Não encontramos o seu cadastro. Entre de novo para fazer a pré-triagem.</p>
          </section>
        )}

        {doador && !resultado && (
          <div className="pre-triagem__coluna">
            {indice === 0 && <AvisoPreTriagem variante="inicio" />}

            <section className="pre-triagem__cartao">
              <ProgressoQuiz titulo="Pré-triagem" atual={indice + 1} total={TOTAL_PERGUNTAS} />
              <CartaoPergunta
                key={pergunta.id}
                pergunta={pergunta}
                valor={respostas[pergunta.id] ?? ""}
                primeira={indice === 0}
                ultima={indice === TOTAL_PERGUNTAS - 1}
                enviando={enviando}
                focarTitulo={navegou}
                onChange={responder}
                onVoltar={voltar}
                onAvancar={avancar}
              />
            </section>
          </div>
        )}

        {doador && resultado && (
          <>
            <header>
              <h1 ref={tituloResultado} tabIndex={-1} className="pre-triagem__titulo">
                Resultado da pré-triagem
              </h1>
              <p className="pre-triagem__subtitulo">
                Respondido em {resultado.respondidoEm.toLocaleDateString("pt-BR")} · veja o
                relatório com base nas suas respostas.
              </p>
            </header>

            {resultado.erro && (
              <Mensagem tipo="erro" titulo="Não foi possível registrar o resultado.">
                {resultado.erro}
              </Mensagem>
            )}

            <ResultadoPreTriagem
              avaliacao={resultado.avaliacao}
              podeAgendar={podeAgendar}
              resumoCampanhas={resumoCampanhas}
              onRefazer={refazer}
            />
          </>
        )}
      </main>
    </div>
  );
}
