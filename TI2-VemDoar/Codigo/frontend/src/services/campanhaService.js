/**
 * ============================================================================
 * SERVICE DE CAMPANHAS  ·  coleção "campanhas"
 * ============================================================================
 *
 * Quem fez cada parte (Sprint 1):
 *   Gabriel Mota    cadastrarCampanha, listarCampanhas        (Cadastrar Campanha)
 *   Henrique        listarCampanhasVisiveis, buscarCampanhaVisivel  (Ver Campanhas)
 *   Gabriel Aguiar  buscarCampanha, atualizarCampanha, excluirCampanha  (Editar e Deletar)
 *   Gabriel Aguiar  registrarInteracao                         (Sprint 3, Painel do hemocentro)
 *
 * O QUE ESTA SERVICE FAZ
 *   É a única parte do código que lê e grava na coleção "campanhas".
 *
 *   listarCampanhas(filtro)                 campanhas como estão no banco (sem cálculo nenhum)
 *   listarCampanhasVisiveis(usuario)        a lista da tela "Campanhas", já com status,
 *                                           prioridade, prazo e o hemocentro de cada uma
 *   buscarCampanhaVisivel(id, usuario)      a tela de detalhes; null se não existe ou se o
 *                                           usuário não pode ver
 *   buscarCampanha(id)                      a campanha como está no banco, ou null
 *   cadastrarCampanha(dados, hemocentroId)  valida e salva uma campanha nova
 *   atualizarCampanha(id, dados, usuario)   valida e salva a edição (só o hemocentro dono)
 *   excluirCampanha(id, usuario)            apaga (só o hemocentro dono)
 *   listarAgendamentosDaCampanha(id)        agendados da campanha, sem os cancelados
 *   interesseRegistradoHoje(campanhaId, usuario) informa se o doador já demonstrou interesse hoje
 *   registrarInteracao(campanhaId, tipo, usuario)
 *                                           conta uma visualização ou um interesse do doador na
 *                                           campanha, no máximo uma por dia (coleção
 *                                           "interacoesCampanha", lida pelo painel do hemocentro)
 *
 * DOCUMENTO SALVO (coleção "campanhas", igual à Documentação de Estrutura de Dados
 * + nomeCampanha, campo do planejamento da Sprint 1)
 *
 *   {
 *     "_id": "65f1a2b3c4e5f6a7b8c9d003",                 ← gerado pelo banco
 *     "hemocentroId": "65f1a2b3c4e5f6a7b8c9d002",        ← quem criou (o hemocentro logado)
 *     "nomeCampanha": "Estoque de O− em nível crítico",
 *     "descricao": "O Hemocentro Central está com falta...",
 *     "dataInicio": "2026-10-24T12:00:00.000Z",          ← ISO/UTC
 *     "dataTermino": "2026-10-27T12:00:00.000Z",
 *     "tiposSanguineosAceitos": ["O_NEGATIVO"]            ← enums TIPO_SANGUINEO
 *   }
 *
 *   status (AGENDADA / ATIVA / ENCERRADA), prioridade e prazo NÃO são salvos: são calculados
 *   pelas datas em utils/campanhas.js, então nunca ficam desatualizados.
 *
 * RESPOSTAS
 *   Funções que gravam devolvem o mesmo formato do doadorService:
 *     { ok: true, campanha }  ou  { ok: false, erros: { campo: "mensagem" } }
 *   Erros que não são de um campo vêm em `erros.geral`.
 *
 * O QUE MUDA QUANDO O MONGODB FOR LIGADO
 *   Nada nas telas. As chamadas viram requisições do RESTHeart:
 *     db.find("campanhas")              →  GET    /campanhas
 *     db.insertOne("campanhas", doc)    →  POST   /campanhas
 *     db.updateOne("campanhas", id, c)  →  PATCH  /campanhas/{id}
 *     db.deleteOne("campanhas", id)     →  DELETE /campanhas/{id}
 *   Duas coisas a ajustar:
 *   1. PERMISSÃO. Hoje quem impede um hemocentro de editar a campanha de outro é esta service.
 *      Com o banco, crie a regra no ACL do RESTHeart (só o dono faz PATCH/DELETE).
 *   2. LISTA DO DOADOR. listarCampanhasVisiveis busca todas as campanhas e filtra aqui. Com
 *      muitas campanhas, filtre no banco: ?filter={"dataTermino":{"$gt":{"$date":"<agora>"}}}
 */

