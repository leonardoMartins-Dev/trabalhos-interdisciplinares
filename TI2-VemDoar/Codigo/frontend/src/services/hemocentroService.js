/**
 * ============================================================================
 * SERVICE DE HEMOCENTROS
 * ============================================================================
 *
 * O QUE ESTA SERVICE FAZ
 *   Valida cadastros, cria a conta de acesso separada e administra os perfis de
 *   hemocentros. As telas chamam estas funções; somente esta service acessa o db.
 *
 * FUNÇÕES
 *   cadastrarHemocentro(dados)      valida e cria conta e perfil
 *   buscarHemocentroPorEmail(email) localiza o perfil sem credenciais
 *   buscarHemocentroPorId(id)       localiza o perfil pelo identificador
 *   listarHemocentrosPublicos()     lista dados públicos para os doadores
 *
 *   Sprint 3, artefato 7 (dados e equipe). `usuario` é o hemocentro logado (useAuth):
 *   atualizarDadosHemocentro(dados, usuario)        telefone, endereço e local de coleta
 *   adicionarFuncionario(dados, usuario)            novo funcionário ou enfermeiro
 *   removerFuncionario(registro, usuario, agora)    tira da equipe (regra dos horários)
 *
 *   Cada hemocentro só altera o próprio cadastro: o _id vem sempre do usuário logado.
 *   Respostas: { ok: true, ... } ou { ok: false, erros: { campo: "mensagem" } }.
 *   No MongoDB, o ACL do RESTHeart só aceita PATCH em nome, telefone, endereco,
 *   localColeta e funcionarios (Codigo/restheart/acl.json).
 *
 * CONTA E SENHA
 *   A senha é enviada somente para users no RESTHeart, onde o servidor guarda o hash
 *   bcrypt. O documento de hemocentro não contém senha. E-mail e CNPJ são protegidos
 *   por índices únicos e conflitos 409 são traduzidos para erros dos campos.
 */
import db from "./db";
import { CARGO_FUNCIONARIO, COLECAO, PERFIL, STATUS_AGENDAMENTO } from "../constants/enums";
import { gerarObjectId } from "./db/objectId";
import { diaDeHoje } from "../utils/horarios";
import { formatarTelefone } from "../utils/mascaras";
import {
  lerDataBR,
  limparCnpj,
  normalizarEmail,
  normalizarNome,
  normalizarRegistro,
  validarCadastroHemocentro,
  validarDadosHemocentro,
  validarFuncionario,
} from "../utils/validacoes";

const removerSenha = (hemocentro) => {
  if (!hemocentro) {
    return null;
  }
  const { senhaHash: _senhaHash, ...publico } = hemocentro;
  return publico;
};

/** Localiza o perfil pelo e-mail normalizado, sem retornar credenciais. */
export async function buscarHemocentroPorEmail(email) {
  return db.findOne(COLECAO.HEMOCENTROS, { email: normalizarEmail(email) });
}

/** Localiza o perfil pelo identificador e remove qualquer campo sensível. */
export async function buscarHemocentroPorId(id) {
  return removerSenha(await db.findOne(COLECAO.HEMOCENTROS, { _id: id }));
}

/** Lista somente os dados necessários para a busca pública de hemocentros. */
export async function listarHemocentrosPublicos() {
  const hemocentros = await db.find(COLECAO.HEMOCENTROS);
  return hemocentros.map(({ _id, nome, endereco, telefone, localColeta }) => ({
    _id,
    nome,
    endereco,
    telefone,
    localColeta,
  }));
}

