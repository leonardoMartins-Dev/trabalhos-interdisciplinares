import { RESULTADO_PRE_TRIAGEM, TIPO_SANGUINEO, rotuloTipoSanguineo } from "../constants/enums";
import { PERGUNTAS_PRE_TRIAGEM, PERGUNTA, RESPOSTA } from "../constants/perguntasPreTriagem";
import { STATUS_CAMPANHA } from "./campanhas";
import { IDADE_MAIORIDADE, IDADE_MAXIMA, IDADE_MINIMA, calcularIdade } from "./validacoes";

export const IDADE_PRIMEIRA_DOACAO_MAXIMA = 60;

export const SITUACAO_CRITERIO = Object.freeze({
  OK: "OK",
  IMPEDIMENTO: "IMPEDIMENTO",
  CONFIRMAR: "CONFIRMAR",
});

const ID_CRITERIO_IDADE = "idade";

const criterio = (id, situacao, texto, quando = null) => ({ id, situacao, texto, quando });

function criterioIdade(idade, jaDoou) {
  const primeiraDoacao = jaDoou === RESPOSTA.NAO;

  if (idade < IDADE_MINIMA) {
    return criterio(
      ID_CRITERIO_IDADE,
      SITUACAO_CRITERIO.IMPEDIMENTO,
      `É preciso ter pelo menos ${IDADE_MINIMA} anos para doar.`,
      `Você poderá doar quando completar ${IDADE_MINIMA} anos.`
    );
  }

  if (primeiraDoacao && idade > IDADE_PRIMEIRA_DOACAO_MAXIMA) {
    return criterio(
      ID_CRITERIO_IDADE,
      SITUACAO_CRITERIO.IMPEDIMENTO,
      `A primeira doação pode ser feita até os ${IDADE_PRIMEIRA_DOACAO_MAXIMA} anos.`
    );
  }

  if (idade > IDADE_MAXIMA) {
    return criterio(
      ID_CRITERIO_IDADE,
      SITUACAO_CRITERIO.CONFIRMAR,
      "Acima dos 69 anos, quem já doa com regularidade continua doando depois de uma avaliação do hemocentro."
    );
  }

  if (idade < IDADE_MAIORIDADE) {
    return criterio(
      ID_CRITERIO_IDADE,
      SITUACAO_CRITERIO.CONFIRMAR,
      `Menores de ${IDADE_MAIORIDADE} anos precisam levar ao hemocentro a autorização assinada pelos responsáveis.`
    );
  }

  return criterio(
    ID_CRITERIO_IDADE,
    SITUACAO_CRITERIO.OK,
    `Idade entre ${IDADE_MINIMA} e ${IDADE_MAXIMA} anos`
  );
}

function criterioDaPergunta(pergunta, resposta) {
  const opcao = pergunta.opcoes.find((item) => item.valor === resposta);

  if (!opcao) {
    throw new Error(`Resposta ausente ou inválida: ${pergunta.id}`);
  }

  if (opcao.impedimento) {
    return criterio(
      pergunta.id,
      SITUACAO_CRITERIO.IMPEDIMENTO,
      opcao.impedimento.motivo,
      opcao.impedimento.quando
    );
  }

  if (opcao.confirmar) {
    return criterio(pergunta.id, SITUACAO_CRITERIO.CONFIRMAR, opcao.confirmar.motivo);
  }

  return criterio(pergunta.id, SITUACAO_CRITERIO.OK, pergunta.criterio);
}

export function avaliarAptidao(respostas, doador, hoje = new Date()) {
  const idade = calcularIdade(new Date(doador.dataNascimento), hoje);

  const criterios = [criterioIdade(idade, respostas[PERGUNTA.JA_DOOU])];

  for (const pergunta of PERGUNTAS_PRE_TRIAGEM) {
    const item = criterioDaPergunta(pergunta, respostas[pergunta.id]);

    if (pergunta.criterio) {
      criterios.push(item);
    }
  }

  const temImpedimento = criterios.some((item) => item.situacao === SITUACAO_CRITERIO.IMPEDIMENTO);

  return {
    resultado: temImpedimento
      ? RESULTADO_PRE_TRIAGEM.INAPTO
      : RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO,
    criterios,
  };
}

/**
 * Conta os critérios por situação e calcula as porcentagens do relatório.
 * As porcentagens somam sempre 100 (a sobra do arredondamento vai para a maior fração).
 */
export function resumirCriterios(criterios) {
  const total = criterios.length;
  const contagem = {
    ok: criterios.filter(({ situacao }) => situacao === SITUACAO_CRITERIO.OK).length,
    confirmar: criterios.filter(({ situacao }) => situacao === SITUACAO_CRITERIO.CONFIRMAR).length,
    impedimento: criterios.filter(({ situacao }) => situacao === SITUACAO_CRITERIO.IMPEDIMENTO).length,
  };

  const porcentagens = { ok: 0, confirmar: 0, impedimento: 0 };
  if (total === 0) return { total, ...contagem, porcentagens };

  const chaves = Object.keys(porcentagens);
  const exatas = chaves.map((chave) => (contagem[chave] / total) * 100);
  chaves.forEach((chave, i) => {
    porcentagens[chave] = Math.floor(exatas[i]);
  });

  let sobra = 100 - chaves.reduce((soma, chave) => soma + porcentagens[chave], 0);
  const porFracao = chaves
    .map((chave, i) => ({ chave, fracao: exatas[i] - Math.floor(exatas[i]) }))
    .sort((a, b) => b.fracao - a.fracao);
  for (const { chave } of porFracao) {
    if (sobra === 0) break;
    porcentagens[chave] += 1;
    sobra -= 1;
  }

  return { total, ...contagem, porcentagens };
}

export function resumirCampanhasCompativeis(campanhas, tipoSanguineo) {
  if (!tipoSanguineo || tipoSanguineo === TIPO_SANGUINEO.DESCONHECIDO) return null;

  const rotulo = rotuloTipoSanguineo(tipoSanguineo);
  const total = campanhas.filter(
    (campanha) =>
      campanha.status === STATUS_CAMPANHA.ATIVA &&
      campanha.tiposSanguineosAceitos?.includes(tipoSanguineo)
  ).length;

  if (total === 0) {
    return `Nenhuma campanha ativa pede o seu tipo sanguíneo (${rotulo}) agora, mas você pode ver todas as campanhas.`;
  }

  if (total === 1) return `Há 1 campanha ativa que pede o seu tipo sanguíneo (${rotulo}).`;

  return `Há ${total} campanhas ativas que pedem o seu tipo sanguíneo (${rotulo}).`;
}
