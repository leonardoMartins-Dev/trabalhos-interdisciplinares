/**
 * ============================================================================
 * SERVICE DE HORÁRIOS  ·  coleção "horariosDisponiveis"
 * ============================================================================
 *
 * Gabriel Mota, Sprint 2 (artefato 2, Cadastrar horários disponíveis).
 * No diagrama de classes: Enfermeiro.adicionarHorarioDisponivel(horario).
 *
 * O QUE ESTA SERVICE FAZ
 *   É a única parte do código que grava na coleção "horariosDisponiveis".
 *
 *   listarEnfermeiros(hemocentroId)         enfermeiros do hemocentro, para o formulário
 *   adicionarHorarios(dados, hemocentro)    divide o intervalo e salva cada horário
 *   listarHorariosDoDia(hemocentroId, dia)  horários do dia, já com livre ou reservado
 *   resumirHorariosDoMes(id, ano, mes)     contagens de livres e reservados por dia
 *   removerHorario(id, hemocentro)          apaga um horário livre (só o hemocentro dono)
 *
 *   `hemocentro` é o usuário logado (usuario de useAuth).
 *
 * DOCUMENTO SALVO (seção 7 da Documentação de Estrutura de Dados)
 *
 *   {
 *     "_id": "65f1a2b3c4e5f6a7b8c9d020",                 ← gerado pelo banco
 *     "hemocentroId": "65f1a2b3c4e5f6a7b8c9d002",        ← o hemocentro logado
 *     "enfermeiroRegistro": "COREN-MG 123456",           ← hemocentros.funcionarios.registro
 *     "data": "2026-10-28T00:00:00.000Z",                ← o dia, à meia-noite UTC
 *     "horaInicio": "09:00",
 *     "horaTermino": "09:30"
 *   }
 *
 *   "Livre" ou "reservado" NÃO é salvo: reservado = existe agendamento PENDENTE ou CONFIRMADO com
 *   este horarioDisponivelId. Quando o agendamento é cancelado, o horário volta a ficar livre.
 *
 * RESPOSTAS
 *   Funções que gravam devolvem o mesmo formato das outras services:
 *     { ok: true, ... }  ou  { ok: false, erros: { campo: "mensagem" } }
 *   Erros que não são de um campo vêm em `erros.geral`.
 *
 * O QUE MUDA QUANDO O MONGODB FOR LIGADO
 *   Nada nas telas. Duas coisas a ajustar:
 *   1. PERMISSÃO. Hoje quem impede um hemocentro de remover o horário de outro é esta service.
 *      Com o banco, crie a regra no ACL do RESTHeart (só o dono faz POST/DELETE).
 *   2. SOBREPOSIÇÃO. A service confere antes de salvar, mas duas abas salvando ao mesmo tempo
 *      passam pela conferência. Se isso virar problema, a regra precisa ir para o servidor.
 */

import db from "./db";
import { CARGO_FUNCIONARIO, COLECAO, PERFIL, STATUS_AGENDAMENTO } from "../constants/enums";
import {
  abreviarNome,
  diaParaIso,
  gerarHorarios,
  horariosSeSobrepoem,
  ordenarHorarios,
} from "../utils/horarios";
import { validarHorarios } from "../utils/validacoes";

const ERRO_SEM_PERMISSAO = {
  ok: false,
  erros: { geral: "Só o hemocentro que abriu o horário pode removê-lo." },
};
const ERRO_NAO_ENCONTRADO = {
  ok: false,
  erros: { geral: "Este horário não existe mais. Atualize a lista." },
};
const ERRO_RESERVADO = {
  ok: false,
  erros: { geral: "Este horário está reservado. Para liberá-lo, cancele o agendamento." },
};
const ERRO_SEM_LOGIN = {
  ok: false,
  erros: { geral: "Entre como hemocentro para abrir horários." },
};

const ehHemocentro = (usuario) => usuario?.perfil === PERFIL.HEMOCENTRO;

const ehAtivo = (agendamento) =>
  agendamento.status === STATUS_AGENDAMENTO.PENDENTE || agendamento.status === STATUS_AGENDAMENTO.CONFIRMADO;

const enfermeirosDe = (hemocentro) =>
  (hemocentro?.funcionarios ?? []).filter((funcionario) => funcionario.cargo === CARGO_FUNCIONARIO.ENFERMEIRO);

/** Enfermeiros do hemocentro: só nome e registro, que é o que o formulário mostra. */
export async function listarEnfermeiros(hemocentroId) {
  const hemocentro = await db.findOne(COLECAO.HEMOCENTROS, { _id: hemocentroId ?? "" });
  return enfermeirosDe(hemocentro).map(({ nome, registro }) => ({ nome, registro }));
}

/**
 * Divide o intervalo e salva cada horário. O que se sobrepõe a um horário que já existe no mesmo
 * dia não é criado e volta em `ignorados`, para a tela dizer quais foram.
 *
 * @param {object} dados  valores do formulário:
 *   { dia: "2026-10-28", das: "08:00", ate: "12:00", duracao: 30, enfermeiroRegistro: "COREN-MG 123456" }
 * @param {object} hemocentro  o usuário logado
 * @returns {Promise<{ ok: true, criados: object[], ignorados: object[] } | { ok: false, erros: object }>}
 */
