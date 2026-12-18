// Regras das notificações do doador (Gabriel Mota, Sprint 3, artefato 2: Notificações e lembretes).
// Funções puras: recebem os dados já lidos do banco e o "agora", e não mexem em nada.
// Quem lê o banco e junta tudo é services/notificacaoService.js.
//
// POR QUE AS NOTIFICAÇÕES NÃO SÃO UMA COLEÇÃO
//   Cada notificação é calculada na hora a partir de agendamentos, campanhas e da data da próxima
//   doação. Assim ela nunca fica desatualizada (campanha que acabou some sozinha) e não precisa de
//   servidor próprio para "disparar" nada. O único dado salvo é a hora em que o doador marcou tudo
//   como lido (doadores.notificacoesLidasEm): lida = criada até essa hora.
//
// TIPOS (TIPO_NOTIFICACAO em constants/enums.js)
//   LEMBRETE_AGENDAMENTO  24 horas antes do horário marcado (RF-11)
//   CAMPANHA_URGENTE      campanha crítica ou alta para o tipo do doador, a até 20 km (RF-01)
//   PROXIMA_DOACAO        faltam 10 dias para poder doar de novo (RF-13)
//   PODE_DOAR             já pode doar de novo (RF-13)

import { STATUS_AGENDAMENTO, TIPO_NOTIFICACAO, TIPO_SANGUINEO, rotuloTipoSanguineo } from "../constants/enums";
import { agendamentoAtivo } from "./agendamentos";
import { intervaloEmDias, proximaDataElegivel } from "./proximaDoacao";
import {
  LIMITE_ALTA_HORAS,
  LIMITE_CRITICA_HORAS,
  PRIORIDADE_CAMPANHA,
  STATUS_CAMPANHA,
  rotulosDosTipos,
  tituloDaCampanha,
} from "./campanhas";
import { formatarDistancia } from "./distancia";
import { inicioDoAgendamento } from "./meusAgendamentos";

const MS_POR_MINUTO = 6e4;
const MS_POR_HORA = 36e5;
const MS_POR_DIA = 864e5;

/** O lembrete aparece este tanto de horas antes do horário marcado. */
export const ANTECEDENCIA_LEMBRETE_HORAS = 24;
/** Campanha urgente só notifica quem está até esta distância (quando a distância é conhecida). */
export const RAIO_CAMPANHA_URGENTE_KM = 20;
/** O aviso de "falta pouco para doar de novo" aparece este tanto de dias antes. */
export const AVISO_PROXIMA_DOACAO_DIAS = 10;
/** De quanto em quanto tempo o sino e a tela buscam as notificações de novo (RNF-01). */
export const INTERVALO_ATUALIZACAO_MS = 30_000;

const emMs = (data) => new Date(data).getTime();
const maisRecente = (...datas) => new Date(Math.max(...datas.filter(Number.isFinite)));

/**
 * Hora em que o documento foi criado, lida do próprio ObjectId (os 8 primeiros dígitos são os
 * segundos desde 1970). Serve para um agendamento ou uma campanha criados agora aparecerem como
 * não lidos, mesmo que o doador tenha marcado tudo como lido um pouco antes.
 * Id que não é ObjectId devolve NaN (é ignorado em `maisRecente`).
 */
export function criacaoDoId(id) {
  if (typeof id !== "string" || !/^[\da-f]{24}$/i.test(id)) return Number.NaN;
  return Number.parseInt(id.slice(0, 8), 16) * 1000;
}

// ---------------------------------------------------------------------------
// Próxima doação
// ---------------------------------------------------------------------------

/**
 * Data a partir da qual o doador pode doar de novo. A regra é a do artefato 4 (Henrique,
 * utils/proximaDoacao.js): 60 dias para homens e 90 para mulheres (90 sem o sexo informado) e o
 * limite de doações em 12 meses. Assim o sino, o Início e Meus agendamentos mostram a mesma data.
 *
 * @param {object[]} agendamentos  agendamentos do doador (só os CONCLUIDOS contam)
 * @param {string} [sexo]          doadores.sexo: "MASCULINO" ou "FEMININO"
 * @returns {{ aPartirDe: Date, intervaloDias: number } | null}  aPartirDe à meia-noite local
 */
