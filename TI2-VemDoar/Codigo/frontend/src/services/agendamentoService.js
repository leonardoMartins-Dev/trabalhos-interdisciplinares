/**
 * ============================================================================
 * SERVICE DE AGENDAMENTOS · coleção "agendamentos"
 * ============================================================================
 *
 * Leonardo Martins Macedo, Sprint 2 (artefato 1, Agendar doação).
 * Henrique, Sprint 2 (artefato 4, Meus agendamentos): as duas últimas funções abaixo.
 *
 * LISTAS
 *   listarDiasDisponiveis(campanhaId)       dias com horários agendáveis
 *   listarHorariosLivres(campanhaId, dia)   horários do dia, com livre/reservado
 *   agendarDoacao(dados, usuario)            valida e grava a reserva
 *
 * DOADOR (Meus agendamentos; `usuario` é o doador logado, só o dono mexe nos seus)
 *   listarAgendamentosDoDoador(doadorId, usuario)  { proximo, historico }, já com a campanha e o
 *                                                   hemocentro de cada agendamento
 *   cancelarAgendamento(id, usuario)                PENDENTE ou CONFIRMADO → CANCELADO, até o horário
 *   confirmarPresenca(id, usuario)                  "Vou comparecer" das notificações (Gabriel Mota,
 *                                                   Sprint 3): grava presencaConfirmadaEm
 *
 * DOCUMENTO SALVO (seção 8 da Documentação de Estrutura de Dados)
 *   { doadorId, campanhaId, horarioDisponivelId, data, horario, status: "PENDENTE" }
 *   `data` e `horario` são cópias do horário disponível. Nenhum dado de perfil vai no documento.
 *
 * RESPOSTAS
 *   A gravação devolve { ok: true, agendamento } ou { ok: false, motivo, erros: { geral } }.
 *
 * CANCELAR PELO DOADOR
 *   Só muda o `status`. Cancelar não grava nada no horário: ele volta a ficar livre porque
 *   "livre" é calculado (só PENDENTE e CONFIRMADO reservam). O agendamento não é apagado: fica no
 *   histórico do doador.
 *
 * O QUE MUDA COM O MONGODB
 *   Criar os índices únicos parciais de `horarioDisponivelId` e `doadorId` para status
 *   PENDENTE/CONFIRMADO (seção 11). Eles fecham a corrida entre reservas simultâneas;
 *   o RESTHeart responde 409 quando uma reserva viola um desses índices.
 */
import {
  COLECAO,
  PERFIL,
  STATUS_AGENDAMENTO,
  TIPO_SANGUINEO,
} from "../constants/enums";
import { STATUS_CAMPANHA, descreverCampanha, tituloDaCampanha } from "../utils/campanhas";
import { agendamentoAtivo, horarioAgendavel } from "../utils/agendamentos";
import { ROTULO_STATUS_AGENDAMENTO, podeMudarStatus } from "../utils/agendados";
import { diaParaIso, ordenarHorarios } from "../utils/horarios";
import { podeCancelarAgendamento, separarAgendamentos } from "../utils/meusAgendamentos";
import db from "./db";
import { ErroBanco } from "./db/erros";

const FALHAS = {
  login: "Entre como doador para agendar.",
  campanha: "Esta campanha não está recebendo agendamentos.",
  horario: "Este horário não está mais disponível. Escolha outro.",
  "ja-agendado": "Você já tem um agendamento em aberto. Só é possível ter um por vez.",
  tipo: "Esta campanha não procura o seu tipo sanguíneo. Veja as outras campanhas ativas.",
  telefone: "Cadastre um telefone no Perfil para agendar: o hemocentro liga para confirmar.",
  // Cancelamento pelo doador (artefato 4)
  sessao: "Entre como doador para cancelar um agendamento.",
  inexistente: "Este agendamento não existe mais. Atualize a página.",
  permissao: "Só o próprio doador pode cancelar o agendamento.",
  passou:
    "O horário deste agendamento já passou, então não dá mais para cancelar por aqui. Fale com o hemocentro.",
};

