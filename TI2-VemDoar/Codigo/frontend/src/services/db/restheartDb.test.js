import { afterEach, describe, expect, it, vi } from "vitest";
import * as banco from "./restheartDb";

const MENSAGEM_FILTRO_VAZIO = "illegal filter parameter (empty json object)";

function resposta(status, corpo, cabecalhos = {}) {
  const corpoVazio = corpo === undefined || corpo === "";
  const corpoHttp = corpoVazio ? null : JSON.stringify(corpo);
  return new Response(corpoHttp, { status, headers: cabecalhos });
}

function simularFetch(respostas) {
  const fetch = vi.fn(async (url) => {
    if (url.includes("filter=%7B%7D")) {
      return resposta(400, { message: MENSAGEM_FILTRO_VAZIO });
    }
    return respostas.shift();
  });
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => {
  vi.unstubAllGlobals();
  banco.definirToken(null);
});

describe("banco RESTHeart", () => {
  it("busca documentos em páginas de 1000 e converte os filtros", async () => {
    const mil = Array.from({ length: 1000 }, (_, indice) => ({ _id: String(indice) }));
    const fetch = simularFetch([resposta(200, mil), resposta(200, [{ _id: "fim" }])]);
    const filtro = {
      _id: "65f1a2b3c4e5f6a7b8c9d001",
      data: "1995-04-12T00:00:00Z",
    };

    const documentos = await banco.find("doadores", filtro);

    expect(documentos).toHaveLength(1001);
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      expect.stringContaining("pagesize=1000&page=1"),
      expect.stringContaining("pagesize=1000&page=2"),
    ]);
    expect(fetch.mock.calls[0][1].headers).toMatchObject({
      "Content-Type": "application/json",
      "No-Auth-Challenge": "true",
    });
    expect(decodeURIComponent(fetch.mock.calls[0][0])).toContain('"$oid"');
  });

  it("não envia filter vazio em find(colecao) ou find(colecao, {})", async () => {
    const fetch = simularFetch([resposta(200, []), resposta(200, [])]);

    await banco.find("campanhas");
    await banco.find("hemocentros", {});

    expect(fetch).toHaveBeenCalledTimes(2);
    for (const [url] of fetch.mock.calls) {
      expect(url).not.toContain("filter=");
      expect(url).toContain("pagesize=1000&page=1");
    }
  });

  it("findOne usa filtro não vazio e pagesize=1", async () => {
    const fetch = simularFetch([resposta(200, [{ _id: "hemocentro-1" }])]);

    const documento = await banco.findOne("hemocentros", { email: "contato@exemplo.com" });

    expect(documento).toEqual({ _id: "hemocentro-1" });
    expect(fetch.mock.calls[0][0]).toContain(
      "filter=%7B%22email%22%3A%22contato%40exemplo.com%22%7D"
    );
    expect(fetch.mock.calls[0][0]).toContain("pagesize=1");
  });

  it("usa GET por id, POST com Location, PATCH seguido de GET e DELETE vazio", async () => {
    const id = "65f1a2b3c4e5f6a7b8c9d001";
    const documentoAtualizado = { _id: "abc", nome: "Novo" };
    const fetch = simularFetch([
      resposta(200, { _id: { $oid: id }, _etag: "x" }),
      resposta(201, "", { Location: "http://localhost:8080/doadores/abc" }),
      resposta(200, ""),
      resposta(200, { _id: { $oid: "abc" }, nome: "Novo", _etag: "tag" }),
      resposta(204, ""),
    ]);

    expect(await banco.findOne("doadores", { _id: id })).toEqual({ _id: id });
    expect(fetch.mock.calls[0][0]).toContain(`/doadores/${id}`);

    const inserido = await banco.insertOne("doadores", {
      data: "1995-04-12T00:00:00Z",
    });
    expect(inserido).toEqual({ data: "1995-04-12T00:00:00Z", _id: "abc" });
    expect(fetch.mock.calls[1][1].body).toContain('"$date":"1995-04-12T00:00:00Z"');

    expect(await banco.updateOne("doadores", "abc", { nome: "Novo" }))
      .toEqual(documentoAtualizado);
    expect(fetch.mock.calls[2][1].method).toBe("PATCH");
    expect(fetch.mock.calls[3][0]).toContain("/doadores/abc");
    expect(await banco.deleteOne("doadores", "abc")).toBe(true);
    expect(fetch.mock.calls[4][1].method).toBe("DELETE");
  });

  it("mapeia 404 para null ou false e 409 para ErroBanco com índice", async () => {
    const fetch = simularFetch([
      resposta(404),
      resposta(404),
      resposta(404),
      resposta(409, {
        message: "Duplicate key: index email_unico, key { email: 'x' }",
      }),
    ]);

    expect(await banco.findOne("doadores", { _id: "abc" })).toBeNull();
    expect(await banco.updateOne("doadores", "abc", { nome: "Novo" })).toBeNull();
    expect(await banco.deleteOne("doadores", "abc")).toBe(false);
    await expect(banco.insertOne("doadores", {})).rejects.toMatchObject({
      name: "ErroBanco",
      status: 409,
      indice: "email_unico",
    });
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it("limpa o token, dispara o evento de expiração e envia Bearer", async () => {
    const evento = vi.fn();
    vi.stubGlobal("window", { dispatchEvent: evento });
    banco.definirToken("velho");
    const fetch = simularFetch([resposta(401, {})]);

    await expect(banco.find("campanhas")).rejects.toMatchObject({ status: 401 });

    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer velho");
    expect(evento).toHaveBeenCalledWith(
      expect.objectContaining({ type: "vemdoar:sessao-expirada" })
    );
  });

  it("converte falha de rede em ErroBanco sem conexão", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));

    await expect(banco.find("campanhas")).rejects.toMatchObject({
      status: 0,
      message: "Sem conexão com o servidor.",
    });
  });

  it("cria conta com POST em users, token temporário e perfil", async () => {
    const fetch = simularFetch([
      resposta(201, ""),
      resposta(200, { access_token: "tmp" }),
      resposta(201, "", { Location: "http://localhost:8080/doadores/perfil" }),
    ]);
    const dados = {
      email: "a@b.com",
      senha: "senha",
      papel: "doador",
      perfilId: "a".repeat(24),
      cpf: "123",
    };

    const resultado = await banco.cadastrarConta(dados, "doadores", { nome: "A" });

    expect(resultado).toEqual({ ok: true, documento: { nome: "A", _id: "perfil" } });
    expect(fetch.mock.calls[0][1].body).toContain('"password":"senha"');
    expect(fetch.mock.calls[2][1].headers.Authorization).toBe("Bearer tmp");
  });

  it("devolve erro geral se o token temporário ou a criação do perfil falhar", async () => {
    const fetch = simularFetch([
      resposta(201, ""),
      resposta(200, { access_token: "temporario" }),
      resposta(403, { message: "Sem permissão" }),
    ]);
    const dados = {
      email: "a@b.com",
      senha: "senha",
      papel: "doador",
      perfilId: "a".repeat(24),
    };

    const resultado = await banco.cadastrarConta(dados, "doadores", { nome: "A" });

    expect(resultado).toEqual({ ok: false, campo: "geral" });
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it.each([
    ["email_unico", "email"],
    ["cpf_unico", "cpf"],
    ["cnpj_unico", "cnpj"],
  ])("traduz duplicidade do índice %s", async (indice, campo) => {
    const mensagem = `Duplicate key: index ${indice}, key {}`;
    simularFetch([resposta(409, { message: mensagem })]);

    const resultado = await banco.cadastrarConta({ email: "x" }, "doadores", {});

    expect(resultado).toEqual({ ok: false, campo });
  });

  it("confere a senha antes do token e lê o perfilId do JWT", async () => {
    const dadosJwt = {
      sub: "a@b.com",
      roles: ["doador"],
      perfilId: "id-1",
    };
    const payload = btoa(JSON.stringify(dadosJwt)).replace(/=/g, "");
    const token = `e30.${payload}.assinatura`;
    const fetch = simularFetch([
      resposta(200, []),
      resposta(200, { access_token: token }),
    ]);

    const resultado = await banco.entrar("a@b.com", "senha");

    expect(resultado).toEqual({
      ok: true,
      conta: { email: "a@b.com", papel: "doador", perfilId: "id-1" },
    });
    expect(fetch.mock.calls[0][0]).toContain("/campanhas?pagesize=1");
    expect(fetch.mock.calls[1][0]).toContain("/token");
    banco.definirToken(null);
  });

  it.each([
    [401, "credenciais"],
    [429, "bloqueado"],
  ])("traduz login HTTP %s", async (status, motivo) => {
    simularFetch([resposta(status, {})]);

    const resultado = await banco.entrar("x", "x");

    expect(resultado).toMatchObject({ ok: false, motivo });
    if (status === 429) {
      expect(resultado.segundos).toBe(10);
    }
  });
});
