/**
 * ============================================================================
 * BANCO PERSISTENTE: MONGODB ATRAVÉS DO RESTHEART
 * ============================================================================
 *
 * O QUE É
 *   Adaptador que transforma as chamadas das services em pedidos HTTP ao RESTHeart.
 *   Ele implementa as mesmas operações de memoriaDb.js, além de conta, login e sessão.
 *
 * COMO LIGAR
 *   No arquivo Codigo/frontend/.env, configure:
 *     VITE_FONTE_DADOS=restheart
 *     VITE_RESTHEART_URL=http://localhost:8080
 *   Suba os serviços e configure o banco seguindo Codigo/restheart/README.md.
 *
 * CONTRATO
 *   find(colecao, filtro)             → lista de documentos
 *   findOne(colecao, filtro)          → documento ou null
 *   insertOne(colecao, documento)     → documento salvo com _id
 *   updateOne(colecao, id, campos)    → documento atualizado ou null
 *   deleteOne(colecao, id)            → true se apagou; false se não existia
 *   buscarConta(email)                → existe só no memoriaDb, usado pelos testes
 *   cadastrarConta(dados, colecao, documento) → resultado do cadastro
 *   entrar(email, senha)              → conta autenticada ou motivo da falha
 *   sair()                             → encerra a sessão local
 *
 * CONVERSÃO EJSON
 *   O RESTHeart representa ObjectId como { "$oid": "..." } e datas como
 *   { "$date": milissegundos }. ejson.js converte esses valores para strings.
 *   Na gravação, _id vira $oid e datas ISO viram $date. O campo _etag é removido.
 *
 * SESSÃO E TOKEN
 *   O JWT fica na memória deste módulo e em sessionStorage. Pedidos autenticados levam
 *   Authorization: Bearer <token>. Um 401 apaga o token e emite o evento
 *   "vemdoar:sessao-expirada".
 *
 * ERROS
 *   ErroBanco inclui status e indice. Status 0 significa falha de conexão; status 409
 *   inclui o nome do índice único que causou o conflito.
 *
 * CADASTRO
 *   Primeiro cria a conta em /users; depois solicita um token temporário e cria o perfil.
 *   Se a criação do perfil falhar, a conta fica sem perfil. O login responderá
 *   "cadastro-incompleto" e o administrador deve apagar a conta em /users.
 *
 * LOGIN
 *   O login faz dois pedidos: verifica a senha em GET /campanhas e solicita o JWT em
 *   POST /token. O servidor não conta falhas de /token no bloqueio; por isso a senha é
 *   verificada antes em um pedido comum. A sessão fica em sessionStorage.
 *
 * LIMITAÇÕES
 *   Sair apaga o token no navegador, mas não o invalida no servidor: o JWT vale por
 *   60 minutos. As buscas percorrem páginas de 1000 documentos até encontrar uma página
 *   incompleta.
 */
import CONFIG from "../../config/env";
import { deEJSON, paraEJSON } from "./ejson";
import { ErroBanco } from "./erros";

export { ErroBanco };

const URL_BASE = CONFIG.RESTHEART_URL.replace(/\/$/, "");
const CHAVE_TOKEN = "vemdoar.sessao.token";
let tokenAtual = null;

try {
  tokenAtual = globalThis.sessionStorage?.getItem(CHAVE_TOKEN) ?? null;
} catch {
  // O armazenamento pode estar bloqueado pelo navegador.
}

function guardarToken(token) {
  tokenAtual = token;
  try {
    if (token) {
      globalThis.sessionStorage?.setItem(CHAVE_TOKEN, token);
    } else {
      globalThis.sessionStorage?.removeItem(CHAVE_TOKEN);
    }
  } catch {
    // O armazenamento pode estar bloqueado pelo navegador.
  }
}

/** Define ou apaga o token da sessão atual. */
export function definirToken(token) {
  guardarToken(token);
}

function codificar(valor) {
  return encodeURIComponent(JSON.stringify(paraEJSON(valor)));
}