import db from "./db";
import { COLECAO, PERFIL, STATUS_AGENDAMENTO, TIPO_INTERACAO } from "../constants/enums";
import {
  apareceNaLista,
  descreverCampanha,
  ordenarCampanhas,
  podeEditarCampanha,
  podeVerCampanha,
} from "../utils/campanhas";
import { diaDeHoje, diaParaIso } from "../utils/horarios";
import { dataHoraLocalParaIso } from "../utils/mascaras";
import { TIPOS_DE_CAMPANHA, normalizarNome, validarCampanha } from "../utils/validacoes";
import { ErroBanco } from "./db/erros";

const PERFIS_CONHECIDOS = [PERFIL.DOADOR, PERFIL.HEMOCENTRO];

// O que a tela de campanhas pode mostrar do hemocentro: nada de login (email, senhaHash) nem CNPJ
const resumirHemocentro = (hemocentro) =>
  hemocentro && {
    _id: hemocentro._id,
    nome: hemocentro.nome,
    endereco: hemocentro.endereco,
    telefone: hemocentro.telefone,
    localColeta: hemocentro.localColeta,
  };

// Campanha do banco + status/prioridade/prazo + o hemocentro (ou null se ele não existe mais)
const montarCampanha = (campanha, hemocentro, agora) => ({
  ...descreverCampanha(campanha, agora),
  hemocentro: resumirHemocentro(hemocentro) ?? null,
});

// Só os campos que o formulário pode mexer, já limpos e no formato do banco.
// Os tipos ficam sempre na mesma ordem (A+, A−, B+...), não na ordem em que foram clicados.
const documentoDoFormulario = (dados) => ({
  nomeCampanha: normalizarNome(dados.nomeCampanha),
  descricao: dados.descricao.trim(),
  dataInicio: dataHoraLocalParaIso(dados.dataInicio),
  dataTermino: dataHoraLocalParaIso(dados.dataTermino),
  tiposSanguineosAceitos: TIPOS_DE_CAMPANHA.filter((tipo) => dados.tiposSanguineosAceitos.includes(tipo)),
});

const ERRO_SEM_PERMISSAO = {
  ok: false,
  erros: { geral: "Só o hemocentro que criou a campanha pode alterá-la." },
};
const ERRO_NAO_ENCONTRADA = {
  ok: false,
  erros: { geral: "Esta campanha não existe mais. Volte para a lista e atualize a página." },
};

/** Campanhas como estão no banco. `filtro` só compara igualdade: { hemocentroId: "..." }. */
export async function listarCampanhas(filtro = {}) {
  return db.find(COLECAO.CAMPANHAS, filtro);
}

/** A campanha como está no banco, ou null. */
export async function buscarCampanha(id) {
  if (!id) return null;
  return db.findOne(COLECAO.CAMPANHAS, { _id: id });
}

/**
 * Lista da tela "Campanhas" (Henrique).
 *   doador:     as ativas de todos os hemocentros, da mais urgente para a menos urgente
 *   hemocentro: todas as suas (ativas, agendadas e encerradas)
 *   sem login ou perfil desconhecido: lista vazia
 * A distância até cada campanha é somada na tela (useDistancias), porque depende do GPS.
 */
export async function listarCampanhasVisiveis(usuario) {
  if (!PERFIS_CONHECIDOS.includes(usuario?.perfil)) return [];

  const [campanhas, hemocentros] = await Promise.all([
    usuario.perfil === PERFIL.HEMOCENTRO
      ? listarCampanhas({ hemocentroId: usuario._id })
      : listarCampanhas(),
    db.find(COLECAO.HEMOCENTROS),
  ]);

  const agora = new Date();
  const hemocentroPorId = new Map(hemocentros.map((hemocentro) => [hemocentro._id, hemocentro]));

  const visiveis = campanhas
    .map((campanha) => montarCampanha(campanha, hemocentroPorId.get(campanha.hemocentroId), agora))
    .filter((campanha) => apareceNaLista(campanha, usuario));

  return ordenarCampanhas(visiveis);
}

