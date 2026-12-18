import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { geocodificarEndereco, limparCacheDeEnderecos, obterPosicaoAtual } from "./localizacaoService";

const ENDERECO = "Alameda Ezequiel Dias, 321 - Santa Efigênia, Belo Horizonte - MG";

const respostaJson = (corpo, ok = true) => ({ ok, json: async () => corpo });

beforeEach(() => limparCacheDeEnderecos());
afterEach(() => vi.unstubAllGlobals());

describe("geocodificarEndereco", () => {
  it("devolve as coordenadas e manda o endereço em formato de busca", async () => {
    const fetchFalso = vi.fn().mockResolvedValue(respostaJson([{ lat: "-19.92", lon: "-43.93" }]));
    vi.stubGlobal("fetch", fetchFalso);

    expect(await geocodificarEndereco(ENDERECO)).toEqual({ latitude: -19.92, longitude: -43.93 });

    const url = new URL(fetchFalso.mock.calls[0][0]);
    expect(url.searchParams.get("q")).toBe(
      "Alameda Ezequiel Dias, 321, Santa Efigênia, Belo Horizonte, MG, Brasil"
    );
    expect(url.searchParams.get("limit")).toBe("1");
  });

  it("consulta cada endereço uma vez só, mesmo em pedidos simultâneos", async () => {
    const fetchFalso = vi.fn().mockResolvedValue(respostaJson([{ lat: "-19.9", lon: "-43.9" }]));
    vi.stubGlobal("fetch", fetchFalso);

    await Promise.all([geocodificarEndereco(ENDERECO), geocodificarEndereco(`  ${ENDERECO} `)]);
    await geocodificarEndereco(ENDERECO);

    expect(fetchFalso).toHaveBeenCalledTimes(1);
  });

  it("devolve null (sem lançar erro) quando não acha, falha ou está sem internet", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respostaJson([])));
    expect(await geocodificarEndereco("Rua que não existe")).toBeNull();

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respostaJson({}, false)));
    expect(await geocodificarEndereco("Outra rua")).toBeNull();

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await geocodificarEndereco("Mais uma rua")).toBeNull();
  });

  it("não guarda a falha: tenta de novo depois", async () => {
    const fetchFalso = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(respostaJson([{ lat: "-19.9", lon: "-43.9" }]));
    vi.stubGlobal("fetch", fetchFalso);

    expect(await geocodificarEndereco(ENDERECO)).toBeNull();
    expect(await geocodificarEndereco(ENDERECO)).toEqual({ latitude: -19.9, longitude: -43.9 });
  });

  it("endereço vazio nem chama a internet", async () => {
    const fetchFalso = vi.fn();
    vi.stubGlobal("fetch", fetchFalso);

    expect(await geocodificarEndereco("   ")).toBeNull();
    expect(await geocodificarEndereco(null)).toBeNull();
    expect(fetchFalso).not.toHaveBeenCalled();
  });
});

describe("obterPosicaoAtual", () => {
  it("devolve null quando o navegador não tem geolocalização", async () => {
    vi.stubGlobal("navigator", {});
    expect(await obterPosicaoAtual()).toBeNull();
  });

  it("devolve latitude e longitude quando o doador permite", async () => {
    vi.stubGlobal("navigator", {
      geolocation: {
        getCurrentPosition: (ok) => ok({ coords: { latitude: -19.9, longitude: -43.9, accuracy: 20 } }),
      },
    });
    expect(await obterPosicaoAtual()).toEqual({ latitude: -19.9, longitude: -43.9 });
  });

  it("devolve null quando o doador nega a permissão", async () => {
    vi.stubGlobal("navigator", {
      geolocation: { getCurrentPosition: (_ok, erro) => erro({ code: 1 }) },
    });
    expect(await obterPosicaoAtual()).toBeNull();
  });
});