export function calcularProximaDoacao(agendamentos = [], sexo) {
  const datas = agendamentos
    .filter(({ status }) => status === STATUS_AGENDAMENTO.CONCLUIDO)
    .map(({ data }) => data);
  const dia = proximaDataElegivel(datas, sexo);
  if (!dia) return null;
  return { aPartirDe: new Date(`${dia}T00:00:00`), intervaloDias: intervaloEmDias(sexo) };
}

/** `data` do agendamento CONCLUIDO mais recente, ou null se o doador nunca doou pelo VemDoar. */
export function ultimaDoacao(agendamentos = []) {
  const datas = agendamentos
    .filter(({ status }) => status === STATUS_AGENDAMENTO.CONCLUIDO)
    .map(({ data }) => data)
    .sort();
  return datas.at(-1) ?? null;
}

// ---------------------------------------------------------------------------
// Textos
// ---------------------------------------------------------------------------

const mesmoDia = (a, b) => a.toDateString() === b.toDateString();

/** "hoje" ou "amanhã" (o lembrete só existe nas 24 horas antes, então não passa disso). */
function quandoAcontece(inicio, agora) {
  if (mesmoDia(inicio, agora)) return "hoje";
  if (mesmoDia(inicio, new Date(agora.getTime() + MS_POR_DIA))) return "amanhã";
  return `em ${inicio.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`;
}

/** "Agora há pouco", "Há 5 minutos", "Há 2 horas", "Há 1 dia". */
export function tempoRelativo(criadaEm, agora = new Date()) {
  const ms = Math.max(0, agora.getTime() - emMs(criadaEm));
  if (ms < MS_POR_MINUTO) return "Agora há pouco";
  if (ms < MS_POR_HORA) {
    const minutos = Math.floor(ms / MS_POR_MINUTO);
    return `Há ${minutos} ${minutos === 1 ? "minuto" : "minutos"}`;
  }
  if (ms < MS_POR_DIA) {
    const horas = Math.floor(ms / MS_POR_HORA);
    return `Há ${horas} ${horas === 1 ? "hora" : "horas"}`;
  }
  const dias = Math.floor(ms / MS_POR_DIA);
  return `Há ${dias} ${dias === 1 ? "dia" : "dias"}`;
}

const dataCurta = (data) => new Date(data).toLocaleDateString("pt-BR");

// ---------------------------------------------------------------------------
// Cada tipo de notificação
// ---------------------------------------------------------------------------

/**
 * Lembrete de um agendamento PENDENTE ou CONFIRMADO, nas 24 horas antes do horário.
 * @param {object} agendamento  { _id, data, horario, status, presencaConfirmadaEm?,
 *                                hemocentro?: { nome, localColeta } }
 * @returns {object|null}
 */
export function lembreteDoAgendamento(agendamento, agora = new Date()) {
  if (!agendamentoAtivo(agendamento.status)) return null;

  const inicio = inicioDoAgendamento(agendamento);
  const aparece = inicio.getTime() - ANTECEDENCIA_LEMBRETE_HORAS * MS_POR_HORA;
  if (agora.getTime() < aparece || agora >= inicio) return null;

  const confirmada = Boolean(agendamento.presencaConfirmadaEm);
  const local = [agendamento.hemocentro?.nome, agendamento.hemocentro?.localColeta]
    .filter(Boolean)
    .join(" · ");

  return {
    id: `${TIPO_NOTIFICACAO.LEMBRETE_AGENDAMENTO}:${agendamento._id}`,
    tipo: TIPO_NOTIFICACAO.LEMBRETE_AGENDAMENTO,
    titulo: `Seu agendamento é ${quandoAcontece(inicio, agora)}, às ${agendamento.horario}`,
    texto: [
      local && `${local}.`,
      confirmada
        ? "Você confirmou que vai. Obrigado!"
        : "Confirme que você vai: o hemocentro organiza a equipe com essa resposta.",
    ]
      .filter(Boolean)
      .join(" "),
    agendamentoId: agendamento._id,
    presencaConfirmada: confirmada,
    criadaEm: maisRecente(aparece, criacaoDoId(agendamento._id)).toISOString(),
  };
}

