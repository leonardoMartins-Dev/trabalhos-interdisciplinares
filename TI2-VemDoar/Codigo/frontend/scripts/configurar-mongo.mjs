/**
 * ============================================================================
 * CONFIGURAÇÃO DO MONGODB PELO RESTHEART
 * ============================================================================
 *
 * O QUE O SCRIPT FAZ
 *   Aguarda o RESTHeart, cria as coleções e os índices, aplica as permissões e carrega
 *   os dados de exemplo e as contas de teste quando a coleção doadores está vazia.
 *
 * PASSO A PASSO
 *   1. Inicie o MongoDB e o RESTHeart com docker compose up -d em Codigo/restheart.
 *   2. Na pasta Codigo/frontend, execute npm run mongo:configurar.
 *   3. Configure VITE_FONTE_DADOS=restheart no .env e inicie npm run dev.
 *
 * COMO RODAR
 *   npm run mongo:configurar     configura e carrega os dados se doadores estiver vazia
 *   npm run mongo:reiniciar      apaga os dados e as contas de teste e os recria
 *   npm run seed:mongo           o mesmo que mongo:reiniciar (nome do planejamento)
 *   RESTHEART_URL                endereço do servidor; padrão http://localhost:8080
 *   RESTHEART_ADMIN              usuário:senha administrativo; padrão admin:secret
 *
 * Com --reiniciar, os documentos das coleções e as contas de users que não sejam admin
 * são removidos antes de inserir os dados iniciais. As permissões e os índices são sempre
 * reaplicados. Não use a senha administrativa em variáveis VITE_ do frontend.
 */
import { createServer } from "vite";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const URL_BASE = (process.env.RESTHEART_URL || "http://localhost:8080").replace(/\/$/, "");
const CREDENCIAIS_ADMIN = process.env.RESTHEART_ADMIN || "admin:secret";
const AUTORIZACAO_ADMIN = `Basic ${Buffer.from(CREDENCIAIS_ADMIN).toString("base64")}`;
const CABECALHOS_ADMIN = {
  Authorization: AUTORIZACAO_ADMIN,
  "Content-Type": "application/json",
  "No-Auth-Challenge": "true",
};
const SENHAS_DE_TESTE = {
  "carlos.silva@email.com": "doador123",
  "maria.souza@email.com": "doadora123",
  "contato@hemocentrobh.org": "hemocentro123",
  "contato@hemocentrocontagem.org": "hemocentro123",
};
const servidor = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
let dadosIniciais;
let contasIniciais;
let colecoesDoProjeto;
let converterParaEJSON;

/** Faz um pedido administrativo e mostra o erro HTTP caso o servidor o rejeite. */
async function requisicaoAdmin(caminho, metodo = "GET", corpo) {
  const resposta = await fetch(`${URL_BASE}${caminho}`, {
    method: metodo,
    headers: CABECALHOS_ADMIN,
    ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }),
  });
  if (!resposta.ok) {
    const detalhe = await resposta.text();
    throw new Error(`${metodo} ${caminho}: HTTP ${resposta.status} ${detalhe}`);
  }
  return resposta;
}

/** Espera até 60 segundos pelo RESTHeart e orienta como iniciar o Docker. */
async function esperarServidor() {
  const prazoFinal = Date.now() + 60_000;
  while (Date.now() < prazoFinal) {
    try {
      await requisicaoAdmin("/ping");
      console.log("(a) RESTHeart disponível.");
      return;
    } catch {
      await new Promise((resolver) => setTimeout(resolver, 1000));
    }
  }
  throw new Error(
    "RESTHeart não respondeu em 60 segundos. Rode `docker compose up -d` em Codigo/restheart."
  );
}

/** Cria ou confirma todas as coleções declaradas nos enums do projeto. */
async function criarColecoes() {
  const nomes = [...new Set([...Object.values(colecoesDoProjeto), "users"])];
  for (const nome of nomes) {
    const resposta = await fetch(`${URL_BASE}/${nome}`, {
      method: "PUT",
      headers: CABECALHOS_ADMIN,
    });
    if (![200, 201].includes(resposta.status)) {
      throw new Error(`Criar coleção ${nome}: HTTP ${resposta.status}`);
    }
  }
  console.log(`(b) ${nomes.length} coleções criadas ou verificadas.`);
}

