/**
 * ============================================================================
 * SERVICE DOS AGENDADOS DA CAMPANHA · coleção "agendamentos"
 * ============================================================================
 * Gabriel Sousa Aguiar, Sprint 2 (artefato 3, Confirmar, cancelar e concluir agendamentos).
 * Arquivo próprio: a reserva do doador (agendarDoacao) continua em agendamentoService.js.
 *
 * HEMOCENTRO (`hemocentro` é o usuário logado; só o dono da campanha mexe nos agendados dela)
 *   listarAgendadosDaCampanha(campanhaId, hemocentro)  todos os agendados, com os dados públicos
 *                                                      do doador (nome, tipo, telefone, doações)
 *   atualizarStatus(id, novoStatus, hemocentro)         confirma ou cancela
 *   concluirDoacao(id, hemocentro)                      conclui e soma 1 doação ao doador
 *
 * MUDANÇAS DE STATUS (utils/agendados.js, TRANSICOES_STATUS)
 *   PENDENTE → CONFIRMADO ou CANCELADO · CONFIRMADO → CONCLUIDO ou CANCELADO
 *   CONCLUIDO e CANCELADO são finais. A tabela é conferida antes de qualquer gravação.
 *   Cancelar não grava nada no horário: ele volta a ficar livre porque "livre" é calculado
 *   (só PENDENTE e CONFIRMADO reservam).
 *
 * RESPOSTAS
 *   { ok: true, ... } ou { ok: false, motivo, erros: { geral } }.
 *
 * O QUE MUDA COM O MONGODB
 *   1. PERMISSÃO. Hoje quem impede um hemocentro de mexer nos agendados de outro é esta service.
 *      Com o banco, crie a regra no ACL do RESTHeart (só o dono da campanha faz PATCH).
 *   2. CONCLUIR. Hoje são dois PATCH em sequência, e o primeiro é desfeito se o segundo falhar.
 *      No MongoDB o ideal é uma transação (o RESTHeart oferece; confira a documentação) e
 *      somar a doação com `$inc` em vez de ler e regravar `qtdDoacoes`, para duas conclusões
 *      ao mesmo tempo não perderem uma soma.
 */
import { COLECAO, PERFIL, STATUS_AGENDAMENTO } from "../constants/enums";
import { podeEditarCampanha } from "../utils/campanhas";
import {
  ROTULO_STATUS_AGENDAMENTO,
  podeMudarStatus,
  statusFinal,
} from "../utils/agendados";
import { calcularRank } from "../utils/rank";
import db from "./db";

const FALHAS = {
  permissao: "Só o hemocentro que criou a campanha pode alterar os agendamentos dela.",
  inexistente: "Este agendamento não existe mais. Atualize a lista.",
  doador: "O doador deste agendamento não existe mais.",
  gravacao: "Não foi possível concluir a doação. Nada foi alterado: tente de novo.",
  "gravacao-parcial":
    "Não foi possível concluir a doação e o agendamento pode ter ficado inconsistente. " +
    "Atualize a lista e confira a situação antes de tentar de novo.",
};

// `texto` só é passado quando a mensagem depende do caso (ex.: de qual situação para qual)
const responderErro = (motivo, texto = FALHAS[motivo]) => ({
  ok: false,
  motivo,
  erros: { geral: texto },
});

const ehHemocentro = (usuario) => usuario?.perfil === PERFIL.HEMOCENTRO;

const rotuloMinusculo = (status) => ROTULO_STATUS_AGENDAMENTO[status]?.toLowerCase() ?? "desconhecido";

function mensagemDaTransicao(de, para) {
  if (statusFinal(de)) return `Agendamento ${rotuloMinusculo(de)} não muda mais.`;
  if (para === STATUS_AGENDAMENTO.CONCLUIDO) {
    return "Só dá para concluir a doação de um agendamento confirmado.";
  }
  return `Não é possível mudar um agendamento ${rotuloMinusculo(de)} para ${rotuloMinusculo(para)}.`;
}

/**
 * Agendamento + conferência de que o hemocentro logado é o dono da campanha dele.
 * Devolve { agendamento } ou { erro } já no formato das respostas.
 */
async function carregarDoHemocentro(id, hemocentro) {
  if (!ehHemocentro(hemocentro)) return { erro: responderErro("permissao") };

  const agendamento = id ? await db.findOne(COLECAO.AGENDAMENTOS, { _id: id }) : null;
  if (!agendamento) return { erro: responderErro("inexistente") };

  const campanha = agendamento.campanhaId
    ? await db.findOne(COLECAO.CAMPANHAS, { _id: agendamento.campanhaId })
    : null;
  if (!campanha) return { erro: responderErro("inexistente") };
  if (!podeEditarCampanha(campanha, hemocentro)) return { erro: responderErro("permissao") };

  return { agendamento };
}

// Volta o agendamento à situação de antes; false se nem isso deu certo
async function restaurarStatus(id, status) {
  try {
    return Boolean(await db.updateOne(COLECAO.AGENDAMENTOS, id, { status }));
  } catch (falha) {
    console.error("Não foi possível desfazer a mudança de status:", falha);
    return false;
  }
}

/**
 * Todos os agendados da campanha (inclusive cancelados e concluídos), em ordem de dia e horário,
 * cada um com os dados públicos do doador: nome, tipo sanguíneo, telefone e quantidade de
 * doações. CPF, e-mail, data de nascimento e senha nunca saem daqui.
 *
 * Só o hemocentro dono da campanha vê. Qualquer outro usuário recebe lista vazia.
 *
 * @param {string} campanhaId
 * @param {object} hemocentro  o usuário logado
 * @returns {Promise<{ _id, data, horario, status, nomeDoador, tipoSanguineo, telefone, qtdDoacoes }[]>}
 */
