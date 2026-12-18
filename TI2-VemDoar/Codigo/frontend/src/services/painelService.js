/**
 * ============================================================================
 * SERVICE DO PAINEL DO HEMOCENTRO · lê campanhas, agendamentos, horários e interações
 * ============================================================================
 * Gabriel Sousa Aguiar, Sprint 3 (artefato 3, Painel do hemocentro).
 * No diagrama de classes: Funcionario.acompanhar as campanhas que o Hemocentro promove.
 *
 * Esta service só LÊ. Quem grava a visualização e o interesse é campanhaService.registrarInteracao.
 * Nada do que aparece no painel é salvo: resumo, funil e totais são calculados a cada busca, então
 * nunca ficam desatualizados (as regras de conta ficam em utils/painel.js).
 *
 * `hemocentro` é o usuário logado. Só o hemocentro dono vê os números da campanha: para qualquer
 * outro usuário as funções devolvem null (uma campanha) ou lista vazia.
 *
 *   carregarPainel(hemocentro)                  tudo o que a tela precisa, numa só busca: o
 *                                               resumo e as campanhas já com o funil de cada uma.
 *                                               É o que a página chama a cada 30 segundos.
 *   resumirDia(hemocentro, agora)               só o resumo (os 4 cartões de cima)
 *   funilDaCampanha(campanhaId, hemocentro)     só o funil de UMA campanha
 *   listarCampanhasComNumeros(hemocentro)       as campanhas do hemocentro, da mais recente para a
 *                                               mais antiga, com o funil de cada uma
 *
 * O QUE A TELA RECEBE
 *   resumo: { agendadosHoje, aguardandoConfirmacao, concluidosNoMes, horariosLivresNaSemana }
 *   funil:  { campanhaId, visualizacoes, interesses, agendamentos, concluidos, atualizadoEm }
 *   campanhas: [{ ...campanha do banco, status, prioridade, prazo, funil: { visualizacoes, ... } }]
 *
 * O QUE MUDA COM O MONGODB
 *   1. PERMISSÃO. Quem impede um hemocentro de ver os números de outro é esta service. O ACL do
 *      RESTHeart só separa por perfil (o hemocentro lê interacoesCampanha e agendamentos, o doador
 *      só grava a própria interação): ele não sabe de quem é cada campanha.
 *   2. VOLUME. Uma busca por campanha (agendamentos e interações). Para um hemocentro com poucas
 *      campanhas é leve; com muitas, vale uma agregação no servidor.
 */
import { COLECAO, PERFIL } from "../constants/enums";
import { descreverCampanha, podeEditarCampanha } from "../utils/campanhas";
import { contarFunil, ordenarPorRecencia, resumirAgendamentos } from "../utils/painel";
import db from "./db";

const ehHemocentro = (usuario) => usuario?.perfil === PERFIL.HEMOCENTRO;

const buscarPorCampanha = (colecao, campanhas) =>
  Promise.all(campanhas.map(({ _id }) => db.find(colecao, { campanhaId: _id })));

/** Campanhas do hemocentro e, de cada uma, os agendamentos e as interações (na mesma ordem). */
async function carregarCampanhas(hemocentro) {
  const campanhas = await db.find(COLECAO.CAMPANHAS, { hemocentroId: hemocentro._id });
  const [agendamentos, interacoes] = await Promise.all([
    buscarPorCampanha(COLECAO.AGENDAMENTOS, campanhas),
    buscarPorCampanha(COLECAO.INTERACOES_CAMPANHA, campanhas),
  ]);
  return { campanhas, agendamentos, interacoes };
}

const montarResumo = (agendamentos, horarios, agora) =>
  resumirAgendamentos(agendamentos.flat(), horarios, agora);

const montarCampanhas = ({ campanhas, agendamentos, interacoes }, agora) =>
  ordenarPorRecencia(
    campanhas.map((campanha, indice) => ({
      ...descreverCampanha(campanha, agora),
      funil: contarFunil(interacoes[indice], agendamentos[indice]),
    }))
  );

/**
 * Tudo o que o painel mostra, buscado de uma vez.
 * @returns {Promise<{ resumo: object, campanhas: object[], atualizadoEm: string } | null>}
 *   null se quem pede não é hemocentro
 */
export async function carregarPainel(hemocentro, agora = new Date()) {
  if (!ehHemocentro(hemocentro)) return null;

  const [dados, horarios] = await Promise.all([
    carregarCampanhas(hemocentro),
    db.find(COLECAO.HORARIOS_DISPONIVEIS, { hemocentroId: hemocentro._id }),
  ]);

  return {
    resumo: montarResumo(dados.agendamentos, horarios, agora),
    campanhas: montarCampanhas(dados, agora),
    atualizadoEm: agora.toISOString(),
  };
}

/**
 * Os quatro cartões do topo: agendados hoje, esperando confirmação, doações concluídas no mês e
 * horários livres na semana (as regras exatas estão em utils/painel.js, resumirAgendamentos).
 * @returns {Promise<{ agendadosHoje, aguardandoConfirmacao, concluidosNoMes, horariosLivresNaSemana } | null>}
 */
export async function resumirDia(hemocentro, agora = new Date()) {
  if (!ehHemocentro(hemocentro)) return null;

  const [{ agendamentos }, horarios] = await Promise.all([
    carregarCampanhas(hemocentro),
    db.find(COLECAO.HORARIOS_DISPONIVEIS, { hemocentroId: hemocentro._id }),
  ]);
  return montarResumo(agendamentos, horarios, agora);
}

/**
 * O funil de UMA campanha: visualizações → interesses → agendamentos → doações concluídas.
 * @returns {Promise<{ campanhaId, visualizacoes, interesses, agendamentos, concluidos, atualizadoEm } | null>}
 *   null se a campanha não existe ou não é deste hemocentro (quem não é dono não vê os números)
 */
export async function funilDaCampanha(campanhaId, hemocentro, agora = new Date()) {
  if (!ehHemocentro(hemocentro) || !campanhaId) return null;

  const campanha = await db.findOne(COLECAO.CAMPANHAS, { _id: campanhaId });
  if (!podeEditarCampanha(campanha, hemocentro)) return null;

  const [agendamentos, interacoes] = await Promise.all([
    db.find(COLECAO.AGENDAMENTOS, { campanhaId }),
    db.find(COLECAO.INTERACOES_CAMPANHA, { campanhaId }),
  ]);

  return { campanhaId, ...contarFunil(interacoes, agendamentos), atualizadoEm: agora.toISOString() };
}

/**
 * As campanhas do hemocentro (ativas, agendadas e encerradas), da mais recente para a mais antiga,
 * cada uma com status, prioridade, prazo e o `funil` com os quatro números.
 * @returns {Promise<object[]>}  vazia se quem pede não é hemocentro
 */
export async function listarCampanhasComNumeros(hemocentro, agora = new Date()) {
  if (!ehHemocentro(hemocentro)) return [];
  return montarCampanhas(await carregarCampanhas(hemocentro), agora);
}
