/**
 * ============================================================================
 * BANCO EM MEMÓRIA (PADRÃO E TESTES)
 * ============================================================================
 *
 * O QUE É
 *   Um banco de exemplo que vive na memória do navegador. Cada coleção é uma lista
 *   de documentos JSON, com os campos definidos em Documentacao/EstruturaDeDados.md.
 *   As contas de acesso ficam separadas dos documentos de doadores e hemocentros.
 *
 * O QUE ACONTECE COM OS DADOS
 *   - Ao abrir a aplicação, os perfis e as contas vêm do arquivo seed.js.
 *   - Alterações ficam na memória enquanto a aplicação está aberta.
 *   - Ao recarregar a página (F5), o banco volta ao conteúdo do seed.
 *   - resetar() restaura os perfis e as contas; essa função é usada pelos testes.
 *
 * POR QUE ESTE ARQUIVO EXISTE
 *   As telas chamam services, e somente as services acessam o banco por db/index.js.
 *   Este arquivo e restheartDb.js oferecem o mesmo contrato. O adaptador RESTHeart é
 *   escolhido quando VITE_FONTE_DADOS=restheart. O modo memória continua sendo o padrão
 *   e é sempre o usado pelos testes automáticos.
 *
 *   find(colecao, filtro)                    → lista de documentos
 *   findOne(colecao, filtro)                 → documento ou null
 *   insertOne(colecao, documento)             → documento salvo com _id
 *   updateOne(colecao, id, campos)            → documento atualizado ou null
 *   deleteOne(colecao, id)                   → true se apagou; false se não existia
 *   buscarConta(email)                        → dados públicos da conta, sem senha
 *   cadastrarConta(dados, colecao, documento) → conta e perfil criados ou campo repetido
 *   entrar(email, senha)                      → conta autenticada ou motivo da falha
 *   sair()                                     → encerra a sessão; não faz nada neste modo
 *
 * LIMITAÇÕES
 *   - Os filtros comparam igualdade; não implementam os operadores do MongoDB.
 *   - O banco em memória não acessa o RESTHeart e perde alterações ao recarregar a página.
 *   - As contas usam bcrypt para que o fluxo de autenticação exercite o mesmo contrato.
 */
import CONFIG from "../../config/env";
import { CONTAS_INICIAIS, DADOS_INICIAIS } from "./seed";
import { gerarObjectId } from "./objectId";
import bcrypt from "bcryptjs";

/** Reexporta o gerador usado por quem já importava esta função do banco. */
export { gerarObjectId } from "./objectId";

const colecoes = new Map();
const BCRYPT_CUSTO = 10;
const HASH_FICTICIO = "$2b$10$I7tFk/8KYyggcqoAptoadOU9YFLDsqpsldNnpNqVZeVHw9Iif4Hyq";
let contas = new Map();

const copiar = (valor) => structuredClone(valor);
const latencia = import.meta.env.MODE === "test" ? 0 : CONFIG.MEMORIA_LATENCIA_MS;
const esperarRede = () => new Promise((resolver) => setTimeout(resolver, latencia));

function obterColecao(nome) {
  if (!colecoes.has(nome)) {
    colecoes.set(nome, []);
  }
  return colecoes.get(nome);
}

function combinaComFiltro(documento, filtro) {
  return Object.entries(filtro).every(([campo, valor]) => documento[campo] === valor);
}

/** Restaura os perfis e as contas iniciais do seed. */
export function resetar() {
  colecoes.clear();
  contas = new Map(
    CONTAS_INICIAIS.map((conta) => [conta.email, copiar(conta)])
  );
  for (const [nome, documentos] of Object.entries(DADOS_INICIAIS)) {
    colecoes.set(nome, copiar(documentos));
  }
}

resetar();

/** Busca e devolve cópias dos documentos que correspondem ao filtro. */
export async function find(colecao, filtro = {}) {
  await esperarRede();
  const encontrados = obterColecao(colecao).filter((documento) =>
    combinaComFiltro(documento, filtro)
  );
  return copiar(encontrados);
}

/** Busca o primeiro documento que corresponde ao filtro ou retorna null. */
export async function findOne(colecao, filtro = {}) {
  await esperarRede();
  const encontrado = obterColecao(colecao).find((documento) =>
    combinaComFiltro(documento, filtro)
  );
  return encontrado ? copiar(encontrado) : null;
}

/** Salva um documento novo e devolve uma cópia com seu identificador. */
export async function insertOne(colecao, documento) {
  await esperarRede();
  const novo = { _id: gerarObjectId(), ...copiar(documento) };
  obterColecao(colecao).push(novo);
  return copiar(novo);
}

/** Altera os campos enviados e devolve o documento atualizado ou null. */
export async function updateOne(colecao, id, campos) {
  await esperarRede();
  const documento = obterColecao(colecao).find((item) => item._id === id);
  if (!documento) {
    return null;
  }
  Object.assign(documento, copiar(campos), { _id: id });
  return copiar(documento);
}

/** Apaga o documento indicado e retorna se ele foi encontrado. */
export async function deleteOne(colecao, id) {
  await esperarRede();
  const lista = obterColecao(colecao);
  const posicao = lista.findIndex((documento) => documento._id === id);
  if (posicao === -1) {
    return false;
  }
  lista.splice(posicao, 1);
  return true;
}

/** Busca os dados públicos da conta, sem devolver o hash da senha. */
export async function buscarConta(email) {
  await esperarRede();
  const conta = contas.get(email);
  if (!conta) {
    return null;
  }
  const { senhaHash: _senhaHash, ...publica } = conta;
  return copiar(publica);
}

/** Cria uma conta com senha bcrypt e seu documento de perfil. */
export async function cadastrarConta(dados, colecao, documento) {
  await esperarRede();
  const { email, senha, papel, perfilId, cpf, cnpj } = dados;
  const repetido = [...contas.values()].find((conta) =>
    conta.email === email ||
    (cpf && conta.cpf === cpf) ||
    (cnpj && conta.cnpj === cnpj) ||
    conta.perfilId === perfilId
  );

  if (repetido) {
    let campo = "geral";
    if (repetido.email === email) {
      campo = "email";
    } else if (cpf && repetido.cpf === cpf) {
      campo = "cpf";
    } else if (cnpj && repetido.cnpj === cnpj) {
      campo = "cnpj";
    }
    return { ok: false, campo };
  }

  const perfil = { _id: perfilId, ...copiar(documento) };
  obterColecao(colecao).push(perfil);
  const senhaHash = await bcrypt.hash(senha, BCRYPT_CUSTO);
  contas.set(email, { email, senhaHash, papel, perfilId, cpf, cnpj });
  return { ok: true, documento: copiar(perfil) };
}

/** Compara a senha e devolve os dados de acesso quando as credenciais conferem. */
export async function entrar(email, senha) {
  await esperarRede();
  const conta = contas.get(email);
  const hash = conta?.senhaHash ?? HASH_FICTICIO;
  const senhaValida = await bcrypt.compare(senha, hash);
  if (!conta || !senhaValida) {
    return { ok: false, motivo: "credenciais" };
  }
  return {
    ok: true,
    conta: {
      email: conta.email,
      papel: conta.papel,
      perfilId: conta.perfilId,
    },
  };
}

/** Mantém o contrato de logout; o banco em memória não tem sessão remota. */
export async function sair() {
  // O banco em memória não mantém token ou sessão remota.
}