function montarConsulta(filtro, extras = {}) {
  const parametros = [];
  if (Object.keys(filtro).length > 0) {
    parametros.push(`filter=${codificar(filtro)}`);
  }
  for (const [nome, valor] of Object.entries(extras)) {
    parametros.push(`${nome}=${encodeURIComponent(valor)}`);
  }
  return parametros.length > 0 ? `?${parametros.join("&")}` : "";
}

function cabecalhoBasico(email, senha) {
  const bytes = new TextEncoder().encode(`${email}:${senha}`);
  let binario = "";
  for (const byte of bytes) {
    binario += String.fromCharCode(byte);
  }
  return `Basic ${btoa(binario)}`;
}

async function requisicao(caminho, opcoes = {}) {
  const {
    method = "GET",
    corpo,
    authorization,
    autenticacao = true,
  } = opcoes;
  const cabecalhos = {
    "Content-Type": "application/json",
    "No-Auth-Challenge": "true",
  };

  if (authorization) {
    cabecalhos.Authorization = authorization;
  } else if (autenticacao && tokenAtual) {
    cabecalhos.Authorization = `Bearer ${tokenAtual}`;
  }

  let resposta;
  try {
    resposta = await fetch(`${URL_BASE}${caminho}`, {
      method,
      headers: cabecalhos,
      ...(corpo === undefined ? {} : { body: JSON.stringify(paraEJSON(corpo)) }),
    });
  } catch {
    throw new ErroBanco("Sem conexão com o servidor.", 0);
  }

  if (resposta.status === 401 && autenticacao && tokenAtual) {
    guardarToken(null);
    globalThis.window?.dispatchEvent?.(
      new CustomEvent("vemdoar:sessao-expirada")
    );
  }

  if (!resposta.ok) {
    let detalhe = "";
    try {
      detalhe = await resposta.text();
    } catch {
      // Algumas respostas de erro não incluem corpo.
    }
    let mensagem = detalhe;
    try {
      mensagem = JSON.parse(detalhe).message ?? detalhe;
    } catch {
      // Mantém a resposta como texto simples.
    }
    const indice = resposta.status === 409
      ? mensagem.match(/index ([^, ]+)/)?.[1] ?? null
      : null;
    throw new ErroBanco(
      mensagem || `RESTHeart respondeu ${resposta.status}.`,
      resposta.status,
      indice
    );
  }
  return resposta;
}

async function lerJson(resposta) {
  return deEJSON(await resposta.json());
}

/** Busca todos os documentos que correspondem ao filtro. */
export async function find(colecao, filtro = {}) {
  const todos = [];
  for (let pagina = 1; ; pagina += 1) {
    let resposta;
    const consulta = montarConsulta(filtro, { pagesize: 1000, page: pagina });
    const caminho = `/${colecao}${consulta}`;
    try {
      resposta = await requisicao(caminho);
    } catch (erro) {
      if (erro.status === 404) {
        return todos;
      }
      throw erro;
    }
    const documentos = await lerJson(resposta);
    todos.push(...documentos);
    if (documentos.length < 1000) {
      return todos;
    }
  }
}

/** Busca um documento pelo filtro, ou retorna null quando não existe. */
export async function findOne(colecao, filtro = {}) {
  if (Object.keys(filtro).length === 1 && typeof filtro._id === "string") {
    try {
      const id = encodeURIComponent(filtro._id);
      return await lerJson(await requisicao(`/${colecao}/${id}`));
    } catch (erro) {
      if (erro.status === 404) {
        return null;
      }
      throw erro;
    }
  }

  try {
    const consulta = montarConsulta(filtro, { pagesize: 1 });
    const caminho = `/${colecao}${consulta}`;
    const documentos = await lerJson(await requisicao(caminho));
    return documentos[0] ?? null;
  } catch (erro) {
    if (erro.status === 404) {
      return null;
    }
    throw erro;
  }
}

