import { describe, expect, it } from "vitest";
import { SEXO } from "../constants/enums";
import {
  diasAte,
  doacoesRestantesNoAno,
  intervaloEmDias,
  limiteAnual,
  podeDoarEm,
  proximaDataElegivel,
} from "./proximaDoacao";

const iso = (dia) => `${dia}T00:00:00.000Z`;
// Meio-dia local: não vira o dia por causa do fuso
const em = (dia) => new Date(`${dia}T12:00:00`);

describe("regras por sexo", () => {
  it("homem: 60 dias e 4 por ano; mulher: 90 dias e 3 por ano", () => {
    expect([intervaloEmDias(SEXO.MASCULINO), limiteAnual(SEXO.MASCULINO)]).toEqual([60, 4]);
    expect([intervaloEmDias(SEXO.FEMININO), limiteAnual(SEXO.FEMININO)]).toEqual([90, 3]);
  });

  it("sem sexo informado usa a regra mais cuidadosa: 90 dias e 3 por ano", () => {
    for (const sexo of [undefined, null, "OUTRO"]) {
      expect([intervaloEmDias(sexo), limiteAnual(sexo)]).toEqual([90, 3]);
    }
  });
});

describe("proximaDataElegivel", () => {
  it("quem nunca doou não tem data: pode doar a qualquer dia", () => {
    expect(proximaDataElegivel([], SEXO.MASCULINO)).toBeNull();
  });

  it("soma 60 dias para homens e 90 para mulheres", () => {
    const datas = [iso("2026-11-05")];

    expect(proximaDataElegivel(datas, SEXO.MASCULINO)).toBe("2027-01-04");
    expect(proximaDataElegivel(datas, SEXO.FEMININO)).toBe("2027-02-03");
  });

  it("sem sexo informado soma 90 dias", () => {
    expect(proximaDataElegivel([iso("2026-11-05")], undefined)).toBe("2027-02-03");
  });

  it("usa a doação mais recente, em qualquer ordem da lista", () => {
    const datas = [iso("2026-11-05"), iso("2026-03-01"), iso("2026-07-10")];

    expect(proximaDataElegivel(datas, SEXO.MASCULINO)).toBe("2027-01-04");
  });

  it("o dia calculado é o primeiro dia liberado (59 dias não pode, 60 pode)", () => {
    const aPartirDe = proximaDataElegivel([iso("2026-01-01")], SEXO.MASCULINO); // 2026-03-02

    expect(aPartirDe).toBe("2026-03-02");
    expect(podeDoarEm(aPartirDe, em("2026-03-01"))).toBe(false); // 59 dias
    expect(podeDoarEm(aPartirDe, em("2026-03-02"))).toBe(true); // 60 dias
  });

  it("mulher: 89 dias não pode, 90 pode", () => {
    const aPartirDe = proximaDataElegivel([iso("2026-01-01")], SEXO.FEMININO); // 2026-04-01

    expect(aPartirDe).toBe("2026-04-01");
    expect(podeDoarEm(aPartirDe, em("2026-03-31"))).toBe(false); // 89 dias
    expect(podeDoarEm(aPartirDe, em("2026-04-01"))).toBe(true); // 90 dias
  });

  it("limite anual de mulher: na quarta doação espera a mais antiga completar 12 meses", () => {
    // Três doações em 12 meses já usam o limite; o intervalo de 90 dias sozinho liberaria 2026-12-30
    const datas = [iso("2026-01-10"), iso("2026-04-15"), iso("2026-09-30")];

    expect(proximaDataElegivel(datas, SEXO.FEMININO)).toBe("2027-01-10");
  });

  it("limite anual de homem: na quinta doação espera a mais antiga dos quatro últimos completar 12 meses", () => {
    const datas = [iso("2026-01-05"), iso("2026-03-10"), iso("2026-05-20"), iso("2026-08-01")];

    // 60 dias depois da última dá 2026-09-30; o limite de 4 só libera em 2027-01-05
    expect(proximaDataElegivel(datas, SEXO.MASCULINO)).toBe("2027-01-05");
  });

  it("com folga no limite, vale só o intervalo", () => {
    const datas = [iso("2026-01-05"), iso("2026-03-10"), iso("2026-05-20")];

    expect(proximaDataElegivel(datas, SEXO.MASCULINO)).toBe("2026-07-19");
  });

  it("doação em 29/02 completa um ano em 28/02", () => {
    const datas = [iso("2028-02-29"), iso("2028-04-30"), iso("2028-07-01")];

    expect(proximaDataElegivel(datas, SEXO.FEMININO)).toBe("2029-02-28");
  });
});

describe("doacoesRestantesNoAno", () => {
  it("sem doações, cabe o limite inteiro", () => {
    expect(doacoesRestantesNoAno([], SEXO.MASCULINO, em("2026-11-08"))).toBe(4);
    expect(doacoesRestantesNoAno([], SEXO.FEMININO, em("2026-11-08"))).toBe(3);
  });

  it("desconta as doações dos últimos 12 meses", () => {
    const datas = [iso("2026-01-05"), iso("2026-05-20"), iso("2026-11-05")];

    expect(doacoesRestantesNoAno(datas, SEXO.MASCULINO, em("2026-11-08"))).toBe(1);
    expect(doacoesRestantesNoAno(datas, SEXO.FEMININO, em("2026-11-08"))).toBe(0);
  });

  it("nunca devolve menos que zero", () => {
    const datas = ["2026-02-01", "2026-04-01", "2026-06-01", "2026-08-01", "2026-10-01"].map(iso);

    expect(doacoesRestantesNoAno(datas, SEXO.MASCULINO, em("2026-11-08"))).toBe(0);
  });

  it("a doação sai da conta no dia em que completa um ano", () => {
    const datas = [iso("2025-11-08")];

    expect(doacoesRestantesNoAno(datas, SEXO.FEMININO, em("2026-11-07"))).toBe(2);
    expect(doacoesRestantesNoAno(datas, SEXO.FEMININO, em("2026-11-08"))).toBe(3);
  });
});

describe("podeDoarEm e diasAte", () => {
  it("null (nunca doou) pode e não espera nada", () => {
    expect(podeDoarEm(null, em("2026-11-08"))).toBe(true);
    expect(diasAte(null, em("2026-11-08"))).toBe(0);
  });

  it("conta os dias que faltam, e 0 depois que chegou", () => {
    expect(diasAte("2027-01-04", em("2026-11-08"))).toBe(57);
    expect(diasAte("2027-01-04", em("2027-01-04"))).toBe(0);
    expect(diasAte("2027-01-04", em("2027-02-01"))).toBe(0);
  });
});
