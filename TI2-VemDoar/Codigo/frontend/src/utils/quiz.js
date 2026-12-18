// Regras dos quizzes informativos (Sprint 3, artefato 5).
// Funções puras (sem React e sem banco), para a tela /quiz/:id usar e o npm test testar.
// O melhor resultado fica só no navegador do doador: não vai para o banco.

export const CHAVE_MELHORES_RESULTADOS = "vemdoar.quizzes";

/** Diz se a resposta escolhida é a correta da pergunta. */
export function corrigirResposta(pergunta, resposta) {
  return Boolean(pergunta) && resposta === pergunta.correta;
}

/**
 * Conta os acertos. `respostas` segue a ordem das perguntas:
 * respostas[0] é a resposta da pergunta 0, e assim por diante.
 * Pergunta sem resposta conta como erro.
 */
export function somarAcertos(respostas, perguntas) {
  const acertos = perguntas.filter((pergunta, indice) =>
    corrigirResposta(pergunta, respostas[indice])
  ).length;

  return { acertos, total: perguntas.length };
}

const proporcao = ({ acertos, total }) => (total > 0 ? acertos / total : 0);

/**
 * Diz se o resultado novo bate o recorde. Compara a proporção de acertos,
 * para continuar justo se o número de perguntas do quiz mudar.
 * Sem recorde, qualquer resultado é o melhor. Empate não troca o recorde.
 */
export function ehMelhorResultado(novo, anterior) {
  if (!anterior) return true;
  return proporcao(novo) > proporcao(anterior);
}

/**
 * Lê os melhores resultados salvos: { "verdade-ou-mito": { acertos: 7, total: 8 } }.
 * Devolve {} se não houver nada, se o JSON estiver estragado ou se o navegador
 * bloquear o localStorage (aba anônima, cookies desligados).
 */
export function lerMelhoresResultados(armazenamento = globalThis.localStorage) {
  try {
    const salvo = JSON.parse(armazenamento?.getItem(CHAVE_MELHORES_RESULTADOS) ?? "{}");
    return salvo && typeof salvo === "object" && !Array.isArray(salvo) ? salvo : {};
  } catch {
    return {};
  }
}

/**
 * Grava o resultado do quiz se ele bater o recorde.
 * Devolve true quando virou o novo recorde (a tela pode mostrar "Novo recorde!").
 * Se o navegador bloquear o localStorage, não quebra: só não salva e devolve false.
 */
export function salvarMelhorResultado(idQuiz, resultado, armazenamento = globalThis.localStorage) {
  const melhores = lerMelhoresResultados(armazenamento);
  if (!ehMelhorResultado(resultado, melhores[idQuiz])) return false;

  try {
    const atualizados = {
      ...melhores,
      [idQuiz]: { acertos: resultado.acertos, total: resultado.total },
    };
    armazenamento.setItem(CHAVE_MELHORES_RESULTADOS, JSON.stringify(atualizados));
    return true;
  } catch {
    return false;
  }
}
