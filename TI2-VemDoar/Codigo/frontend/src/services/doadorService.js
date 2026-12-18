/**
 * ============================================================================
 * SERVICE DE DOADORES  ·  Leonardo Martins  ·  RF 2 – Cadastro de Usuários (Doador)
 * ============================================================================
 *
 * O QUE ESTA SERVICE FAZ
 *   Valida cadastros, cria a conta de acesso e administra os perfis de doadores.
 *   As telas chamam estas funções; somente esta service acessa a coleção doadores.
 *
 * FUNÇÕES
 *   cadastrarDoador(dados)      valida e cria a conta e o perfil
 *   buscarDoadorPorEmail(email) localiza o perfil pelo e-mail, sem credenciais
 *   buscarDoadorPorId(id)       localiza o perfil pelo identificador
 *   atualizarPerfil(id, dados, usuario) atualiza os campos permitidos do próprio perfil
 *
 * DOCUMENTO SALVO (coleção doadores)
 *   {
 *     "_id": "65f1a2b3c4e5f6a7b8c9d005",
 *     "nome": "Maria da Silva",
 *     "cpf": "12345678909",
 *     "dataNascimento": "1998-03-21T00:00:00.000Z",
 *     "email": "maria@email.com",
 *     "telefone": null,
 *     "tipoSanguineo": "O_NEGATIVO",
 *     "pesoMenor50kg": null,
 *     "sexo": "MASCULINO",          // opcional (Perfil); sem ele vale a regra mais cuidadosa
 *     "rank": "INICIANTE",
 *     "qtdDoacoes": 0
 *   }
 *   "Confirmar senha" é usado só na validação do formulário; não é armazenado.
 *
 * CONTA E SENHA
 *   A senha é enviada somente para a coleção users do RESTHeart; o servidor gera e guarda
 *   o hash bcrypt. O perfil na coleção doadores não tem senha. E-mail e CPF repetidos
 *   são barrados pelos índices únicos: uma resposta 409 informa o nome do índice e o
 *   campo que já está em uso.
 */

import db from "./db";
import { gerarObjectId } from "./db/objectId";
import { COLECAO, PERFIL, RANK_DOADOR } from "../constants/enums";
import { formatarTelefone, somenteDigitos } from "../utils/mascaras";
import {
  lerDataBR,
  normalizarEmail,
  normalizarNome,
  validarCadastroDoador,
  validarPerfil,
} from "../utils/validacoes";

// O que a tela recebe nunca inclui o hash da senha
const removerSenha = (doador) => {
  if (!doador) {
    return null;
  }
  const { senhaHash: _senhaHash, ...publico } = doador;
  return publico;
};

/** Localiza o perfil pelo e-mail. Credenciais ficam separadas na conta de autenticação. */
export async function buscarDoadorPorEmail(email) {
  return db.findOne(COLECAO.DOADORES, { email: normalizarEmail(email) });
}

/** Doador sem a senha, para exibir na tela. */
export async function buscarDoadorPorId(id) {
  return removerSenha(await db.findOne(COLECAO.DOADORES, { _id: id }));
}

/**
 * Cadastra um doador novo.
 *
 * @param {object} dados  valores do formulário, como o usuário digitou:
 *   { nome, cpf: "529.982.247-25", email, dataNascimento: "21/03/1998",
 *     tipoSanguineo: "O_NEGATIVO", senha, confirmarSenha }
 *
 * @returns {Promise<{ ok: true, doador: object } | { ok: false, erros: object }>}
 *   Em caso de erro, `erros` tem uma mensagem por campo: { email: "Este e-mail..." },
 *   no mesmo formato que o formulário usa para mostrar o erro embaixo do campo.
 */
