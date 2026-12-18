// Regras de apresentação das campanhas (tela "Ver campanhas"): status, prioridade, prazo,
// título, ordem da lista e quem pode ver o quê.
// Funções puras: recebem a campanha como está no banco e o "agora", e não mexem em nada.
//
// POR QUE STATUS E PRIORIDADE NÃO ESTÃO NO BANCO
//   O planejamento da Sprint 1 trouxe `status` e `prioridade` na campanha, mas o grupo ainda não
//   definiu os valores (README de features/campanhas). Enquanto isso eles são CALCULADOS aqui a
//   partir de dataInicio e dataTermino, que já estão na documentação. Assim a campanha guardada
//   continua igual à Documentação de Estrutura de Dados e os dois nunca ficam desatualizados.
//   Se o grupo decidir guardar os campos, só `descreverCampanha` muda.
//   Por não fazerem parte da documentação, estes valores ficam aqui e não em constants/enums.js.

import { PERFIL, rotuloTipoSanguineo } from "../constants/enums";

export const STATUS_CAMPANHA = Object.freeze({
  AGENDADA: "AGENDADA", // ainda não começou
  ATIVA: "ATIVA",
  ENCERRADA: "ENCERRADA",
});

export const ROTULO_STATUS_CAMPANHA = Object.freeze({
  AGENDADA: "Agendada",
  ATIVA: "Ativa",
  ENCERRADA: "Encerrada",
});

export const PRIORIDADE_CAMPANHA = Object.freeze({
  CRITICA: "CRITICA",
  ALTA: "ALTA",
  MEDIA: "MEDIA",
});

export const ROTULO_PRIORIDADE = Object.freeze({
  CRITICA: "Crítica",
  ALTA: "Alta",
  MEDIA: "Média",
});

// Quanto menos tempo falta, mais urgente. Os limites aparecem explicados no formulário de campanha.
export const LIMITE_CRITICA_HORAS = 72;
export const LIMITE_ALTA_HORAS = 168;

const MS_POR_HORA = 36e5;
const ORDEM_PRIORIDADE = [PRIORIDADE_CAMPANHA.CRITICA, PRIORIDADE_CAMPANHA.ALTA, PRIORIDADE_CAMPANHA.MEDIA];
const ORDEM_STATUS = [STATUS_CAMPANHA.ATIVA, STATUS_CAMPANHA.AGENDADA, STATUS_CAMPANHA.ENCERRADA];

const emMs = (data) => new Date(data).getTime();

export function statusDaCampanha(campanha, agora = new Date()) {
  if (agora.getTime() < emMs(campanha.dataInicio)) return STATUS_CAMPANHA.AGENDADA;
  if (agora.getTime() >= emMs(campanha.dataTermino)) return STATUS_CAMPANHA.ENCERRADA;
  return STATUS_CAMPANHA.ATIVA;
}

/** Horas (arredondadas para cima) que faltam para o fim da campanha; 0 se já acabou. */
export function horasRestantes(campanha, agora = new Date()) {
  const ms = emMs(campanha.dataTermino) - agora.getTime();
  return ms <= 0 ? 0 : Math.ceil(ms / MS_POR_HORA);
}

export function prioridadePorHoras(horas) {
  if (horas <= LIMITE_CRITICA_HORAS) return PRIORIDADE_CAMPANHA.CRITICA;
  if (horas <= LIMITE_ALTA_HORAS) return PRIORIDADE_CAMPANHA.ALTA;
  return PRIORIDADE_CAMPANHA.MEDIA;
}

// "1 hora", "48 horas", "5 dias": até 48 h conta em horas, depois em dias
function formatarDuracao(horas) {
  if (horas <= 48) return `${horas} ${horas === 1 ? "hora" : "horas"}`;
  return `${Math.ceil(horas / 24)} dias`;
}

const formatarDia = (data) =>
  new Date(data).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

/**
 * O texto do "prazo" muda conforme o status: tempo que falta, quando começa ou quando acabou.
 * @returns {{ rotulo: string, valor: string }}  ex.: { rotulo: "Prazo", valor: "48 horas" }
 */
export function descreverPrazo(campanha, agora = new Date()) {
  const status = statusDaCampanha(campanha, agora);

  if (status === STATUS_CAMPANHA.ENCERRADA) {
    return { rotulo: "Encerrada em", valor: formatarDia(campanha.dataTermino) };
  }
  if (status === STATUS_CAMPANHA.AGENDADA) {
    const horas = Math.ceil((emMs(campanha.dataInicio) - agora.getTime()) / MS_POR_HORA);
    return { rotulo: "Começa em", valor: formatarDuracao(horas) };
  }
  return { rotulo: "Prazo", valor: formatarDuracao(horasRestantes(campanha, agora)) };
}

/** Campanha do banco + status, prioridade (só para campanha ativa) e prazo já calculados. */
export function descreverCampanha(campanha, agora = new Date()) {
  const status = statusDaCampanha(campanha, agora);
  return {
    ...campanha,
    status,
    prioridade:
      status === STATUS_CAMPANHA.ATIVA ? prioridadePorHoras(horasRestantes(campanha, agora)) : null,
    prazo: descreverPrazo(campanha, agora),
  };
}

