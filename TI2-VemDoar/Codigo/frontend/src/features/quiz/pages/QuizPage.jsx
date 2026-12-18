import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import { buscarQuiz } from "../../../constants/quizzes";
import {
  corrigirResposta,
  lerMelhoresResultados,
  salvarMelhorResultado,
  somarAcertos,
} from "../../../utils/quiz";
import OpcoesPergunta from "../components/OpcoesPergunta";
import "./QuizPage.css";

/** Tela de um quiz informativo (/quiz/:id): uma pergunta por vez, correção na hora e resultado. */
export default function QuizPage() {
  const { id } = useParams();
  const quiz = buscarQuiz(id);
  const disponivel = quiz && quiz.perguntas.length > 0;

  return (
    <div className="quiz">
      <title>{`${disponivel ? quiz.titulo : "Quiz"} · VemDoar`}</title>
      <MenuNavegacao />

      <main className="quiz__conteudo">
        {disponivel ? (
          // key: ao trocar de quiz pela URL, o jogo começa do zero
          <JogoQuiz key={quiz.id} quiz={quiz} />
        ) : (
          <section className="quiz__cartao quiz__coluna">
            <h1 className="quiz__titulo">Quiz não disponível</h1>
            <p>Não encontramos este quiz.</p>
            <Link to="/quiz" className="botao botao--primario quiz__link-botao">
              Ver os quizzes
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}

function JogoQuiz({ quiz }) {
  const { perguntas } = quiz;
  const total = perguntas.length;

  const [indice, setIndice] = useState(0);
  const [respostas, setRespostas] = useState([]);
  const [escolha, setEscolha] = useState("");
  const [respondida, setRespondida] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [navegou, setNavegou] = useState(false);

  const tituloPergunta = useRef(null);
  const tituloResultado = useRef(null);

  const pergunta = perguntas[indice];
  const ultima = indice === total - 1;
  const acertou = respondida && corrigirResposta(pergunta, escolha);
  const { acertos } = somarAcertos(respostas, perguntas);
  const respondidas = indice + (respondida ? 1 : 0);
  const concluido = Math.round((respondidas / total) * 100);

  // Foco no título a cada pergunta nova (não na primeira, para não pular o menu)
  useEffect(() => {
    if (navegou && !resultado) tituloPergunta.current?.focus();
  }, [indice, navegou, resultado]);

  useEffect(() => {
    if (resultado) tituloResultado.current?.focus();
  }, [resultado]);

  // Um único botão que muda de papel: "Responder" e depois "Próxima pergunta".
  // Como é o mesmo elemento, o foco do teclado continua nele.
  const enviar = (evento) => {
    evento.preventDefault();

    if (!respondida) {
      if (!escolha) return;
      setRespostas((atuais) => {
        const novas = [...atuais];
        novas[indice] = escolha;
        return novas;
      });
      setRespondida(true);
      return;
    }

    if (!ultima) {
      setIndice((atual) => atual + 1);
      setEscolha("");
      setRespondida(false);
      setNavegou(true);
      return;
    }

    const final = somarAcertos(respostas, perguntas);
    const anterior = lerMelhoresResultados()[quiz.id];
    const novoRecorde = salvarMelhorResultado(quiz.id, final);
    setResultado({ ...final, novoRecorde, anterior });
  };

  const jogarDeNovo = () => {
    setIndice(0);
    setRespostas([]);
    setEscolha("");
    setRespondida(false);
    setResultado(null);
    setNavegou(true);
  };

  if (resultado) {
    return (
      <ResultadoQuiz
        quiz={quiz}
        resultado={resultado}
        respostas={respostas}
        tituloRef={tituloResultado}
        onJogarDeNovo={jogarDeNovo}
      />
    );
  }

  return (
    <div className="quiz__coluna quiz-jogo">
      <header className="quiz-progresso">
        <div className="quiz-progresso__topo">
          <h1 className="quiz-progresso__titulo">{quiz.titulo}</h1>
          <p className="quiz-progresso__contagem">
            Questão {indice + 1} de {total} • {concluido}% concluído • {acertos}{" "}
            {acertos === 1 ? "acerto" : "acertos"}
          </p>
        </div>
        <div className="quiz-progresso__trilho" aria-hidden="true">
          <div className="quiz-progresso__barra" style={{ "--valor": `${concluido}%` }} />
        </div>
      </header>

      <section className="quiz__cartao quiz-jogo__cartao">
        <form className="quiz-pergunta" onSubmit={enviar}>
          <h2 ref={tituloPergunta} tabIndex={-1} className="quiz-pergunta__titulo">
            {pergunta.pergunta}
          </h2>

          {/* fieldset desabilitado trava as opções depois de responder */}
          <fieldset className="quiz-pergunta__travar" disabled={respondida}>
            <OpcoesPergunta
              name={`pergunta-${indice}`}
              legenda={pergunta.pergunta}
              opcoes={pergunta.opcoes.map((opcao) => ({ valor: opcao, rotulo: opcao }))}
              valor={escolha}
              onChange={setEscolha}
            />
          </fieldset>

          {/* Região viva: o leitor de tela lê a correção assim que ela aparece */}
          <div className="quiz-pergunta__aviso" aria-live="polite">
            {respondida && (
              <div className={`quiz-correcao quiz-correcao--${acertou ? "certa" : "errada"}`}>
                <p className="quiz-correcao__titulo">
                  <Icone nome={acertou ? "sucesso" : "alerta"} tamanho={20} />
                  {acertou ? "Você acertou!" : `Não foi dessa vez. A resposta certa é: ${pergunta.correta}`}
                </p>
                <p>{pergunta.explicacao}</p>
                <p className="quiz-correcao__fonte">Fonte: {pergunta.fonte}</p>
              </div>
            )}
          </div>

          <footer className="quiz-pergunta__acoes">
            <Botao type="submit" disabled={!escolha}>
              {!respondida ? "Responder" : ultima ? "Ver resultado" : "Próxima pergunta"}
            </Botao>
          </footer>
        </form>
      </section>
    </div>
  );
}

const porcentagem = (parte, total) => (total > 0 ? Math.round((parte / total) * 100) : 0);

function mensagemPorDesempenho(pct) {
  if (pct === 100) return "Gabaritou!";
  if (pct >= 70) return "Mandou bem!";
  if (pct >= 40) return "Quase lá!";
  return "Bora revisar?";
}

/** Resultado do quiz: resumo, desempenho, próximo passo e, no fim, as respostas (recolhível). */
function ResultadoQuiz({ quiz, resultado, respostas, tituloRef, onJogarDeNovo }) {
  const { acertos, total, novoRecorde, anterior } = resultado;
  const erros = total - acertos;
  const pctAcertos = porcentagem(acertos, total);
  const pctErros = 100 - pctAcertos;
  const recorde = novoRecorde ? resultado : anterior;
  const pctRecorde = porcentagem(recorde.acertos, recorde.total);

  let selo = { texto: "Novo recorde!", tipo: "sucesso" };
  if (!novoRecorde) {
    selo =
      pctAcertos === pctRecorde
        ? { texto: "Igualou o recorde", tipo: "neutro" }
        : { texto: "Abaixo do recorde", tipo: "neutro" };
  }

  return (
    <div className="quiz-resultado">
      <header>
        <h1 ref={tituloRef} tabIndex={-1} className="quiz__titulo">
          Resultado do quiz
        </h1>
        <p className="quiz-resultado__subtitulo">
          {quiz.titulo} · veja como você foi nas suas respostas.
        </p>
      </header>

      <div className="quiz-resultado__grade">
        <div className="quiz-resultado__coluna">
          <section className="quiz-caixa">
            <h2 className="quiz-caixa__titulo">Resumo do quiz</h2>
            <p className="quiz-caixa__texto">
              Você acertou <strong className="quiz-destaque">{pctAcertos}%</strong> das perguntas (
              {acertos} de {total}).{" "}
              {erros > 0 ? (
                <>
                  Errou <strong className="quiz-destaque">{pctErros}%</strong> ({erros}{" "}
                  {erros === 1 ? "pergunta" : "perguntas"}).
                </>
              ) : (
                "Não errou nenhuma."
              )}
            </p>
          </section>

          <section className="quiz-caixa">
            <h2 className="quiz-caixa__titulo">Relatório de desempenho</h2>
            <ul className="quiz-barras">
              <BarraDesempenho rotulo="Acertos" valor={pctAcertos} />
              <BarraDesempenho rotulo="Erros" valor={pctErros} />
              <BarraDesempenho rotulo="Seu recorde" valor={pctRecorde} />
            </ul>
          </section>

          <p className="quiz-atencao">
            <strong>* Atenção:</strong> os quizzes são apenas informativos e não substituem as
            orientações da equipe do hemocentro nem a triagem clínica feita no dia da doação.
          </p>
        </div>

        <aside className="quiz-caixa quiz-resultado__lateral">
          <p className={`quiz-selo quiz-selo--${selo.tipo}`}>{selo.texto}</p>
          <p className="quiz-resultado__mensagem">{mensagemPorDesempenho(pctAcertos)}</p>
          <p className="quiz-caixa__texto">
            Você acertou <strong className="quiz-destaque">{acertos} de {total}</strong>. Abra
            &quot;Suas respostas&quot;, logo abaixo, para ver a explicação de cada pergunta.
          </p>

          <div className="quiz-resultado__passo">
            <p className="quiz-resultado__passo-titulo">Próximo passo:</p>
            <div className="quiz-resultado__acao">
              <div>
                <p className="quiz-resultado__acao-titulo">Tentar bater o recorde?</p>
                <p className="quiz-resultado__acao-texto">
                  Seu recorde: {recorde.acertos} de {recorde.total}
                </p>
              </div>
              <Botao onClick={onJogarDeNovo}>Jogar de novo</Botao>
            </div>
            <Link to="/quiz" className="botao botao--secundario botao--largura-total quiz__link-botao">
              Voltar aos quizzes
            </Link>
          </div>
        </aside>
      </div>

      <RevisaoRespostas perguntas={quiz.perguntas} respostas={respostas} acertos={acertos} />
    </div>
  );
}

function BarraDesempenho({ rotulo, valor }) {
  return (
    <li className="quiz-barra">
      <div className="quiz-barra__topo">
        <span>{rotulo}</span>
        <span className="quiz-barra__valor">{valor}%</span>
      </div>
      <div className="quiz-barra__trilho" aria-hidden="true">
        <div className="quiz-barra__preenchido" style={{ "--valor": `${valor}%` }} />
      </div>
    </li>
  );
}

/** Respostas no fim do resultado: fechado por padrão; cada pergunta abre a explicação. */
function RevisaoRespostas({ perguntas, respostas, acertos }) {
  const erros = perguntas.length - acertos;

  return (
    <details className="quiz-caixa quiz-revisao">
      <summary className="quiz-revisao__cabecalho">
        <span className="quiz-revisao__titulo">Suas respostas</span>
        <span className="quiz-revisao__contagem">
          {acertos} {acertos === 1 ? "certa" : "certas"} · {erros} {erros === 1 ? "errada" : "erradas"}
        </span>
        <Seta />
      </summary>

      <ol className="quiz-revisao__lista">
        {perguntas.map((pergunta, indice) => {
          const resposta = respostas[indice];
          const acertou = corrigirResposta(pergunta, resposta);

          return (
            <li key={pergunta.pergunta}>
              <details className={`quiz-revisao__item quiz-revisao__item--${acertou ? "certa" : "errada"}`}>
                <summary className="quiz-revisao__resumo">
                  <span className="quiz-revisao__marca" aria-hidden="true">
                    <Icone nome={acertou ? "check" : "fechar"} tamanho={16} />
                  </span>
                  <span className="sr-only">{acertou ? "Acertou:" : "Errou:"}</span>
                  <span className="quiz-revisao__pergunta">{pergunta.pergunta}</span>
                  <Seta />
                </summary>

                <div className="quiz-revisao__detalhe">
                  <p>
                    <strong>Sua resposta:</strong> {resposta ?? "sem resposta"}
                  </p>
                  {!acertou && (
                    <p>
                      <strong>Resposta certa:</strong> {pergunta.correta}
                    </p>
                  )}
                  <p>{pergunta.explicacao}</p>
                  <p className="quiz-correcao__fonte">Fonte: {pergunta.fonte}</p>
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </details>
  );
}

function Seta() {
  return (
    <svg
      className="quiz-seta"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}
