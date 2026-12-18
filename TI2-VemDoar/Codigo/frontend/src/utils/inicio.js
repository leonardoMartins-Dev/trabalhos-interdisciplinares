import { STATUS_CAMPANHA, ordenarCampanhas } from "./campanhas";
import { calcularDistanciaKm } from "./distancia";

/** Campanha ativa compatível com o tipo do doador, priorizando urgência e depois proximidade. */
export function escolherDestaque(campanhas, doador, distancias = {}) {
  const tipoSanguineo = doador?.tipoSanguineo;
  if (!tipoSanguineo || tipoSanguineo === "DESCONHECIDO") return null;

  const compativeis = (campanhas ?? []).filter(
    (campanha) =>
      campanha.status === STATUS_CAMPANHA.ATIVA &&
      campanha.tiposSanguineosAceitos?.includes(tipoSanguineo)
  );
  return ordenarCampanhas(compativeis, distancias)[0] ?? null;
}

/**
 * Ordena hemocentros por distância; sem localização, usa ordem alfabética.
 * Hemocentros sem coordenadas ficam por último quando há uma posição disponível.
 */
export function ordenarHemocentros(hemocentros, posicao) {
  const comDistancia = (hemocentros ?? []).map((hemocentro) => ({
    ...hemocentro,
    distanciaKm: posicao ? calcularDistanciaKm(posicao, hemocentro.coordenadas) : null,
  }));
  const compararNome = (a, b) => (a.nome ?? "").localeCompare(b.nome ?? "", "pt-BR");

  if (!posicao) return comDistancia.sort(compararNome);

  return comDistancia.sort((a, b) => {
    if (a.distanciaKm === null && b.distanciaKm !== null) return 1;
    if (a.distanciaKm !== null && b.distanciaKm === null) return -1;
    if (a.distanciaKm !== b.distanciaKm) return a.distanciaKm - b.distanciaKm;
    return compararNome(a, b);
  });
}