// Desde quando a campanha está na prioridade atual (crítica: 72 h antes do fim; alta: 168 h)
function inicioDaPrioridade(campanha) {
  const limite =
    campanha.prioridade === PRIORIDADE_CAMPANHA.CRITICA ? LIMITE_CRITICA_HORAS : LIMITE_ALTA_HORAS;
  return maisRecente(
    emMs(campanha.dataTermino) - limite * MS_POR_HORA,
    emMs(campanha.dataInicio),
    criacaoDoId(campanha._id)
  );
}

/**
 * A campanha merece aviso para este doador?
 *   - ativa e de prioridade crítica ou alta;
 *   - aceita o tipo do doador (quem ainda não sabe o tipo só recebe as críticas);
 *   - com a distância conhecida: até 20 km; sem ela (sem localização), só as críticas.
 */
export function campanhaUrgenteCompativel(campanha, doador, distanciaKm) {
  if (campanha.status !== STATUS_CAMPANHA.ATIVA) return false;

  const critica = campanha.prioridade === PRIORIDADE_CAMPANHA.CRITICA;
  if (!critica && campanha.prioridade !== PRIORIDADE_CAMPANHA.ALTA) return false;

  const desconhecido = !doador?.tipoSanguineo || doador.tipoSanguineo === TIPO_SANGUINEO.DESCONHECIDO;
  if (desconhecido) {
    if (!critica) return false;
  } else if (!campanha.tiposSanguineosAceitos?.includes(doador.tipoSanguineo)) {
    return false;
  }

  if (Number.isFinite(distanciaKm)) return distanciaKm <= RAIO_CAMPANHA_URGENTE_KM;
  return critica;
}

/**
 * Aviso de campanha urgente.
 * @param {object} campanha  já descrita por descreverCampanha, com `hemocentro: { nome }`
 * @param {object} doador    { tipoSanguineo }
 * @param {number} [distanciaKm]
 */
export function avisoDeCampanha(campanha, doador, distanciaKm) {
  const critica = campanha.prioridade === PRIORIDADE_CAMPANHA.CRITICA;
  const tipos =
    rotuloTipoSanguineo(doador?.tipoSanguineo) && doador.tipoSanguineo !== TIPO_SANGUINEO.DESCONHECIDO
      ? rotuloTipoSanguineo(doador.tipoSanguineo)
      : rotulosDosTipos(campanha.tiposSanguineosAceitos).join(", ");
  const distancia = Number.isFinite(distanciaKm) ? ` a ${formatarDistancia(distanciaKm)} de você` : "";
  const quem = campanha.hemocentro?.nome ?? "O hemocentro";

  return {
    id: `${TIPO_NOTIFICACAO.CAMPANHA_URGENTE}:${campanha._id}:${campanha.prioridade}`,
    tipo: TIPO_NOTIFICACAO.CAMPANHA_URGENTE,
    titulo: `Campanha ${critica ? "crítica" : "urgente"} para ${tipos}${distancia}`,
    texto:
      `${quem} precisa de ${tipos} até ${dataCurta(campanha.dataTermino)}. ` +
      `${tituloDaCampanha(campanha)} · prioridade ${critica ? "crítica" : "alta"}.`,
    campanhaId: campanha._id,
    criadaEm: inicioDaPrioridade(campanha).toISOString(),
  };
}

/**
 * Avisos da próxima doação: "faltam N dias" nos 10 dias antes e "já pode doar" depois.
 * O "já pode doar" não aparece para quem já tem um agendamento em aberto.
 *
 * @param {{ aPartirDe: Date, intervaloDias: number } | null} proxima  de calcularProximaDoacao
 * @param {boolean} temAgendamentoAtivo
 */