/** Apaga e recria todos os índices usados nas consultas e regras de unicidade. */
async function criarIndices() {
  const agendamentoAtivo = {
    status: { $in: ["PENDENTE", "CONFIRMADO"] },
  };
  const indices = {
    doadores: {
      email_unico: [{ email: 1 }, true],
      cpf_unico: [{ cpf: 1 }, true],
    },
    hemocentros: {
      email_unico: [{ email: 1 }, true],
      cnpj_unico: [{ cnpj: 1 }, true],
    },
    campanhas: {
      hemocentroId: [{ hemocentroId: 1 }],
      dataTermino: [{ dataTermino: 1 }],
    },
    horariosDisponiveis: {
      hemocentro_dia: [{ hemocentroId: 1, data: 1 }],
    },
    agendamentos: {
      doadorId: [{ doadorId: 1 }],
      campanhaId: [{ campanhaId: 1 }],
      horario_ativo_unico: [{ horarioDisponivelId: 1 }, true, agendamentoAtivo],
      doador_ativo_unico: [{ doadorId: 1 }, true, agendamentoAtivo],
    },
    preTriagens: {
      doador_data: [{ doadorId: 1, data: -1 }],
    },
    // Uma interação por doador, campanha, tipo e dia. Começa por campanhaId, então também serve
    // às buscas do painel do hemocentro (todas as interações de uma campanha).
    interacoesCampanha: {
      interacao_por_dia_unica: [{ campanhaId: 1, doadorId: 1, tipo: 1, dia: 1 }, true],
    },
    users: {
      perfil_unico: [{ perfilId: 1 }, true, { perfilId: { $exists: true } }],
      cpf_unico: [{ cpf: 1 }, true, { cpf: { $exists: true } }],
      cnpj_unico: [{ cnpj: 1 }, true, { cnpj: { $exists: true } }],
    },
  };

  for (const [colecao, indicesDaColecao] of Object.entries(indices)) {
    // Só remove o índice que já existe: apagar um índice que não existe faz o RESTHeart
    // responder 500 (e não 404), o que travava o script ao rodar de novo depois de um índice novo.
    const existentes = await (await requisicaoAdmin(`/${colecao}/_indexes`)).json();
    const nomesExistentes = new Set(existentes.map(({ _id }) => _id));

    for (const [nome, [chaves, unico, filtroParcial]] of Object.entries(indicesDaColecao)) {
      const caminho = `${URL_BASE}/${colecao}/_indexes/${nome}`;
      if (nomesExistentes.has(nome)) {
        const remocao = await fetch(caminho, {
          method: "DELETE",
          headers: CABECALHOS_ADMIN,
        });
        if (![204, 404].includes(remocao.status)) {
          throw new Error(`Remover índice ${colecao}/${nome}: HTTP ${remocao.status}`);
        }
      }

      const operacoes = {
        ...(unico ? { unique: true } : {}),
        ...(filtroParcial ? { partialFilterExpression: filtroParcial } : {}),
      };
      const resposta = await fetch(caminho, {
        method: "PUT",
        headers: CABECALHOS_ADMIN,
        body: JSON.stringify({ keys: chaves, ops: operacoes }),
      });
      if (resposta.status !== 201) {
        throw new Error(`Criar índice ${colecao}/${nome}: HTTP ${resposta.status}`);
      }
    }
  }
  console.log("(c) Índices configurados.");
}

/** Substitui as permissões existentes pelas regras de acl.json. */
async function aplicarPermissoes() {
  const filtro = encodeURIComponent(JSON.stringify({ _id: { $exists: true } }));
  await requisicaoAdmin(`/acl/*?filter=${filtro}`, "DELETE");
  const caminhoAcl = resolve("../restheart/acl.json");
  const permissoes = JSON.parse(await readFile(caminhoAcl, "utf8"));
  await requisicaoAdmin("/acl", "POST", permissoes);
  console.log(`(d) ${permissoes.length} permissões aplicadas.`);
}

/** Insere os dados iniciais quando doadores está vazia ou --reiniciar foi informado. */
async function carregarDadosDeExemplo() {
  const respostaTamanho = await fetch(`${URL_BASE}/doadores/_size`, {
    headers: CABECALHOS_ADMIN,
  });
  if (!respostaTamanho.ok) {
    throw new Error(`Consultar tamanho de doadores: HTTP ${respostaTamanho.status}`);
  }
  const tamanho = await respostaTamanho.json();
  const reiniciar = process.argv.includes("--reiniciar");
  if (tamanho._size !== 0 && !reiniciar) {
    console.log("(e) Dados preservados: doadores já contém documentos.");
    return;
  }

  for (const colecao of [...Object.values(colecoesDoProjeto), "users"]) {
    const filtro = colecao === "users"
      ? { _id: { $ne: "admin" } }
      : { _id: { $exists: true } };
    const consulta = encodeURIComponent(JSON.stringify(filtro));
    await requisicaoAdmin(`/${colecao}/*?filter=${consulta}`, "DELETE");
  }

  for (const [colecao, documentos] of Object.entries(dadosIniciais)) {
    if (documentos.length > 0) {
      await requisicaoAdmin(`/${colecao}`, "POST", converterParaEJSON(documentos));
    }
  }

  for (const conta of contasIniciais) {
    const { email, papel, perfilId, cpf, cnpj } = conta;
    const documento = {
      _id: email,
      password: SENHAS_DE_TESTE[email],
      roles: [papel],
      perfilId,
      ...(cpf ? { cpf } : {}),
      ...(cnpj ? { cnpj } : {}),
    };
    await requisicaoAdmin("/users", "POST", documento);
  }
  console.log(`(e) Dados iniciais e ${contasIniciais.length} contas inseridos.`);
}

try {
  const moduloSeed = await servidor.ssrLoadModule("/src/services/db/seed.js");
  const moduloEnums = await servidor.ssrLoadModule("/src/constants/enums.js");
  const moduloEjson = await import("../src/services/db/ejson.js");
  dadosIniciais = moduloSeed.DADOS_INICIAIS;
  contasIniciais = moduloSeed.CONTAS_INICIAIS;
  colecoesDoProjeto = moduloEnums.COLECAO;
  converterParaEJSON = moduloEjson.paraEJSON;

  await esperarServidor();
  await criarColecoes();
  await criarIndices();
  await aplicarPermissoes();
  await carregarDadosDeExemplo();
  console.log("Configuração concluída. Use VITE_FONTE_DADOS=restheart no .env do frontend.");
} finally {
  await servidor.close();
}
