import { describe, expect, it } from "vitest";
import {
  dataHoraLocalParaIso,
  formatarCnpj,
  formatarCpf,
  formatarData,
  formatarTelefone,
  isoParaDataHoraLocal,
  somenteDigitos,
} from "./mascaras";

describe("máscaras de digitação", () => {
  it("formatam enquanto digita, ignorando o que não é número", () => {
    expect(somenteDigitos("529.982.247-25")).toBe("52998224725");
    expect(formatarCpf("5299822")).toBe("529.982.2");
    expect(formatarCpf("52998224725999")).toBe("529.982.247-25");
    expect(formatarData("21031998")).toBe("21/03/1998");
    expect(formatarCnpj("11222333000181")).toBe("11.222.333/0001-81");
  });
});

describe("datas do campo datetime-local (campanhas)", () => {
  it("ida e volta mantêm o mesmo instante, em qualquer fuso", () => {
    const iso = "2026-10-26T18:00:00.000Z";
    const noCampo = isoParaDataHoraLocal(iso);

    expect(noCampo).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    expect(dataHoraLocalParaIso(noCampo)).toBe(iso);
  });

  it("o campo mostra o horário local", () => {
    const local = new Date(2026, 9, 26, 15, 30); // 26/10/2026 15:30 no fuso de quem roda
    expect(isoParaDataHoraLocal(local.toISOString())).toBe("2026-10-26T15:30");
  });

  it("valor vazio ou inválido não quebra", () => {
    expect(isoParaDataHoraLocal(undefined)).toBe("");
    expect(isoParaDataHoraLocal("não é data")).toBe("");
    expect(dataHoraLocalParaIso("")).toBeNull();
    expect(dataHoraLocalParaIso("2026-13-45T99:99")).toBeNull();
  });
});

describe("formatarTelefone", () => {
  it("monta a máscara de celular enquanto digita", () => {
    expect(formatarTelefone("")).toBe("");
    expect(formatarTelefone("3")).toBe("(3");
    expect(formatarTelefone("319")).toBe("(31) 9");
    expect(formatarTelefone("31987654")).toBe("(31) 9876-54");
    expect(formatarTelefone("31987654321")).toBe("(31) 98765-4321");
  });

  it("aceita telefone fixo de 10 dígitos", () => {
    expect(formatarTelefone("3132123456")).toBe("(31) 3212-3456");
  });

  it("ignora letras e passa de 11 dígitos", () => {
    expect(formatarTelefone("(31) 98765-4321 99")).toBe("(31) 98765-4321");
    expect(formatarTelefone("abc")).toBe("");
  });
});