/** Valida os dados e cria a conta de acesso e o perfil institucional. */
export async function cadastrarHemocentro(dados) {
  const erros = validarCadastroHemocentro(dados);
  if (Object.keys(erros).length > 0) {
    return { ok: false, erros };
  }

  const novoHemocentro = {
    nome: normalizarNome(dados.nome),
    cnpj: limparCnpj(dados.cnpj),
    email: normalizarEmail(dados.email),
    telefone: null,
    endereco: normalizarNome(dados.endereco),
    localColeta: null,
    funcionarios: [],
  };

  const perfilId = gerarObjectId();
  const resultado = await db.cadastrarConta(
    {
      email: novoHemocentro.email,
      senha: dados.senha,
      papel: PERFIL.HEMOCENTRO,
      perfilId,
      cnpj: novoHemocentro.cnpj,
    },
    COLECAO.HEMOCENTROS,
    novoHemocentro
  );
  if (!resultado.ok) {
    const mensagens = {
      email: "Este e-mail já está cadastrado. Entre pela aba Login.",
      cnpj: "Já existe um hemocentro com este CNPJ.",
      geral: "Não foi possível criar a conta. Confira os dados e tente novamente.",
    };
    return { ok: false, erros: { [resultado.campo]: mensagens[resultado.campo] } };
  }
  return { ok: true, hemocentro: removerSenha(resultado.documento) };
}

// ---------------------------------------------------------------------------
// Dados e equipe (Sprint 3, artefato 7 · João Pedro)
// ---------------------------------------------------------------------------

const ERRO_SEM_PERMISSAO = {
  ok: false,
  erros: { geral: "Entre como hemocentro para alterar os dados e a equipe." },
};

/** O cadastro do hemocentro logado, ou null se quem chamou não é hemocentro. */
async function cadastroDoUsuario(usuario) {
  if (usuario?.perfil !== PERFIL.HEMOCENTRO || !usuario._id) return null;
  return db.findOne(COLECAO.HEMOCENTROS, { _id: usuario._id });
}

/**
 * Atualiza telefone, endereço e local de coleta. Grava só o que mudou (PATCH).
 *
 * @param {object} dados  { telefone, endereco, localColeta } como estão no formulário
 * @returns {Promise<{ ok: true, hemocentro: object, alterados: string[] } | { ok: false, erros: object }>}
 */
export async function atualizarDadosHemocentro(dados, usuario) {
  const cadastro = await cadastroDoUsuario(usuario);
  if (!cadastro) return ERRO_SEM_PERMISSAO;

  const erros = validarDadosHemocentro(dados);
  if (Object.keys(erros).length > 0) return { ok: false, erros };

  const novos = {
    telefone: formatarTelefone(dados.telefone),
    endereco: normalizarNome(dados.endereco),
    localColeta: normalizarNome(dados.localColeta),
  };
  const alterados = Object.keys(novos).filter((campo) => novos[campo] !== cadastro[campo]);
  if (alterados.length === 0) {
    return { ok: true, hemocentro: removerSenha(cadastro), alterados };
  }

  const campos = Object.fromEntries(alterados.map((campo) => [campo, novos[campo]]));
  const salvo = await db.updateOne(COLECAO.HEMOCENTROS, cadastro._id, campos);
  if (!salvo) return { ok: false, erros: { geral: "Não foi possível salvar. Tente de novo." } };

  return { ok: true, hemocentro: removerSenha(salvo), alterados };
}

/**
 * Adiciona um funcionário à equipe (fica embutido em hemocentros.funcionarios).
 *
 * @param {object} dados  { nome, dataNascimento: "DD/MM/AAAA", registro, cargo }
 * @returns {Promise<{ ok: true, funcionario: object, funcionarios: object[] } | { ok: false, erros: object }>}
 */
export async function adicionarFuncionario(dados, usuario, hoje = new Date()) {
  const cadastro = await cadastroDoUsuario(usuario);
  if (!cadastro) return ERRO_SEM_PERMISSAO;

  const existentes = cadastro.funcionarios ?? [];
  const erros = validarFuncionario(dados, { existentes, hoje });
  if (Object.keys(erros).length > 0) return { ok: false, erros };

  const funcionario = {
    nome: normalizarNome(dados.nome),
    dataNascimento: lerDataBR(dados.dataNascimento).toISOString(),
    registro: normalizarRegistro(dados.registro),
    cargo: dados.cargo,
  };
  const funcionarios = [...existentes, funcionario];

  const salvo = await db.updateOne(COLECAO.HEMOCENTROS, cadastro._id, { funcionarios });
  if (!salvo) return { ok: false, erros: { geral: "Não foi possível salvar. Tente de novo." } };

  return { ok: true, funcionario, funcionarios: salvo.funcionarios };
}