/** Rótulos de tela dos tipos aceitos: ["O_NEGATIVO", "A_POSITIVO"] → ["O−", "A+"]. */
export function rotulosDosTipos(tipos = []) {
  return tipos.map(rotuloTipoSanguineo).filter(Boolean);
}

/** `nomeCampanha` (campo do planejamento) ou, se a campanha não tiver, um título montado dos tipos. */
export function tituloDaCampanha(campanha) {
  const nome = campanha.nomeCampanha?.trim();
  if (nome) return nome;
  const rotulos = rotulosDosTipos(campanha.tiposSanguineosAceitos);
  return rotulos.length > 0 ? `Campanha de doação de sangue ${rotulos.join(", ")}` : "Campanha de doação de sangue";
}

/**
 * Ordem da lista (campanhas já descritas por `descreverCampanha`):
 *   1. ativas, depois agendadas, depois encerradas;
 *   2. ativas: prioridade (crítica primeiro) → mais perto → termina antes;
 *   3. agendadas: começa antes; encerradas: terminou há menos tempo.
 * `distancias` é { [idDaCampanha]: km }; campanha sem distância vai depois das que têm.
 */
export function ordenarCampanhas(campanhas, distancias = {}) {
  const distanciaDe = (campanha) => distancias[campanha._id] ?? Infinity;

  return [...campanhas].sort((a, b) => {
    const porStatus = ORDEM_STATUS.indexOf(a.status) - ORDEM_STATUS.indexOf(b.status);
    if (porStatus !== 0) return porStatus;

    if (a.status === STATUS_CAMPANHA.AGENDADA) return emMs(a.dataInicio) - emMs(b.dataInicio);
    if (a.status === STATUS_CAMPANHA.ENCERRADA) return emMs(b.dataTermino) - emMs(a.dataTermino);

    const porPrioridade = ORDEM_PRIORIDADE.indexOf(a.prioridade) - ORDEM_PRIORIDADE.indexOf(b.prioridade);
    if (porPrioridade !== 0) return porPrioridade;

    const distanciaA = distanciaDe(a);
    const distanciaB = distanciaDe(b);
    if (distanciaA !== distanciaB) return distanciaA < distanciaB ? -1 : 1;

    return emMs(a.dataTermino) - emMs(b.dataTermino);
  });
}

const ehHemocentroDono = (campanha, usuario) =>
  usuario?.perfil === PERFIL.HEMOCENTRO && campanha.hemocentroId === usuario._id;

/**
 * Quem pode abrir a tela de detalhes:
 * doador vê qualquer campanha (inclusive pelo link compartilhado); hemocentro só as suas.
 */
export function podeVerCampanha(campanha, usuario) {
  if (usuario?.perfil === PERFIL.DOADOR) return true;
  return ehHemocentroDono(campanha, usuario);
}

/**
 * Quem vê a campanha na LISTA:
 * doador vê as ativas de todos os hemocentros; hemocentro vê todas as suas (status e histórico).
 * @param {object} campanha já descrita por `descreverCampanha`
 */
export function apareceNaLista(campanha, usuario) {
  if (usuario?.perfil === PERFIL.DOADOR) return campanha.status === STATUS_CAMPANHA.ATIVA;
  return ehHemocentroDono(campanha, usuario);
}

/** Editar e excluir (Gabriel Aguiar): só o hemocentro dono da campanha. */
export function podeEditarCampanha(campanha, usuario) {
  return Boolean(campanha) && ehHemocentroDono(campanha, usuario);
}

// ---------------------------------------------------------------------------
// Filtrar campanhas (Gabriel Aguiar, artefato "Filtrar Campanhas")
// ---------------------------------------------------------------------------

export const FILTROS_VAZIOS = Object.freeze({ tipos: [], prioridades: [], status: [] });

/**
 * Filtra a lista (campanhas já descritas por `descreverCampanha`).
 * Dentro de um grupo vale QUALQUER opção marcada (O− ou A−); entre grupos valem TODOS
 * (O− e prioridade crítica). Grupo vazio não filtra nada.
 *
 * @param {{ tipos?: string[], prioridades?: string[], status?: string[] }} filtros
 *   tipos: enums de TIPO_SANGUINEO; a campanha passa se aceita pelo menos um deles
 */
export function filtrarCampanhas(campanhas, filtros = FILTROS_VAZIOS) {
  const { tipos = [], prioridades = [], status = [] } = filtros;

  return campanhas.filter(
    (campanha) =>
      (tipos.length === 0 || campanha.tiposSanguineosAceitos?.some((tipo) => tipos.includes(tipo))) &&
      (prioridades.length === 0 || prioridades.includes(campanha.prioridade)) &&
      (status.length === 0 || status.includes(campanha.status))
  );
}

/** Quantas opções estão marcadas (aparece no botão: "Filtrar · 2"). */
export function contarFiltrosAtivos(filtros = FILTROS_VAZIOS) {
  return (filtros.tipos?.length ?? 0) + (filtros.prioridades?.length ?? 0) + (filtros.status?.length ?? 0);
}
