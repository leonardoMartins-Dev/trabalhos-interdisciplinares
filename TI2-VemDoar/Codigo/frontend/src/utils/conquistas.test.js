import { describe, expect, it } from "vitest";
import { RANK_DOADOR } from "../constants/enums";
import { CONQUISTAS, calcularConquistas, obterProximaConquista, progressoDoNivel } from "./conquistas";

const doacao = (dia, emergencia = false) => ({ data: `${dia}T00:00:00.000Z`, emergencia });
const buscar = (lista, id) => lista.find((conquista) => conquista.id === id);

describe("calcularConquistas", () => {
  it("devolve todas as conquistas do catálogo, na ordem", () => {
    expect(calcularConquistas([]).map(({ id }) => id)).toEqual(CONQUISTAS.map(({ id }) => id));
  });

  it("expõe as metas para medir o progresso, inclusive depois de conquistar", () => {
    expect(calcularConquistas([]).map(({ meta }) => meta)).toEqual([1, null, 3, 5, 10, null]);
    expect(buscar(calcularConquistas([], 5), "CINCO_DOACOES")).toMatchObject({
      meta: 5,
      conquistada: true,
      falta: null,
    });
  });

  it("sem doações, nada foi conquistado e as de quantidade dizem quanto falta", () => {
    const lista = calcularConquistas([]);

    expect(lista.every(({ conquistada }) => !conquistada)).toBe(true);
    expect(buscar(lista, "PRIMEIRA_DOACAO").falta).toBe(1);
    expect(buscar(lista, "CINCO_DOACOES").falta).toBe(5);
    expect(buscar(lista, "DOADOR_DE_EMERGENCIA").falta).toBeNull();
    expect(buscar(lista, "UM_ANO_DOANDO").falta).toBeNull();
  });

  it("a primeira doação dá a conquista, com a data dela", () => {
    const primeira = buscar(calcularConquistas([doacao("2025-03-12")]), "PRIMEIRA_DOACAO");

    expect(primeira).toMatchObject({
      conquistada: true,
      conquistadaEm: "2025-03-12T00:00:00.000Z",
      falta: null,
    });
  });

  it("a data de cada conquista por quantidade é a da doação que a completou, em qualquer ordem da lista", () => {
    const lista = calcularConquistas([doacao("2026-06-01"), doacao("2025-03-12"), doacao("2025-10-20")]);

    expect(buscar(lista, "PRIMEIRA_DOACAO").conquistadaEm).toBe("2025-03-12T00:00:00.000Z");
    expect(buscar(lista, "TRES_DOACOES")).toMatchObject({
      conquistada: true,
      conquistadaEm: "2026-06-01T00:00:00.000Z",
    });
  });

  it("falta uma doação para a conquista de cinco com quatro doações", () => {
    const quatro = ["2025-03-12", "2025-06-01", "2025-10-20", "2026-02-02"].map((dia) => doacao(dia));
    const cinco = buscar(calcularConquistas(quatro), "CINCO_DOACOES");

    expect(cinco).toMatchObject({ conquistada: false, conquistadaEm: null, falta: 1 });
  });

  it("conquista que muda com o total do cadastro, mesmo sem registro da data", () => {
    const lista = calcularConquistas([doacao("2026-02-02")], 3);
    const tres = buscar(lista, "TRES_DOACOES");

    expect(tres.conquistada).toBe(true);
    expect(tres.conquistadaEm).toBeNull();
  });

  it("doador de emergência: só com doação em campanha crítica", () => {
    expect(buscar(calcularConquistas([doacao("2026-02-02")]), "DOADOR_DE_EMERGENCIA").conquistada).toBe(false);

    const lista = calcularConquistas([doacao("2026-02-02"), doacao("2026-06-10", true)]);
    expect(buscar(lista, "DOADOR_DE_EMERGENCIA")).toMatchObject({
      conquistada: true,
      conquistadaEm: "2026-06-10T00:00:00.000Z",
    });
  });

  it("um ano doando: dois semestres seguidos", () => {
    const seguidos = calcularConquistas([doacao("2026-05-10"), doacao("2026-08-20")]);
    expect(buscar(seguidos, "UM_ANO_DOANDO")).toMatchObject({
      conquistada: true,
      conquistadaEm: "2026-08-20T00:00:00.000Z",
    });

    // Dezembro e janeiro são semestres seguidos, mesmo em anos diferentes
    const viradaDoAno = calcularConquistas([doacao("2025-12-20"), doacao("2026-01-15")]);
    expect(buscar(viradaDoAno, "UM_ANO_DOANDO").conquistada).toBe(true);
  });

  it("um ano doando: no mesmo semestre, ou com semestre vazio no meio, não vale", () => {
    const mesmoSemestre = calcularConquistas([doacao("2026-01-10"), doacao("2026-05-10")]);
    expect(buscar(mesmoSemestre, "UM_ANO_DOANDO").conquistada).toBe(false);

    const comLacuna = calcularConquistas([doacao("2025-03-10"), doacao("2026-03-10")]);
    expect(buscar(comLacuna, "UM_ANO_DOANDO").conquistada).toBe(false);
  });

  it("não altera a lista recebida", () => {
    const doacoes = [doacao("2026-06-01"), doacao("2025-03-12")];
    calcularConquistas(doacoes);

    expect(doacoes.map(({ data }) => data.slice(0, 4))).toEqual(["2026", "2025"]);
  });
});