export async function adicionarHorarios(dados, hemocentro) {
  if (!ehHemocentro(hemocentro)) return ERRO_SEM_LOGIN;

  const erros = validarHorarios(dados);
  if (Object.keys(erros).length > 0) return { ok: false, erros };

  const cadastro = await db.findOne(COLECAO.HEMOCENTROS, { _id: hemocentro._id });
  if (!cadastro) return ERRO_SEM_LOGIN;

  const enfermeiro = enfermeirosDe(cadastro).find(({ registro }) => registro === dados.enfermeiroRegistro);
  if (!enfermeiro) {
    return { ok: false, erros: { enfermeiroRegistro: "Escolha um enfermeiro deste hemocentro." } };
  }

  const horarios = gerarHorarios(dados.dia, dados.das, dados.ate, dados.duracao);
  const existentes = await db.find(COLECAO.HORARIOS_DISPONIVEIS, {
    hemocentroId: hemocentro._id,
    data: diaParaIso(dados.dia),
  });

  const seSobrepoe = (horario) => existentes.some((existente) => horariosSeSobrepoem(horario, existente));
  const criados = await Promise.all(
    horarios
      .filter((horario) => !seSobrepoe(horario))
      .map((horario) =>
        db.insertOne(COLECAO.HORARIOS_DISPONIVEIS, {
          hemocentroId: hemocentro._id,
          enfermeiroRegistro: enfermeiro.registro,
          ...horario,
        })
      )
  );

  return { ok: true, criados, ignorados: horarios.filter(seSobrepoe) };
}

/**
 * Horários do dia, em ordem, cada um com `reservado` e, se reservado, `doadorNome` abreviado
 * (só o nome: nenhum outro dado do doador chega à tela).
 *
 * @param {string} dia  "2026-10-28"
 */
export async function listarHorariosDoDia(hemocentroId, dia) {
  const data = diaParaIso(dia);
  if (!hemocentroId || !data) return [];

  const [horarios, agendamentos] = await Promise.all([
    db.find(COLECAO.HORARIOS_DISPONIVEIS, { hemocentroId, data }),
    db.find(COLECAO.AGENDAMENTOS, { data }),
  ]);

  const ativoPorHorario = new Map(
    agendamentos.filter(ehAtivo).map((agendamento) => [agendamento.horarioDisponivelId, agendamento])
  );

  const descritos = await Promise.all(
    horarios.map(async (horario) => {
      const agendamento = ativoPorHorario.get(horario._id);
      if (!agendamento) return { ...horario, reservado: false, doadorNome: null };

      const doador = await db.findOne(COLECAO.DOADORES, { _id: agendamento.doadorId });
      return { ...horario, reservado: true, doadorNome: doador ? abreviarNome(doador.nome) : null };
    })
  );

  return ordenarHorarios(descritos);
}

/** Contagens por dia do mês (1–12), sem consultar dados pessoais de doadores. */
export async function resumirHorariosDoMes(hemocentroId, ano, mes) {
  if (
    !hemocentroId || !Number.isInteger(ano) || ano < 1 || ano > 9999 ||
    !Number.isInteger(mes) || mes < 1 || mes > 12
  ) return {};

  const prefixo = `${String(ano).padStart(4, "0")}-${String(mes).padStart(2, "0")}-`;
  const horarios = await db.find(COLECAO.HORARIOS_DISPONIVEIS, { hemocentroId });
  const porDia = new Map();
  for (const horario of horarios) {
    if (!horario.data.startsWith(prefixo)) continue;
    const dia = horario.data.slice(0, 10);
    if (!porDia.has(dia)) porDia.set(dia, []);
    porDia.get(dia).push(horario);
  }

  // Igualdade funciona nos dois bancos; buscamos agendamentos só dos dias com horários.
  const resumos = await Promise.all(
    [...porDia].map(async ([dia, horariosDoDia]) => {
      const agendamentos = await db.find(COLECAO.AGENDAMENTOS, { data: diaParaIso(dia) });
      const idsReservados = new Set(
        agendamentos.filter(ehAtivo).map(({ horarioDisponivelId }) => horarioDisponivelId)
      );
      const reservados = horariosDoDia.filter(({ _id }) => idsReservados.has(_id)).length;
      return [dia, { livres: horariosDoDia.length - reservados, reservados }];
    })
  );
  return Object.fromEntries(resumos);
}

/** Apaga um horário livre. Só o hemocentro dono; horário reservado é recusado. */
export async function removerHorario(id, hemocentro) {
  const horario = await db.findOne(COLECAO.HORARIOS_DISPONIVEIS, { _id: id ?? "" });
  if (!horario) return ERRO_NAO_ENCONTRADO;
  if (!ehHemocentro(hemocentro) || horario.hemocentroId !== hemocentro._id) return ERRO_SEM_PERMISSAO;

  const agendamentos = await db.find(COLECAO.AGENDAMENTOS, { horarioDisponivelId: id });
  if (agendamentos.some(ehAtivo)) return ERRO_RESERVADO;

  const apagou = await db.deleteOne(COLECAO.HORARIOS_DISPONIVEIS, id);
  return apagou ? { ok: true } : ERRO_NAO_ENCONTRADO;
}
