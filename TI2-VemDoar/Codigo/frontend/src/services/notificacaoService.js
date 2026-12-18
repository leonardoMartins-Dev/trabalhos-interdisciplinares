/**
 * ============================================================================
 * SERVICE DE NOTIFICAÇÕES · Gabriel Mota · Sprint 3, artefato 2 (Notificações e lembretes)
 * ============================================================================
 *
 * DOADOR (`usuario` é o doador logado; ninguém vê as notificações de outro)
 *   listarNotificacoes(usuario, agora, posicao)  lista calculada na hora, da mais nova para a
 *                                                mais antiga, cada uma com `lida`
 *   marcarComoLidas(usuario, agora)              grava doadores.notificacoesLidasEm = agora
 *
 * DE ONDE VÊM AS NOTIFICAÇÕES (as regras estão em utils/notificacoes.js)
 *   Não existe coleção de notificações. A cada abertura (e a cada 30 segundos com o app aberto,
 *   RNF-01) a lista é montada a partir de:
 *     agendamentos do doador  → lembrete 24 h antes e "Vou comparecer" (RF-11)
 *     campanhas ativas        → campanha crítica ou alta para o tipo do doador (RF-01)
 *     último agendamento CONCLUIDO → "faltam 10 dias" e "já pode doar" (RF-13)
 *   O "Vou comparecer" grava agendamentos.presencaConfirmadaEm pela função confirmarPresenca do
 *   agendamentoService.js.
 *
 * CAMPOS NOVOS (Documentação de Estrutura de Dados, versão 3)
 *   doadores.notificacoesLidasEm      Date, opcional. Lida = criada até essa hora.
 *   agendamentos.presencaConfirmadaEm Date, opcional. Hora em que o doador disse "Vou comparecer".
 *
 * LOCALIZAÇÃO
 *   `posicao` ({ latitude, longitude } ou null) vem da tela. A posição não é salva nem enviada:
 *   só o endereço do hemocentro (dado público) é convertido em coordenada pelo localizacaoService.
 *   Sem posição, o doador recebe só as campanhas críticas compatíveis, sem filtro de distância.
 *
 * O QUE MUDA COM O MONGODB
 *   Nada: só usa db.find, db.findOne e db.updateOne. O ACL do RESTHeart (Codigo/restheart/acl.json)
 *   já deixa o doador fazer PATCH só de notificacoesLidasEm no próprio perfil.
 *   Sem servidor próprio, nada chega com o app fechado: e-mail e push ficam fora do escopo.
 */
import { COLECAO, PERFIL } from "../constants/enums";
import { agendamentoAtivo } from "../utils/agendamentos";
import { descreverCampanha } from "../utils/campanhas";
import { calcularDistanciaKm } from "../utils/distancia";
import { campanhaUrgenteCompativel, montarNotificacoes } from "../utils/notificacoes";
import db from "./db";
import { geocodificarEndereco } from "./localizacaoService";

const ehDoador = (usuario) => usuario?.perfil === PERFIL.DOADOR && Boolean(usuario._id);

// O que a notificação mostra do hemocentro: nada de login nem CNPJ
const resumirHemocentro = (hemocentro) =>
  hemocentro
    ? { nome: hemocentro.nome, endereco: hemocentro.endereco, localColeta: hemocentro.localColeta }
    : null;

// Distância só das campanhas que podem virar aviso (assim não gasta consulta de endereço à toa)
async function calcularDistancias(campanhas, doador, posicao) {
  if (!posicao) return {};

  const candidatas = campanhas.filter((campanha) => campanhaUrgenteCompativel(campanha, doador, 0));
  const distancias = {};
  await Promise.all(
    candidatas.map(async (campanha) => {
      const coordenadas = await geocodificarEndereco(campanha.hemocentro?.endereco);
      const km = calcularDistanciaKm(posicao, coordenadas);
      if (km !== null) distancias[campanha._id] = km;
    })
  );
  return distancias;
}

/**
 * Notificações do doador logado. Hemocentro, visitante ou doador que não existe mais: lista vazia.
 *
 * @param {object} usuario  o usuário da sessão ({ _id, perfil })
 * @param {Date} [agora]    só os testes passam; na aplicação vale o relógio
 * @param {{ latitude: number, longitude: number } | null} [posicao]
 * @returns {Promise<object[]>}  ver montarNotificacoes em utils/notificacoes.js
 */
export async function listarNotificacoes(usuario, agora = new Date(), posicao = null) {
  if (!ehDoador(usuario)) return [];

  const [doador, agendamentos, campanhas, hemocentros] = await Promise.all([
    db.findOne(COLECAO.DOADORES, { _id: usuario._id }),
    db.find(COLECAO.AGENDAMENTOS, { doadorId: usuario._id }),
    db.find(COLECAO.CAMPANHAS),
    db.find(COLECAO.HEMOCENTROS),
  ]);
  if (!doador) return [];

  const hemocentroPorId = new Map(hemocentros.map((hemocentro) => [hemocentro._id, hemocentro]));
  const campanhaPorId = new Map(campanhas.map((campanha) => [campanha._id, campanha]));

  const descritas = campanhas.map((campanha) => ({
    ...descreverCampanha(campanha, agora),
    hemocentro: resumirHemocentro(hemocentroPorId.get(campanha.hemocentroId)),
  }));

  // Só os agendamentos em aberto precisam do local (para o texto do lembrete)
  const comLocal = agendamentos.map((agendamento) => {
    if (!agendamentoAtivo(agendamento.status)) return agendamento;
    const campanha = campanhaPorId.get(agendamento.campanhaId);
    return { ...agendamento, hemocentro: resumirHemocentro(hemocentroPorId.get(campanha?.hemocentroId)) };
  });

  const distancias = await calcularDistancias(descritas, doador, posicao);

  return montarNotificacoes({
    doador,
    agendamentos: comLocal,
    campanhas: descritas,
    distancias,
    agora,
  });
}

/**
 * "Marcar todas como lidas": guarda a hora no doador. O contador zera e continua zerado depois
 * de sair e entrar, porque a hora fica no banco.
 *
 * @returns {Promise<{ ok: true, notificacoesLidasEm: string } | { ok: false, erros: { geral: string } }>}
 */
export async function marcarComoLidas(usuario, agora = new Date()) {
  if (!ehDoador(usuario)) {
    return { ok: false, erros: { geral: "Entre como doador para ver as suas notificações." } };
  }

  const notificacoesLidasEm = agora.toISOString();
  const atualizado = await db.updateOne(COLECAO.DOADORES, usuario._id, { notificacoesLidasEm });
  if (!atualizado) {
    return { ok: false, erros: { geral: "Não encontramos o seu cadastro. Entre de novo." } };
  }
  return { ok: true, notificacoesLidasEm };
}