describe("obterProximaConquista", () => {
  it.each([
    [0, "PRIMEIRA_DOACAO"],
    [2, "TRES_DOACOES"],
    [3, "CINCO_DOACOES"],
    [5, "DEZ_DOACOES"],
    [10, "DOADOR_DE_EMERGENCIA"],
  ])("com %i doações destaca a próxima meta pendente", (total, id) => {
    expect(obterProximaConquista(calcularConquistas([], total))?.id).toBe(id);
  });

  it("mostra o critério especial que resta quando todas as metas numéricas foram alcançadas", () => {
    const lista = calcularConquistas([doacao("2026-02-02", true)], 10);
    expect(obterProximaConquista(lista)?.id).toBe("UM_ANO_DOANDO");
  });

  it("sem conquistas pendentes, não inventa outra meta", () => {
    const lista = calcularConquistas([doacao("2026-02-02", true), doacao("2026-08-02")], 10);
    expect(obterProximaConquista(lista)).toBeNull();
    expect(obterProximaConquista([])).toBeNull();
  });
});

describe("progressoDoNivel", () => {
  it("quatro doações: Prata, falta uma para Ouro, 80%", () => {
    expect(progressoDoNivel(4)).toEqual({
      rank: RANK_DOADOR.PRATA,
      proximo: { rank: RANK_DOADOR.OURO, minimo: 5 },
      falta: 1,
      percentual: 80,
    });
  });

  it("zero doações: Iniciante, faltam duas para Prata", () => {
    expect(progressoDoNivel(0)).toEqual({
      rank: RANK_DOADOR.INICIANTE,
      proximo: { rank: RANK_DOADOR.PRATA, minimo: 2 },
      falta: 2,
      percentual: 0,
    });
  });

  it("no limite de uma faixa já é o nível novo", () => {
    expect(progressoDoNivel(5).rank).toBe(RANK_DOADOR.OURO);
    expect(progressoDoNivel(5).falta).toBe(5);
  });

  it("no último nível não há próximo", () => {
    expect(progressoDoNivel(45)).toEqual({
      rank: RANK_DOADOR.VETERANO,
      proximo: null,
      falta: 0,
      percentual: 100,
    });
  });

  it("quantidade inválida conta como zero", () => {
    expect(progressoDoNivel(undefined).rank).toBe(RANK_DOADOR.INICIANTE);
    expect(progressoDoNivel(-3).falta).toBe(2);
  });
});
