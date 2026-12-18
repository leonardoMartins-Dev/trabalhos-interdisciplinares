import { describe, expect, it } from "vitest";
import { RANK_DOADOR } from "../constants/enums";
import { FAIXAS_RANK, calcularRank } from "./rank";

describe("calcularRank", () => {
  it.each([
    [0, RANK_DOADOR.INICIANTE],
    [1, RANK_DOADOR.INICIANTE],
    [2, RANK_DOADOR.PRATA],
    [4, RANK_DOADOR.PRATA],
    [5, RANK_DOADOR.OURO],
    [9, RANK_DOADOR.OURO],
    [10, RANK_DOADOR.PLATINA],
    [19, RANK_DOADOR.PLATINA],
    [20, RANK_DOADOR.DIAMANTE],
    [29, RANK_DOADOR.DIAMANTE],
    [30, RANK_DOADOR.VETERANO],
    [120, RANK_DOADOR.VETERANO],
  ])("%i doações → %s", (quantidade, esperado) => {
    expect(calcularRank(quantidade)).toBe(esperado);
  });

  it("o doador de exemplo do seed, com 3 doações, é PRATA", () => {
    expect(calcularRank(3)).toBe(RANK_DOADOR.PRATA);
  });

  it("arredonda para baixo e trata quantidade inválida como 0", () => {
    expect(calcularRank(4.9)).toBe(RANK_DOADOR.PRATA);

    for (const invalida of [-3, Number.NaN, undefined, null, "5"]) {
      expect(calcularRank(invalida)).toBe(RANK_DOADOR.INICIANTE);
    }
  });

  it("as faixas cobrem todos os níveis, da mais alta para a mais baixa, e começam em 0", () => {
    expect(FAIXAS_RANK.map(({ rank }) => rank).sort()).toEqual(Object.values(RANK_DOADOR).sort());

    const minimos = FAIXAS_RANK.map(({ minimo }) => minimo);
    expect(minimos).toEqual([...minimos].sort((a, b) => b - a));
    expect(minimos.at(-1)).toBe(0);
  });
});
