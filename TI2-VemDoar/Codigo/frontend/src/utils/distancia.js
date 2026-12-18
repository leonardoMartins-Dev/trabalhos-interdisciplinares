// Distância em linha reta entre dois pontos (fórmula de Haversine) e o texto para a tela.
// Funções puras: a posição do doador e a do hemocentro vêm de services/localizacaoService.js.

const RAIO_DA_TERRA_KM = 6371;

const paraRadianos = (graus) => (graus * Math.PI) / 180;

/**
 * @param {{ latitude: number, longitude: number }} origem
 * @param {{ latitude: number, longitude: number }} destino
 * @returns {number|null} quilômetros em linha reta, ou null se faltar algum dado
 */
export function calcularDistanciaKm(origem, destino) {
  const dados = [origem?.latitude, origem?.longitude, destino?.latitude, destino?.longitude];
  if (!dados.every(Number.isFinite)) {
    return null;
  }

  const dLat = paraRadianos(destino.latitude - origem.latitude);
  const dLon = paraRadianos(destino.longitude - origem.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(paraRadianos(origem.latitude)) *
      Math.cos(paraRadianos(destino.latitude)) *
      Math.sin(dLon / 2) ** 2;

  return 2 * RAIO_DA_TERRA_KM * Math.asin(Math.sqrt(a));
}

/** "850 m", "3,2 km", "42 km". Sem distância (null) mostra "—". */
export function formatarDistancia(km) {
  if (!Number.isFinite(km)) {
    return "—";
  }
  if (km < 1) {
    return `${Math.round(km * 100) * 10} m`;
  }
  if (km < 10) {
    return `${km.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;
  }
  return `${Math.round(km).toLocaleString("pt-BR")} km`;
}