export async function cadastrarDoador(dados) {
  // 1. Mesmas regras do formulário (nunca confie só na validação da tela)
  const erros = validarCadastroDoador(dados);
  if (Object.keys(erros).length > 0) {
    return { ok: false, erros };
  }

  // 3. Monta o documento no formato da coleção "doadores"
  const novoDoador = {
    nome: normalizarNome(dados.nome),
    cpf: somenteDigitos(dados.cpf),
    dataNascimento: lerDataBR(dados.dataNascimento).toISOString(), // [DATA]
    email: normalizarEmail(dados.email),
    telefone: null,
    tipoSanguineo: dados.tipoSanguineo,
    pesoMenor50kg: null,
    rank: RANK_DOADOR.INICIANTE,
    qtdDoacoes: 0,
  };

  const perfilId = gerarObjectId();
  const resultado = await db.cadastrarConta(
    {
      email: novoDoador.email,
      senha: dados.senha,
      papel: PERFIL.DOADOR,
      perfilId,
      cpf: novoDoador.cpf,
    },
    COLECAO.DOADORES,
    novoDoador
  );
  if (!resultado.ok) {
    const mensagens = {
      email: "Este e-mail já tem uma conta. Entre pela aba Login.",
      cpf: "Já existe uma conta com este CPF.",
      geral: "Não foi possível criar a conta. Confira os dados e tente novamente.",
    };
    return { ok: false, erros: { [resultado.campo]: mensagens[resultado.campo] } };
  }
  return { ok: true, doador: removerSenha(resultado.documento) };
}

/**
 * Atualiza o perfil do próprio doador (tela /perfil). Faz o PATCH só dos campos que mudaram.
 *
 * Só cinco campos podem mudar: nome, telefone, pesoMenor50kg, sexo (opcional, null = não informar)
 * e tipoSanguineo (este só se ainda for DESCONHECIDO). E-mail, CPF, data de nascimento, senhaHash, rank e qtdDoacoes são
 * ignorados mesmo que venham em `dados`.
 *
 * @param {string} id       _id do doador a alterar
 * @param {object} dados    Nome, telefone, peso, sexo e tipo sanguíneo recebidos do formulário.
 * @param {object} usuario  quem está logado (useAuth().usuario): só o próprio doador altera
 *
 * @returns {Promise<{ ok: true, doador: object, alterados: string[] }
 *                 | { ok: false, motivo: "permissao" | "naoEncontrado" }
 *                 | { ok: false, erros: object }>}
 */
export async function atualizarPerfil(id, dados, usuario) {
  if (usuario?.perfil !== PERFIL.DOADOR || usuario._id !== id) {
    return { ok: false, motivo: "permissao" };
  }

  const atual = await db.findOne(COLECAO.DOADORES, { _id: id });
  if (!atual) {
    return { ok: false, motivo: "naoEncontrado" };
  }

  // Só os campos permitidos entram; o que não veio fica como está salvo
  const recebido = {
    nome: dados.nome ?? atual.nome,
    telefone: dados.telefone ?? atual.telefone ?? "",
    pesoMenor50kg: dados.pesoMenor50kg === undefined ? atual.pesoMenor50kg : dados.pesoMenor50kg,
    sexo: dados.sexo === undefined ? (atual.sexo ?? null) : dados.sexo,
    tipoSanguineo: dados.tipoSanguineo ?? atual.tipoSanguineo,
  };

  const erros = validarPerfil(recebido, atual);
  if (Object.keys(erros).length > 0) {
    return { ok: false, erros };
  }

  const novo = {
    nome: normalizarNome(recebido.nome),
    telefone: somenteDigitos(recebido.telefone) ? formatarTelefone(recebido.telefone) : null,
    pesoMenor50kg: recebido.pesoMenor50kg ?? null,
    sexo: recebido.sexo ?? null,
    tipoSanguineo: recebido.tipoSanguineo,
  };

  const alterados = Object.keys(novo).filter(
    (campo) => novo[campo] !== (atual[campo] ?? null)
  );
  if (alterados.length === 0) {
    return { ok: true, doador: removerSenha(atual), alterados };
  }

  const campos = Object.fromEntries(alterados.map((campo) => [campo, novo[campo]]));
  const salvo = await db.updateOne(COLECAO.DOADORES, id, campos);
  return { ok: true, doador: removerSenha(salvo), alterados };
}