export function avisosDaProximaDoacao(proxima, temAgendamentoAtivo, agora = new Date()) {
  if (!proxima) return [];
  const { aPartirDe, intervaloDias } = proxima;
  const dia = aPartirDe.toISOString().slice(0, 10);

  if (agora < aPartirDe) {
    const aviso = aPartirDe.getTime() - AVISO_PROXIMA_DOACAO_DIAS * MS_POR_DIA;
    if (agora.getTime() < aviso) return [];
    const faltam = Math.ceil((aPartirDe.getTime() - agora.getTime()) / MS_POR_DIA);
    return [
      {
        id: `${TIPO_NOTIFICACAO.PROXIMA_DOACAO}:${dia}`,
        tipo: TIPO_NOTIFICACAO.PROXIMA_DOACAO,
        titulo: `Faltam ${faltam} ${faltam === 1 ? "dia" : "dias"} para você poder doar de novo`,
        texto:
          `A partir de ${dataCurta(aPartirDe)} você já pode doar. ` +
          "Vá se preparando: durma bem e beba bastante água.",
        criadaEm: new Date(aviso).toISOString(),
      },
    ];
  }

  if (temAgendamentoAtivo) return [];
  return [
    {
      id: `${TIPO_NOTIFICACAO.PODE_DOAR}:${dia}`,
      tipo: TIPO_NOTIFICACAO.PODE_DOAR,
      titulo: "Você já pode doar de novo",
      texto: `Já passaram ${intervaloDias} dias desde a sua última doação. Escolha uma campanha e agende.`,
      criadaEm: aPartirDe.toISOString(),
    },
  ];
}

// ---------------------------------------------------------------------------
// Lista completa
// ---------------------------------------------------------------------------

/** Lida = criada até a hora em que o doador marcou tudo como lido. */
export const estaLida = (notificacao, lidasEm) =>
  Boolean(lidasEm) && emMs(notificacao.criadaEm) <= emMs(lidasEm);

export const contarNaoLidas = (notificacoes = []) =>
  notificacoes.filter((notificacao) => !notificacao.lida).length;

/** Da mais nova para a mais antiga. */
export const ordenarNotificacoes = (notificacoes) =>
  [...notificacoes].sort((a, b) => emMs(b.criadaEm) - emMs(a.criadaEm));

/**
 * Junta todos os tipos na lista que a tela mostra.
 *
 * @param {object} dados
 *   doador        { tipoSanguineo, sexo?, notificacoesLidasEm? }
 *   agendamentos  todos os agendamentos do doador; os ativos com `hemocentro: { nome, localColeta }`
 *   campanhas     campanhas já descritas por descreverCampanha, com `hemocentro: { nome }`
 *   distancias    { [campanhaId]: km } (vazio quando não há localização)
 *   agora         Date
 * @returns {object[]}  { id, tipo, titulo, texto, criadaEm, lida, agendamentoId?, campanhaId?,
 *                        presencaConfirmada? }, da mais nova para a mais antiga
 */
export function montarNotificacoes({ doador, agendamentos = [], campanhas = [], distancias = {}, agora = new Date() }) {
  const ativos = agendamentos.filter(({ status }) => agendamentoAtivo(status));
  const proxima = calcularProximaDoacao(agendamentos, doador?.sexo);
  const podeDoarAgora = !proxima || agora >= proxima.aPartirDe;

  const lembretes = ativos.map((agendamento) => lembreteDoAgendamento(agendamento, agora)).filter(Boolean);

  // Quem já tem agendamento em aberto ou ainda não pode doar não consegue agendar outra vez:
  // avisar de campanha urgente só geraria frustração.
  const urgentes =
    ativos.length === 0 && podeDoarAgora
      ? campanhas
          .filter((campanha) => campanhaUrgenteCompativel(campanha, doador, distancias[campanha._id]))
          .map((campanha) => avisoDeCampanha(campanha, doador, distancias[campanha._id]))
      : [];

  const proximaDoacao = avisosDaProximaDoacao(proxima, ativos.length > 0, agora);

  return ordenarNotificacoes([...lembretes, ...urgentes, ...proximaDoacao]).map((notificacao) => ({
    ...notificacao,
    lida: estaLida(notificacao, doador?.notificacoesLidasEm),
  }));
}