export async function listarAgendadosDaCampanha(campanhaId, hemocentro) {
  if (!ehHemocentro(hemocentro) || !campanhaId) return [];

  const campanha = await db.findOne(COLECAO.CAMPANHAS, { _id: campanhaId });
  if (!podeEditarCampanha(campanha, hemocentro)) return [];

  const agendamentos = await db.find(COLECAO.AGENDAMENTOS, { campanhaId });
  const itens = await Promise.all(
    agendamentos.map(async (agendamento) => {
      const doador = await db.findOne(COLECAO.DOADORES, { _id: agendamento.doadorId ?? "" });

      return {
        _id: agendamento._id,
        data: agendamento.data,
        horario: agendamento.horario,
        status: agendamento.status,
        // "Vou comparecer" das notificações do doador (Gabriel Mota, Sprint 3); só vem quando existe
        ...(agendamento.presencaConfirmadaEm
          ? { presencaConfirmadaEm: agendamento.presencaConfirmadaEm }
          : {}),
        nomeDoador: doador?.nome ?? "Doador",
        tipoSanguineo: doador?.tipoSanguineo ?? null,
        telefone: doador?.telefone ?? null,
        qtdDoacoes: doador?.qtdDoacoes ?? 0,
      };
    })
  );

  return itens.sort(
    (a, b) =>
      (a.data ?? "").localeCompare(b.data ?? "") || (a.horario ?? "").localeCompare(b.horario ?? "")
  );
}

/**
 * Confirma ou cancela um agendamento (o hemocentro dono da campanha).
 * A mudança precisa estar na tabela de TRANSICOES_STATUS; senão nada é gravado.
 * Pedir CONCLUIDO aqui chama concluirDoacao, porque concluir também soma a doação ao doador.
 *
 * @param {string} id          _id do agendamento
 * @param {string} novoStatus  STATUS_AGENDAMENTO.CONFIRMADO ou CANCELADO
 * @param {object} hemocentro  o usuário logado
 * @returns {Promise<{ ok: true, agendamento: object } | { ok: false, motivo: string, erros: { geral: string } }>}
 *   motivo: "permissao" | "inexistente" | "transicao"
 */
export async function atualizarStatus(id, novoStatus, hemocentro) {
  if (novoStatus === STATUS_AGENDAMENTO.CONCLUIDO) return concluirDoacao(id, hemocentro);

  const { agendamento, erro } = await carregarDoHemocentro(id, hemocentro);
  if (erro) return erro;

  if (!podeMudarStatus(agendamento.status, novoStatus)) {
    return responderErro("transicao", mensagemDaTransicao(agendamento.status, novoStatus));
  }

  const atualizado = await db.updateOne(COLECAO.AGENDAMENTOS, id, { status: novoStatus });
  return atualizado ? { ok: true, agendamento: atualizado } : responderErro("inexistente");
}

/**
 * Conclui a doação de um agendamento CONFIRMADO: o agendamento vira CONCLUIDO e o doador ganha
 * 1 em `qtdDoacoes`, com o `rank` recalculado. As duas gravações andam juntas: se a do doador
 * falhar, a do agendamento é desfeita.
 *
 * @param {string} id          _id do agendamento
 * @param {object} hemocentro  o usuário logado
 * @returns {Promise<
 *   { ok: true, agendamento: object, doador: { _id, nome, qtdDoacoes, rank } }
 *   | { ok: false, motivo: string, erros: { geral: string } }>}
 *   motivo: "permissao" | "inexistente" | "transicao" | "doador" | "gravacao" | "gravacao-parcial"
 */
export async function concluirDoacao(id, hemocentro) {
  const { agendamento, erro } = await carregarDoHemocentro(id, hemocentro);
  if (erro) return erro;

  if (!podeMudarStatus(agendamento.status, STATUS_AGENDAMENTO.CONCLUIDO)) {
    return responderErro(
      "transicao",
      mensagemDaTransicao(agendamento.status, STATUS_AGENDAMENTO.CONCLUIDO)
    );
  }

  const doador = await db.findOne(COLECAO.DOADORES, { _id: agendamento.doadorId ?? "" });
  if (!doador) return responderErro("doador");

  const qtdDoacoes = (doador.qtdDoacoes ?? 0) + 1;
  const rank = calcularRank(qtdDoacoes);

  const concluido = await db.updateOne(COLECAO.AGENDAMENTOS, id, {
    status: STATUS_AGENDAMENTO.CONCLUIDO,
  });
  if (!concluido) return responderErro("inexistente");

  try {
    const atualizado = await db.updateOne(COLECAO.DOADORES, doador._id, { qtdDoacoes, rank });
    if (!atualizado) throw new Error("O doador não foi encontrado na hora de gravar.");

    return {
      ok: true,
      agendamento: concluido,
      doador: { _id: doador._id, nome: doador.nome, qtdDoacoes, rank },
    };
  } catch (falha) {
    console.error("Não foi possível gravar a doação no doador; desfazendo a conclusão:", falha);
    const desfeito = await restaurarStatus(id, agendamento.status);
    return responderErro(desfeito ? "gravacao" : "gravacao-parcial");
  }
}