const doisDigitos = (numero) => String(numero).padStart(2, "0");

/** O horário ainda não começou? data é o dia à meia-noite UTC; horaInicio, "HH:MM" local. */
function ehFuturo(horario, agora) {
  const dia = horario.data?.slice(0, 10);
  const hoje = diaDeHoje(agora);
  if (!dia || dia < hoje) return false;
  if (dia > hoje) return true;
  const horaAgora = `${doisDigitos(agora.getHours())}:${doisDigitos(agora.getMinutes())}`;
  return horario.horaInicio > horaAgora;
}

const ehAgendamentoAtivo = (agendamento) =>
  agendamento.status === STATUS_AGENDAMENTO.PENDENTE ||
  agendamento.status === STATUS_AGENDAMENTO.CONFIRMADO;

/**
 * Horários do enfermeiro que ainda não aconteceram, separados em livres e reservados.
 * Exportada para a tela poder avisar antes de o hemocentro tentar remover.
 */
export async function contarHorariosFuturos(hemocentroId, registro, agora = new Date()) {
  const horarios = await db.find(COLECAO.HORARIOS_DISPONIVEIS, {
    hemocentroId,
    enfermeiroRegistro: registro,
  });
  const futuros = horarios.filter((horario) => ehFuturo(horario, agora));

  const reservas = await Promise.all(
    futuros.map((horario) => db.find(COLECAO.AGENDAMENTOS, { horarioDisponivelId: horario._id }))
  );
  const reservados = reservas.filter((lista) => lista.some(ehAgendamentoAtivo)).length;

  return { livres: futuros.length - reservados, reservados };
}

const plural = (quantidade, singular, varios) => `${quantidade} ${quantidade === 1 ? singular : varios}`;

/**
 * Tira o funcionário da equipe. Enfermeiro com horários que ainda não aconteceram
 * (livres ou reservados) não pode sair: a mensagem diz quantos são.
 *
 * @param {string} registro  o registro do funcionário, como "COREN-MG 123456"
 * @returns {Promise<{ ok: true, funcionarios: object[] } | { ok: false, erros: object }>}
 */
export async function removerFuncionario(registro, usuario, agora = new Date()) {
  const cadastro = await cadastroDoUsuario(usuario);
  if (!cadastro) return ERRO_SEM_PERMISSAO;

  const alvo = normalizarRegistro(registro);
  const existentes = cadastro.funcionarios ?? [];
  const funcionario = existentes.find((item) => normalizarRegistro(item.registro) === alvo);
  if (!funcionario) {
    return { ok: false, erros: { geral: "Este funcionário não está mais na equipe. Atualize a lista." } };
  }

  if (funcionario.cargo === CARGO_FUNCIONARIO.ENFERMEIRO) {
    const { livres, reservados } = await contarHorariosFuturos(cadastro._id, funcionario.registro, agora);
    if (livres + reservados > 0) {
      const partes = [];
      if (livres > 0) partes.push(plural(livres, "horário livre", "horários livres"));
      if (reservados > 0) partes.push(plural(reservados, "horário reservado", "horários reservados"));
      return {
        ok: false,
        erros: {
          geral:
            `${funcionario.nome} tem ${partes.join(" e ")} nos próximos dias. ` +
            "Remova os horários livres e cancele os agendamentos antes de tirar o enfermeiro da equipe.",
        },
      };
    }
  }

  const funcionarios = existentes.filter((item) => item !== funcionario);
  const salvo = await db.updateOne(COLECAO.HEMOCENTROS, cadastro._id, { funcionarios });
  if (!salvo) return { ok: false, erros: { geral: "Não foi possível salvar. Tente de novo." } };

  return { ok: true, funcionarios: salvo.funcionarios };
}