/** Insere um documento e devolve o identificador informado pelo RESTHeart. */
export async function insertOne(colecao, documento) {
  const resposta = await requisicao(`/${colecao}`, {
    method: "POST",
    corpo: documento,
  });
  const id = resposta.headers.get("Location")?.split("/").pop();
  return { ...documento, _id: id };
}

/** Atualiza campos de um documento e retorna a versão atualizada ou null. */
export async function updateOne(colecao, id, campos) {
  try {
    const caminho = `/${colecao}/${encodeURIComponent(id)}`;
    await requisicao(caminho, { method: "PATCH", corpo: campos });
    return await findOne(colecao, { _id: id });
  } catch (erro) {
    if (erro.status === 404) {
      return null;
    }
    throw erro;
  }
}

/** Apaga um documento pelo identificador e informa se ele existia. */
export async function deleteOne(colecao, id) {
  try {
    const caminho = `/${colecao}/${encodeURIComponent(id)}`;
    await requisicao(caminho, { method: "DELETE" });
    return true;
  } catch (erro) {
    if (erro.status === 404) {
      return false;
    }
    throw erro;
  }
}

function campoDoIndice(erro) {
  if (erro.indice?.includes("email") || erro.indice?.includes("_id")) {
    return "email";
  }
  if (erro.indice?.includes("cpf")) {
    return "cpf";
  }
  if (erro.indice?.includes("cnpj")) {
    return "cnpj";
  }
  return "geral";
}

/** Cria a conta de acesso e, em seguida, o perfil correspondente. */
export async function cadastrarConta(dados, colecao, documento) {
  const { email, senha, papel, perfilId, cpf, cnpj } = dados;
  try {
    const conta = {
      _id: email,
      password: senha,
      roles: [papel],
      perfilId,
      ...(cpf ? { cpf } : {}),
      ...(cnpj ? { cnpj } : {}),
    };
    await requisicao("/users", {
      method: "POST",
      autenticacao: false,
      corpo: conta,
    });
  } catch (erro) {
    if (erro.status === 409) {
      return { ok: false, campo: campoDoIndice(erro) };
    }
    throw erro;
  }

  try {
    const respostaToken = await requisicao("/token", {
      method: "POST",
      autenticacao: false,
      authorization: cabecalhoBasico(email, senha),
    });
    const temporario = (await respostaToken.json()).access_token;
    const respostaPerfil = await requisicao(`/${colecao}`, {
      method: "POST",
      authorization: `Bearer ${temporario}`,
      corpo: { ...documento, _id: perfilId },
    });
    const id = respostaPerfil.headers.get("Location")?.split("/").pop();
    return {
      ok: true,
      documento: { ...documento, _id: id ?? perfilId },
    };
  } catch {
    return { ok: false, campo: "geral" };
  }
}

function decodificarJwt(token) {
  let base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  base64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const bytes = Uint8Array.from(atob(base64), (caractere) => caractere.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

/** Confere a senha no servidor e guarda o token retornado para a sessão. */
export async function entrar(email, senha) {
  try {
    await requisicao("/campanhas?pagesize=1", {
      authorization: cabecalhoBasico(email, senha),
      autenticacao: false,
    });
  } catch (erro) {
    if (erro.status === 401) {
      return { ok: false, motivo: "credenciais" };
    }
    if (erro.status === 429) {
      return { ok: false, motivo: "bloqueado", segundos: 10 };
    }
    throw erro;
  }

  const resposta = await requisicao("/token", {
    method: "POST",
    authorization: cabecalhoBasico(email, senha),
    autenticacao: false,
  });
  const { access_token: token } = await resposta.json();
  guardarToken(token);
  const jwt = decodificarJwt(token);
  return {
    ok: true,
    conta: {
      email: jwt.sub,
      papel: jwt.roles?.[0],
      perfilId: jwt.perfilId,
    },
  };
}

/** Solicita o encerramento remoto e sempre apaga o token local. */
export async function sair() {
  try {
    if (tokenAtual) {
      await requisicao("/token", { method: "DELETE" });
    }
  } catch {
    // Sair encerra a sessão local mesmo quando o servidor não responde.
  }
  guardarToken(null);
}
