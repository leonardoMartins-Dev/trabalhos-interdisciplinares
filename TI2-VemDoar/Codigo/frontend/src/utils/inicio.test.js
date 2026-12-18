import { describe, expect, it } from "vitest";
import { descreverCampanha } from "./campanhas";
import { escolherDestaque, ordenarHemocentros } from "./inicio";

const AGORA = new Date("2026-11-15T12:00:00.000Z");
const campanha = (id, prazoHoras, tipos, status = "ATIVA") => ({
  ...descreverCampanha(
    {
      _id: id,
      nomeCampanha: id,
      hemocentroId: "h1",
      dataInicio: new Date(AGORA.getTime() - 24 * 60 * 60 * 1000).toISOString(),
      dataTermino: new Date(AGORA.getTime() + prazoHoras * 60 * 60 * 1000).toISOString(),
      tiposSanguineosAceitos: tipos,
    },
    AGORA
  ),
  status,
});

describe("escolherDestaque", () => {
  it("seleciona uma campanha ativa compatível, priorizando urgência e depois distância", () => {
    const campanhas = [
      campanha("media-perto", 200, ["O_POSITIVO"]),
      campanha("critica-longe", 48, ["O_POSITIVO"]),
      campanha("critica-perto", 60, ["O_POSITIVO"]),
      campanha("critica-de-outro-tipo", 24, ["O_NEGATIVO"]),
      campanha("encerrada", -1, ["O_POSITIVO"], "ENCERRADA"),
    ];

    expect(
      escolherDestaque(
        campanhas,
        { tipoSanguineo: "O_POSITIVO" },
        { "critica-longe": 20, "critica-perto": 2 }
      )._id
    ).toBe("critica-perto");
  });

  it("não sugere campanhas quando o tipo é desconhecido ou não há compatíveis", () => {
    const campanhas = [campanha("op", 48, ["O_POSITIVO"])];

    expect(escolherDestaque(campanhas, { tipoSanguineo: "DESCONHECIDO" })).toBeNull();
    expect(escolherDestaque(campanhas, { tipoSanguineo: "A_NEGATIVO" })).toBeNull();
  });
});

describe("ordenarHemocentros", () => {
  const centros = [
    { _id: "longe", nome: "Hemocentro Z", coordenadas: { latitude: -19.9, longitude: -43.8 } },
    { _id: "perto", nome: "Hemocentro A", coordenadas: { latitude: -19.9, longitude: -43.9 } },
    { _id: "sem-coordenadas", nome: "Hemocentro B", coordenadas: null },
  ];

  it("ordena por distância e deixa endereços sem coordenadas no fim", () => {
    const ordenados = ordenarHemocentros(centros, { latitude: -19.9, longitude: -43.9 });
    expect(ordenados.map(({ _id }) => _id)).toEqual(["perto", "longe", "sem-coordenadas"]);
    expect(ordenados[0].distanciaKm).toBe(0);
  });

  it("usa ordem alfabética quando a localização não está disponível", () => {
    expect(ordenarHemocentros(centros, null).map(({ nome }) => nome)).toEqual([
      "Hemocentro A",
      "Hemocentro B",
      "Hemocentro Z",
    ]);
  });
});