// `texto` só é passado quando a mensagem depende do caso (ex.: a situação atual do agendamento)
const responderErro = (motivo, texto = FALHAS[motivo]) => ({
  ok: false,
  motivo,
  erros: { geral: texto },
});

const ativo = (agendamento) => agendamentoAtivo(agendamento.status);

const obterCampanhaAtiva = async (id) => {
  if (!id) return null;

  const campanha = await db.findOne(COLECAO.CAMPANHAS, { _id: id });
  return campanha && descreverCampanha(campanha).status === STATUS_CAMPANHA.ATIVA
    ? campanha
    : null;
};

async function horariosReservados() {
  const agendamentos = await db.find(COLECAO.AGENDAMENTOS);
  return new Set(
    agendamentos
      .filter(ativo)
      .map(({ horarioDisponivelId }) => horarioDisponivelId)
  );
}

async function horariosAgendaveis(campanha, filtro = {}) {
  const horarios = await db.find(COLECAO.HORARIOS_DISPONIVEIS, {
    hemocentroId: campanha.hemocentroId,
    ...filtro,
  });
  const agora = new Date();

  return horarios.filter((horario) => horarioAgendavel(horario, campanha, agora));
}

/** Dias com horários que ainda podem ser escolhidos. */
export async function listarDiasDisponiveis(campanhaId) {
  const campanha = await obterCampanhaAtiva(campanhaId);
  if (!campanha) return [];

  const [horarios, reservados] = await Promise.all([
    horariosAgendaveis(campanha),
    horariosReservados(),
  ]);
  const porDia = new Map();

  for (const horario of horarios) {
    const dia = horario.data.slice(0, 10);
    const atual = porDia.get(dia) ?? { total: 0, livres: 0 };
    atual.total += 1;
    if (!reservados.has(horario._id)) atual.livres += 1;
    porDia.set(dia, atual);
  }

  return [...porDia]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([dia, contagem]) => ({
      dia,
      livres: contagem.livres,
      lotado: contagem.livres === 0 && contagem.total > 0,
    }));
}

/** Horários agendáveis do dia, inclusive os reservados para exibi-los indisponíveis. */
export async function listarHorariosLivres(campanhaId, dia) {
  const data = diaParaIso(dia);
  if (!data) return [];

  const campanha = await obterCampanhaAtiva(campanhaId);
  if (!campanha) return [];

  const [horarios, reservados] = await Promise.all([
    horariosAgendaveis(campanha, { data }),
    horariosReservados(),
  ]);

  return ordenarHorarios(horarios).map(({ _id, horaInicio, horaTermino }) => ({
    _id,
    horaInicio,
    horaTermino,
    livre: !reservados.has(_id),
  }));
}

/** Reserva um horário depois de reler e validar os dados atuais do doador. */
export async function agendarDoacao({ campanhaId, horarioDisponivelId } = {}, usuario) {
  if (usuario?.perfil !== PERFIL.DOADOR) return responderErro("login");

  const doador = await db.findOne(COLECAO.DOADORES, { _id: usuario._id });
  if (!doador) return responderErro("login");

  const campanha = await obterCampanhaAtiva(campanhaId);
  if (!campanha) return responderErro("campanha");

  const horario = horarioDisponivelId
    ? await db.findOne(COLECAO.HORARIOS_DISPONIVEIS, { _id: horarioDisponivelId })
    : null;
  const [reservados, agendamentos] = await Promise.all([
    horariosReservados(),
    db.find(COLECAO.AGENDAMENTOS),
  ]);

  if (
    !horario ||
    horario.hemocentroId !== campanha.hemocentroId ||
    reservados.has(horarioDisponivelId) ||
    !horarioAgendavel(horario, campanha)
  ) {
    return responderErro("horario");
  }

  if (agendamentos.some((item) => item.doadorId === doador._id && ativo(item))) {
    return responderErro("ja-agendado");
  }

  if (
    doador.tipoSanguineo !== TIPO_SANGUINEO.DESCONHECIDO &&
    !campanha.tiposSanguineosAceitos.includes(doador.tipoSanguineo)
  ) {
    return responderErro("tipo");
  }

  if (!doador.telefone) return responderErro("telefone");

  let agendamento;
  try {
    agendamento = await db.insertOne(COLECAO.AGENDAMENTOS, {
      doadorId: doador._id,
      campanhaId,
      horarioDisponivelId,
      data: horario.data,
      horario: horario.horaInicio,
      status: STATUS_AGENDAMENTO.PENDENTE,
    });
  } catch (erro) {
    if (erro instanceof ErroBanco && erro.status === 409) {
      if (erro.indice === "horario_ativo_unico") return responderErro("horario");
      if (erro.indice === "doador_ativo_unico") return responderErro("ja-agendado");
    }
    throw erro;
  }

  return { ok: true, agendamento };
}

