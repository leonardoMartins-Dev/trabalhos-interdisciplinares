import { useId, useState } from "react";
import { Link } from "react-router-dom";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import capaAntesDeDoar from "../../../assets/quizzes/antes-de-doar.svg";
import capaDepoisDeDoar from "../../../assets/quizzes/depois-de-doar.svg";
import capaTipoSanguineo from "../../../assets/quizzes/tipo-sanguineo.svg";
import capaVerdadeOuMito from "../../../assets/quizzes/verdade-ou-mito.svg";
import { QUIZ, QUIZZES } from "../../../constants/quizzes";
import { lerMelhoresResultados } from "../../../utils/quiz";
import "./QuizzesPage.css";

// Ilustração de capa de cada quiz (decorativa: o título do card já diz do que se trata)
const CAPAS = {
  [QUIZ.TIPO_SANGUINEO]: capaTipoSanguineo,
  [QUIZ.VERDADE_OU_MITO]: capaVerdadeOuMito,
  [QUIZ.ANTES_DE_DOAR]: capaAntesDeDoar,
  [QUIZ.DEPOIS_DE_DOAR]: capaDepoisDeDoar,
};

/** Lista de quizzes informativos (/quiz). A pré-triagem continua no fim da página. */
export default function QuizzesPage() {
  // Lido uma vez ao abrir a página; ao voltar de um quiz a página monta de novo e relê.
  const [melhores] = useState(() => lerMelhoresResultados());
  const idPreTriagem = useId();

  return (
    <div className="quizzes">
      <MenuNavegacao />

      <main className="quizzes__conteudo">
        <header>
          <h1 className="quizzes__titulo">Quizzes informativos</h1>
          <p className="quizzes__subtitulo">Aprenda sobre doação de sangue em poucos minutos.</p>
        </header>

        <ul className="quizzes__grade">
          {QUIZZES.map((quiz) => {
            const melhor = melhores[quiz.id];
            const idTitulo = `quiz-${quiz.id}`;

            return (
              <li key={quiz.id}>
                <article className="cartao-quiz" aria-labelledby={idTitulo}>
                  <div className={`cartao-quiz__capa cartao-quiz__capa--${quiz.id}`} aria-hidden="true">
                    {CAPAS[quiz.id] ? (
                      <img className="cartao-quiz__imagem" src={CAPAS[quiz.id]} alt="" loading="lazy" />
                    ) : (
                      <Icone nome="info" tamanho={32} />
                    )}
                  </div>

                  <div className="cartao-quiz__corpo">
                    <h2 id={idTitulo} className="cartao-quiz__titulo">
                      {quiz.titulo}
                    </h2>
                    <p className="cartao-quiz__descricao">{quiz.descricao}</p>

                    <p className="cartao-quiz__resultado">
                      {melhor
                        ? `Seu melhor resultado: ${melhor.acertos} de ${melhor.total} acertos`
                        : "Você ainda não jogou"}
                    </p>

                    <Link
                      to={`/quiz/${quiz.id}`}
                      className="botao botao--primario botao--largura-total"
                      aria-describedby={idTitulo}
                    >
                      Jogar
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <section className="quizzes__secao" aria-labelledby={idPreTriagem}>
          <h2 id={idPreTriagem} className="quizzes__titulo-secao">
            Pré-triagem
          </h2>

          <div className="chamada-pre-triagem">
            <span className="chamada-pre-triagem__icone" aria-hidden="true">
              <Icone nome="alerta" tamanho={24} />
            </span>
            <div className="chamada-pre-triagem__texto">
              <p className="chamada-pre-triagem__titulo">Posso doar sangue?</p>
              <p>Responda às perguntas da pré-triagem antes de agendar.</p>
            </div>
            <Link to="/pre-triagem" className="botao botao--primario chamada-pre-triagem__botao">
              Começar pré-triagem
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
