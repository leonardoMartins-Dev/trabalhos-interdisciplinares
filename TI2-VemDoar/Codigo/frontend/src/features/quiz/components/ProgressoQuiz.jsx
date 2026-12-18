import "./ProgressoQuiz.css";

export default function ProgressoQuiz({ titulo, atual, total }) {
  const valor = Math.min(100, Math.max(0, (atual / total) * 100));

  return (
    <div className="progresso-quiz">
      <div className="progresso-quiz__cabecalho">
        <h1 className="progresso-quiz__titulo">{titulo}</h1>
        <p className="progresso-quiz__contagem">
          Pergunta {atual} de {total}
        </p>
      </div>

      <div className="progresso-quiz__trilho" aria-hidden="true">
        <div className="progresso-quiz__barra" style={{ "--valor": `${valor}%` }} />
      </div>
    </div>
  );
}