// O que a tela de "Meus agendamentos" pode mostrar do hemocentro: nada de login nem CNPJ
const resumirHemocentro = (hemocentro) =>
  hemocentro && {
    nome: hemocentro.nome,
    endereco: hemocentro.endereco,
    localColeta: hemocentro.localColeta,
  };

/**
 * Agendamentos do doador para a tela "Meus agendamentos" (Henrique): o que está em aberto e o
 * histórico, do mais recente para o mais antigo. Junta a campanha e o hemocentro de cada um, do
 * mesmo jeito que listarCampanhasVisiveis junta o hemocentro de cada campanha.
 *
 * Só o próprio doador vê os seus: qualquer outro pedido recebe a lista vazia.
 * Campanha apagada depois do agendamento (só acontece com agendamento concluído ou cancelado,
 * seção 10 da Documentação de Estrutura de Dados) vem como `campanha: null`; o hemocentro, nesse
 * caso, é buscado pelo horário reservado.
 *
 * @returns {Promise<{ proximo: object|null, historico: object[] }>}  cada item:
 *   { _id, data, horario, status,
 *     campanha: { _id, nomeCampanha, tiposSanguineosAceitos } | null,
 *     hemocentro: { nome, endereco, localColeta } | null }
 */
export async function listarAgendamentosDoDoador(doadorId, usuario) {
  const vazio = { proximo: null, historico: [] };
  if (usuario?.perfil !== PERFIL.DOADOR || !doadorId || usuario._id !== doadorId) return vazio;

  const [agendamentos, campanhas, hemocentros] = await Promise.all([
    db.find(COLECAO.AGENDAMENTOS, { doadorId }),
    db.find(COLECAO.CAMPANHAS),
    db.find(COLECAO.HEMOCENTROS),
  ]);
  const campanhaPorId = new Map(campanhas.map((campanha) => [campanha._id, campanha]));
  const hemocentroPorId = new Map(hemocentros.map((hemocentro) => [hemocentro._id, hemocentro]));

  const itens = await Promise.all(
    agendamentos.map(async (agendamento) => {
      const campanha = campanhaPorId.get(agendamento.campanhaId) ?? null;
      const horario = campanha
        ? null
        : await db.findOne(COLECAO.HORARIOS_DISPONIVEIS, { _id: agendamento.horarioDisponivelId ?? "" });
      const hemocentro = hemocentroPorId.get(campanha?.hemocentroId ?? horario?.hemocentroId);

      return {
        _id: agendamento._id,
        data: agendamento.data,
        horario: agendamento.horario,
        status: agendamento.status,
        campanha: campanha && {
          _id: campanha._id,
          nomeCampanha: tituloDaCampanha(campanha),
          tiposSanguineosAceitos: campanha.tiposSanguineosAceitos,
        },
        hemocentro: resumirHemocentro(hemocentro) ?? null,
      };
    })
  );

  return separarAgendamentos(itens);
}