/**
 * Tela de detalhes (Henrique). O doador abre qualquer campanha, até encerrada (o link pode ter
 * sido compartilhado); o hemocentro só abre as suas. null = não existe ou não pode ver.
 */
export async function buscarCampanhaVisivel(id, usuario) {
  if (!PERFIS_CONHECIDOS.includes(usuario?.perfil)) return null;

  const campanha = await buscarCampanha(id);
  if (!campanha || !podeVerCampanha(campanha, usuario)) return null;

  const hemocentro = await db.findOne(COLECAO.HEMOCENTROS, { _id: campanha.hemocentroId });
  return montarCampanha(campanha, hemocentro, new Date());
}

/**
 * Cadastra uma campanha nova (Gabriel Mota).
 *
 * @param {object} dados  valores do formulário:
 *   { nomeCampanha, descricao, dataInicio: "2026-10-26T08:00", dataTermino: "2026-10-30T18:00",
 *     tiposSanguineosAceitos: ["O_NEGATIVO"] }
 * @param {string} hemocentroId  _id do hemocentro logado (usuario._id)
 */
export async function cadastrarCampanha(dados, hemocentroId) {
  const erros = validarCampanha(dados, { criando: true });
  if (Object.keys(erros).length > 0) return { ok: false, erros };

  const hemocentro = await db.findOne(COLECAO.HEMOCENTROS, { _id: hemocentroId ?? "" });
  if (!hemocentro) {
    return { ok: false, erros: { geral: "Entre como hemocentro para criar uma campanha." } };
  }

  const salva = await db.insertOne(COLECAO.CAMPANHAS, {
    hemocentroId,
    ...documentoDoFormulario(dados),
  });
  return { ok: true, campanha: montarCampanha(salva, hemocentro, new Date()) };
}

/**
 * Salva a edição (Gabriel Aguiar). Só o hemocentro dono altera; _id e hemocentroId nunca mudam.
 * @param {object} dados  os mesmos campos do cadastro
 */
export async function atualizarCampanha(id, dados, usuario) {
  const atual = await buscarCampanha(id);
  if (!atual) return ERRO_NAO_ENCONTRADA;
  if (!podeEditarCampanha(atual, usuario)) return ERRO_SEM_PERMISSAO;

  const erros = validarCampanha(dados);
  if (Object.keys(erros).length > 0) return { ok: false, erros };

  const atualizada = await db.updateOne(COLECAO.CAMPANHAS, id, documentoDoFormulario(dados));
  if (!atualizada) return ERRO_NAO_ENCONTRADA;

  const hemocentro = await db.findOne(COLECAO.HEMOCENTROS, { _id: atualizada.hemocentroId });
  return { ok: true, campanha: montarCampanha(atualizada, hemocentro, new Date()) };
}

/** Apaga a campanha (Gabriel Aguiar). Só o hemocentro dono. */
export async function excluirCampanha(id, usuario) {
  const atual = await buscarCampanha(id);
  if (!atual) return ERRO_NAO_ENCONTRADA;
  if (!podeEditarCampanha(atual, usuario)) return ERRO_SEM_PERMISSAO;

  const apagou = await db.deleteOne(COLECAO.CAMPANHAS, id);
  return apagou ? { ok: true } : ERRO_NAO_ENCONTRADA;
}

/** Agendados da campanha com os dados públicos do doador (Gabriel Aguiar). */
export async function listarAgendamentosDaCampanha(campanhaId) {
  const agendamentos = await db.find(COLECAO.AGENDAMENTOS, { campanhaId });
  const visiveis = agendamentos.filter(
    ({ status }) => status !== STATUS_AGENDAMENTO.CANCELADO
  );
  const itens = await Promise.all(
    visiveis.map(async (agendamento) => {
      const doador = await db.findOne(COLECAO.DOADORES, {
        _id: agendamento.doadorId ?? "",
      });

      return {
        _id: agendamento._id,
        nomeDoador: doador?.nome ?? "Doador",
        tipoSanguineo: doador?.tipoSanguineo ?? null,
        data: agendamento.data,
        horario: agendamento.horario,
      };
    })
  );

  return itens.sort(
    (a, b) => a.data.localeCompare(b.data) || a.horario.localeCompare(b.horario)
  );
}

