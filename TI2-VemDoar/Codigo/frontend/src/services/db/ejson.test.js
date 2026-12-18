import { describe, expect, it } from "vitest";
import { deEJSON, paraEJSON } from "./ejson";

describe("conversão EJSON", () => {
  it("converte somente _id hexadecimal para ObjectId em todos os níveis", () => {
    expect(paraEJSON({ _id: "65f1a2b3c4e5f6a7b8c9d001", doadorId: "65f1a2b3c4e5f6a7b8c9d002",
      funcionarios: [{ _id: "65f1a2b3c4e5f6a7b8c9d003" }] })).toEqual({
      _id: { $oid: "65f1a2b3c4e5f6a7b8c9d001" }, doadorId: "65f1a2b3c4e5f6a7b8c9d002",
      funcionarios: [{ _id: { $oid: "65f1a2b3c4e5f6a7b8c9d003" } }],
    });
  });
  it("converte datas ISO completas, inclusive em listas, sem mudar dias", () => {
    expect(paraEJSON({ data: "1995-04-12T00:00:00.000Z", dia: "2026-11-04",
      funcionarios: [{ dataNascimento: "1988-02-10T00:00:00Z" }] })).toEqual({
      data: { $date: "1995-04-12T00:00:00.000Z" }, dia: "2026-11-04",
      funcionarios: [{ dataNascimento: { $date: "1988-02-10T00:00:00Z" } }],
    });
  });
  it("converte ObjectId e datas EJSON em texto e remove _etag em toda profundidade", () => {
    expect(deEJSON([{ _id: { $oid: "65f1a2b3c4e5f6a7b8c9d001" }, _etag: { $oid: "x" },
      data: { $date: 797644800000 }, itens: [{ data: { $date: "1995-04-12T00:00:00.000Z" },
        dataLonga: { $date: { $numberLong: "797644800000" } }, _etag: "x" }] }])).toEqual([
      { _id: "65f1a2b3c4e5f6a7b8c9d001", data: new Date(797644800000).toISOString(),
        itens: [{ data: "1995-04-12T00:00:00.000Z", dataLonga: new Date(797644800000).toISOString() }] },
    ]);
  });
});