/**
 * Cancela o agendamento do próprio doador (Henrique). Regras, conferidas de novo aqui mesmo que a
 * tela já esconda o botão: só o doador dono, só PENDENTE ou CONFIRMADO (a tabela de mudanças de
 * status permitidas), só até o horário marcado.
 *
 * @param {Date} [agora]  só os testes passam; na aplicação vale o relógio
 */
export async function cancelarAgendamento(id, usuario, agora = new Date()) {
  if (usuario?.perfil !== PERFIL.DOADOR) return responderErro("sessao");

  const agendamento = id ? await db.findOne(COLECAO.AGENDAMENTOS, { _id: id }) : null;
  if (!agendamento) return responderErro("inexistente");
  if (agendamento.doadorId !== usuario._id) return responderErro("permissao");

  if (!podeMudarStatus(agendamento.status, STATUS_AGENDAMENTO.CANCELADO)) {
    const situacao = ROTULO_STATUS_AGENDAMENTO[agendamento.status]?.toLowerCase() ?? "encerrado";
    return responderErro("final", `Este agendamento já está ${situacao} e não muda mais.`);
  }
  if (!podeCancelarAgendamento(agendamento, agora)) return responderErro("passou");

  const cancelado = await db.updateOne(COLECAO.AGENDAMENTOS, id, {
    status: STATUS_AGENDAMENTO.CANCELADO,
  });
  if (!cancelado) return responderErro("inexistente");

  return { ok: true, agendamento: cancelado };
}

// ---------------------------------------------------------------------------
// Confirmação de presença pelo doador (Gabriel Mota, Sprint 3, artefato 2: Notificações)
// ---------------------------------------------------------------------------

const FALHAS_PRESENCA = {
  sessao: "Entre como doador para confirmar a presença.",
  inexistente: "Este agendamento não existe mais. Atualize a página.",
  permissao: "Só o próprio doador pode confirmar a presença.",
  passou: "O horário deste agendamento já passou. Se precisar, fale com o hemocentro.",
};

/**
 * "Vou comparecer" (RF-11): o doador avisa que vai, e o hemocentro vê "Presença confirmada" na
 * tela de agendados. Grava só `presencaConfirmadaEm`; o `status` continua com o hemocentro
 * (é ele quem confirma o agendamento depois de ligar para o doador).
 *
 * Regras: só o doador dono, só PENDENTE ou CONFIRMADO, só até o horário marcado. Confirmar de
 * novo não muda nada e responde ok (o botão pode ter sido clicado em duas abas).
 *
 * @param {Date} [agora]  só os testes passam; na aplicação vale o relógio
 * @returns {Promise<{ ok: true, agendamento: object } | { ok: false, motivo: string, erros: { geral: string } }>}
 *   motivo: "sessao" | "inexistente" | "permissao" | "final" | "passou"
 */
export async function confirmarPresenca(id, usuario, agora = new Date()) {
  const recusar = (motivo, texto = FALHAS_PRESENCA[motivo]) => responderErro(motivo, texto);
  if (usuario?.perfil !== PERFIL.DOADOR) return recusar("sessao");

  const agendamento = id ? await db.findOne(COLECAO.AGENDAMENTOS, { _id: id }) : null;
  if (!agendamento) return recusar("inexistente");
  if (agendamento.doadorId !== usuario._id) return recusar("permissao");

  if (!ativo(agendamento)) {
    const situacao = ROTULO_STATUS_AGENDAMENTO[agendamento.status]?.toLowerCase() ?? "encerrado";
    return recusar("final", `Este agendamento está ${situacao}: não há presença para confirmar.`);
  }
  // Mesma regra de horário do cancelamento: vale até o início do horário marcado
  if (!podeCancelarAgendamento(agendamento, agora)) return recusar("passou");
  if (agendamento.presencaConfirmadaEm) return { ok: true, agendamento };

  const confirmado = await db.updateOne(COLECAO.AGENDAMENTOS, id, {
    presencaConfirmadaEm: agora.toISOString(),
  });
  if (!confirmado) return recusar("inexistente");

  return { ok: true, agendamento: confirmado };
}