// ---------------------------------------------------------------------------
// Interações do doador com a campanha (Gabriel Sousa Aguiar, Sprint 3, artefato 3)
// ---------------------------------------------------------------------------

const TIPOS_DE_INTERACAO = Object.values(TIPO_INTERACAO);

// Interações que estão sendo gravadas agora. Duas chamadas iguais ao mesmo tempo (o React em modo
// de desenvolvimento roda o efeito duas vezes; um duplo clique em "Tenho interesse") passam pela
// conferência juntas, então a segunda desiste aqui. Entre abas e navegadores diferentes, quem
// barra a repetição é o índice único do MongoDB.
const gravandoInteracao = new Set();

const interacaoRecusada = (motivo, texto) => ({ ok: false, motivo, erros: { geral: texto } });

/**
 * Conta uma interação do doador com a campanha, para o funil do painel do hemocentro.
 * Vale uma por doador, campanha, tipo e dia: abrir a campanha dez vezes no mesmo dia conta uma
 * visualização. O dia é o de hoje no fuso de quem usa, salvo à meia-noite UTC (como `data` dos
 * agendamentos).
 *
 * Repetir no mesmo dia NÃO é erro: devolve `registrada: false`. As telas chamam isto sem esperar
 * e sem mostrar nada; se falhar, o doador não percebe e a campanha continua abrindo normalmente.
 *
 * @param {string} campanhaId
 * @param {string} tipo     TIPO_INTERACAO.VISUALIZACAO ou INTERESSE
 * @param {object} usuario  o usuário logado; só o doador gera interação
 * @param {Date} [agora]    só os testes passam; na aplicação vale o relógio
 * @returns {Promise<{ ok: true, registrada: boolean, interacao?: object }
 *   | { ok: false, motivo: "permissao" | "tipo" | "inexistente", erros: { geral: string } }>}
 */
export async function registrarInteracao(campanhaId, tipo, usuario, agora = new Date()) {
  if (usuario?.perfil !== PERFIL.DOADOR) {
    return interacaoRecusada("permissao", "Só o doador gera visualizações e interesse em campanhas.");
  }
  if (!TIPOS_DE_INTERACAO.includes(tipo)) {
    return interacaoRecusada("tipo", "Tipo de interação desconhecido.");
  }
  if (!(await buscarCampanha(campanhaId))) {
    return interacaoRecusada("inexistente", ERRO_NAO_ENCONTRADA.erros.geral);
  }

  const interacao = { campanhaId, doadorId: usuario._id, tipo, dia: diaParaIso(diaDeHoje(agora)) };
  const chave = Object.values(interacao).join("|");
  if (gravandoInteracao.has(chave)) return { ok: true, registrada: false };

  gravandoInteracao.add(chave);
  try {
    if (await db.findOne(COLECAO.INTERACOES_CAMPANHA, interacao)) {
      return { ok: true, registrada: false };
    }
    const salva = await db.insertOne(COLECAO.INTERACOES_CAMPANHA, interacao);
    return { ok: true, registrada: true, interacao: salva };
  } catch (falha) {
    // 409: outra aba ou outro aparelho gravou a mesma interação um instante antes
    if (falha instanceof ErroBanco && falha.status === 409) return { ok: true, registrada: false };
    throw falha;
  } finally {
    gravandoInteracao.delete(chave);
  }
}

/** Informa se o interesse desta campanha já foi registrado pelo doador hoje. */
export async function interesseRegistradoHoje(campanhaId, usuario, agora = new Date()) {
  if (usuario?.perfil !== PERFIL.DOADOR || !campanhaId || !usuario._id) return false;

  return Boolean(
    await db.findOne(COLECAO.INTERACOES_CAMPANHA, {
      campanhaId,
      doadorId: usuario._id,
      tipo: TIPO_INTERACAO.INTERESSE,
      dia: diaParaIso(diaDeHoje(agora)),
    })
  );
}
