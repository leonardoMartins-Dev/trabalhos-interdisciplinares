/**
 * ============================================================================
 * SERVICE DE IMPACTO, PRÓXIMA DOAÇÃO E CONQUISTAS DO DOADOR
 * ============================================================================
 * Henrique, Sprint 3 (artefato 4, Depois da doação). RF-03, RF-14, RF-15 e RNF-09.
 * Lê as coleções doadores, agendamentos, campanhas e hemocentros; não grava nada.
 *
 *   obterImpactoDoDoador(doadorId, usuario, agora)   tudo o que as telas "Meus agendamentos" e
 *                                                    "Conquistas" mostram depois de uma doação
 *
 * O QUE VEM (nada disso é salvo: é calculado dos agendamentos CONCLUIDOS, então a doação que o
 * hemocentro conclui agora já aparece na próxima abertura da tela)
 *   {
 *     totalDoacoes: 3,                         // o `qtdDoacoes` do cadastro (o mesmo do nível)
 *     ultimaDoacao: { data, tipoSanguineo, hemocentro, campanha } | null,
 *     impacto: { doacoesNoMes: 48, mes: "2026-11", pessoasAjudadas: 192, pessoasPorDoacao: 4 } | null,
 *     proximaDoacao: { aPartirDe: "2027-01-04" | null, podeDoar, dias, intervaloDias,
 *                      doacoesRestantesNoAno, limiteAnual, sexo },
 *     conquistas: [{ id, titulo, descricao, conquistada, conquistadaEm, falta }]  // utils/conquistas.js
 *   }
 *
 * DECISÕES
 *   - Impacto (RF-14): o planejamento pedia "doações do mesmo tipo sanguíneo no hemocentro no mês".
 *     O doador só lê o próprio cadastro (ACL do RESTHeart), então o tipo dos outros doadores não
 *     chega aqui. O número é: doações concluídas NO MESMO HEMOCENTRO, de qualquer tipo, no mês da
 *     última doação. Só usa o que o doador já pode ler (agendamentos, campanhas e hemocentros).
 *   - "Pessoas que podem ser ajudadas": até 4 por doação, como na documentação do projeto.
 *   - Doador de emergência: a campanha era de prioridade crítica no dia da doação (a prioridade é
 *     calculada pelo prazo, utils/campanhas.js, e não fica salva).
 *   - A data de cada doação é o dia do agendamento. Doações antigas, de antes do VemDoar, não têm
 *     registro: entram no `totalDoacoes` (e no nível), mas sem data.
 */
import { COLECAO, PERFIL, STATUS_AGENDAMENTO } from "../constants/enums";
import { horasRestantes, prioridadePorHoras, PRIORIDADE_CAMPANHA, tituloDaCampanha } from "../utils/campanhas";
import { calcularConquistas } from "../utils/conquistas";
import {
  diasAte,
  doacoesRestantesNoAno,
  intervaloEmDias,
  limiteAnual,
  podeDoarEm,
  proximaDataElegivel,
} from "../utils/proximaDoacao";
import db from "./db";

export const PESSOAS_POR_DOACAO = 4;

const porDia = (a, b) => String(a.data).localeCompare(String(b.data)) || String(a.horario).localeCompare(String(b.horario));

// A campanha era crítica no dia da doação? (a data salva é o começo desse dia)
const eraEmergencia = (campanha, agendamento) =>
  Boolean(campanha) &&
  prioridadePorHoras(horasRestantes(campanha, new Date(agendamento.data))) === PRIORIDADE_CAMPANHA.CRITICA;

/**
 * @param {string} doadorId
 * @param {object} usuario  o doador logado: só ele vê os próprios dados
 * @param {Date} [agora]    só os testes passam; na aplicação vale o relógio
 * @returns {Promise<object|null>}  null se não for o próprio doador ou se o cadastro não existir
 */
export async function obterImpactoDoDoador(doadorId, usuario, agora = new Date()) {
  if (usuario?.perfil !== PERFIL.DOADOR || !doadorId || usuario._id !== doadorId) return null;

  const doador = await db.findOne(COLECAO.DOADORES, { _id: doadorId });
  if (!doador) return null;

  const [concluidos, campanhas, hemocentros] = await Promise.all([
    db.find(COLECAO.AGENDAMENTOS, { status: STATUS_AGENDAMENTO.CONCLUIDO }),
    db.find(COLECAO.CAMPANHAS),
    db.find(COLECAO.HEMOCENTROS),
  ]);
  const campanhaPorId = new Map(campanhas.map((campanha) => [campanha._id, campanha]));
  const hemocentroPorId = new Map(hemocentros.map((hemocentro) => [hemocentro._id, hemocentro]));

  const minhas = concluidos.filter((agendamento) => agendamento.doadorId === doadorId).sort(porDia);
  const totalDoacoes = doador.qtdDoacoes ?? minhas.length;

  const conquistas = calcularConquistas(
    minhas.map((agendamento) => ({
      data: agendamento.data,
      emergencia: eraEmergencia(campanhaPorId.get(agendamento.campanhaId), agendamento),
    })),
    totalDoacoes
  );

  const datas = minhas.map(({ data }) => data);
  const aPartirDe = proximaDataElegivel(datas, doador.sexo);
  const proximaDoacao = {
    aPartirDe,
    podeDoar: podeDoarEm(aPartirDe, agora),
    dias: diasAte(aPartirDe, agora),
    intervaloDias: intervaloEmDias(doador.sexo),
    doacoesRestantesNoAno: doacoesRestantesNoAno(datas, doador.sexo, agora),
    limiteAnual: limiteAnual(doador.sexo),
    sexo: doador.sexo ?? null,
  };

  const ultima = minhas.at(-1);
  if (!ultima) return { totalDoacoes, ultimaDoacao: null, impacto: null, proximaDoacao, conquistas };

  // O hemocentro da doação vem da campanha; se ela foi apagada, do horário que foi reservado
  const campanha = campanhaPorId.get(ultima.campanhaId) ?? null;
  const horario = campanha
    ? null
    : await db.findOne(COLECAO.HORARIOS_DISPONIVEIS, { _id: ultima.horarioDisponivelId ?? "" });
  const hemocentroId = campanha?.hemocentroId ?? horario?.hemocentroId ?? null;

  const mes = String(ultima.data).slice(0, 7);
  const doacoesNoMes = hemocentroId
    ? concluidos.filter(
        (agendamento) =>
          String(agendamento.data).slice(0, 7) === mes &&
          (agendamento._id === ultima._id ||
            campanhaPorId.get(agendamento.campanhaId)?.hemocentroId === hemocentroId)
      ).length
    : 0;

  return {
    totalDoacoes,
    ultimaDoacao: {
      data: ultima.data,
      tipoSanguineo: doador.tipoSanguineo,
      hemocentro: hemocentroPorId.get(hemocentroId)?.nome ?? null,
      campanha: campanha ? tituloDaCampanha(campanha) : null,
    },
    impacto: hemocentroId
      ? {
          doacoesNoMes,
          mes,
          pessoasAjudadas: doacoesNoMes * PESSOAS_POR_DOACAO,
          pessoasPorDoacao: PESSOAS_POR_DOACAO,
        }
      : null,
    proximaDoacao,
    conquistas,
  };
}
