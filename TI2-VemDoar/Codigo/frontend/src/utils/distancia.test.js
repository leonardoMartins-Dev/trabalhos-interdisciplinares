import { describe, expect, it } from "vitest";
import { calcularDistanciaKm, formatarDistancia } from "./distancia";

const PRACA_SETE = { latitude: -19.9208, longitude: -43.9378 };
const PAMPULHA = { latitude: -19.8517, longitude: -43.9686 };

describe("calcularDistanciaKm", () => {
  it("dá zero para o mesmo ponto", () => {
    expect(calcularDistanciaKm(PRACA_SETE, PRACA_SETE)).toBeCloseTo(0, 5);
  });

  it("calcula a distância em linha reta (cerca de 8 km entre a Praça Sete e a Pampulha)", () => {
    const km = calcularDistanciaKm(PRACA_SETE, PAMPULHA);
    expect(km).toBeGreaterThan(7.5);
    expect(km).toBeLessThan(8.5);
  });

  it("é a mesma nos dois sentidos", () => {
    expect(calcularDistanciaKm(PRACA_SETE, PAMPULHA)).toBeCloseTo(
      calcularDistanciaKm(PAMPULHA, PRACA_SETE),
      8
    );
  });

  it("devolve null quando falta coordenada", () => {
    expect(calcularDistanciaKm(null, PAMPULHA)).toBeNull();
    expect(calcularDistanciaKm(PRACA_SETE, { latitude: -19.8 })).toBeNull();
    expect(calcularDistanciaKm(PRACA_SETE, { latitude: "a", longitude: "b" })).toBeNull();
  });
});

describe("formatarDistancia", () => {
  it("usa metros abaixo de 1 km, uma casa até 10 km e inteiro acima", () => {
    expect(formatarDistancia(0.84)).toBe("840 m");
    expect(formatarDistancia(3.24)).toBe("3,2 km");
    expect(formatarDistancia(42.4)).toBe("42 km");
  });

  it("mostra traço quando não há distância", () => {
    expect(formatarDistancia(null)).toBe("—");
    expect(formatarDistancia(undefined)).toBe("—");
  });
});
