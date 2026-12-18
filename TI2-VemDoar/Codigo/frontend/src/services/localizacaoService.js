/**
 * ============================================================================
 * SERVICE DE LOCALIZAÇÃO  ·  Henrique  ·  distância das campanhas (Ver campanhas)
 * ============================================================================
 *
 * O QUE ESTA SERVICE FAZ
 *   Descobre as duas pontas da distância mostrada nos cards e nos detalhes:
 *
 *   obterPosicaoAtual()          onde o doador está (geolocalização do navegador)
 *   geocodificarEndereco(texto)  coordenadas de um endereço (ex.: o do hemocentro)
 *
 *   Ambas devolvem { latitude, longitude } ou null. Nunca lançam erro: sem localização, a
 *   tela só mostra "—" no lugar da distância (a conta em si está em utils/distancia.js).
 *
 * PRIVACIDADE (RNF-07)
 *   - A posição do doador fica só na memória do navegador: não é enviada a ninguém nem salva.
 *   - Para o endereço virar coordenada, só o ENDEREÇO DO HEMOCENTRO (dado público) é enviado ao
 *     Nominatim, o serviço de endereços do OpenStreetMap. Nenhum dado do doador vai junto.
 *
 * POR QUE GEOCODIFICAR NO NAVEGADOR
 *   A coleção "hemocentros" da documentação só tem o endereço em texto, sem latitude/longitude.
 *   Para não criar campo novo sem combinar com o grupo, a coordenada é buscada pelo endereço e
 *   guardada em memória (um endereço é consultado uma vez só: o Nominatim pede no máximo
 *   1 consulta por segundo e proíbe uso pesado).
 *
 * O QUE MUDA QUANDO O MONGODB FOR LIGADO
 *   Nada aqui. Se o grupo preferir, o ideal é guardar `latitude` e `longitude` no hemocentro
 *   quando ele se cadastra (atualizando a documentação) e apagar o geocodificarEndereco.
 */

const URL_NOMINATIM = "https://nominatim.openstreetmap.org/search";

// O Nominatim aceita no máximo 1 consulta por segundo. As consultas entram numa fila e esperam
// este intervalo entre uma e outra (nos testes automáticos não espera).
const INTERVALO_ENTRE_CONSULTAS_MS = import.meta.env.MODE === "test" ? 0 : 1100;
let filaDeConsultas = Promise.resolve();

/**
 * Posição atual do doador. Resolve null se o navegador não oferece geolocalização, se a
 * pessoa negar a permissão ou se demorar demais.
 */
export function obterPosicaoAtual({ tempoLimiteMs = 10000 } = {}) {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      () => resolve(null),
      // maximumAge: aceita uma posição de até 5 min atrás, sem perguntar ao GPS de novo
      { enableHighAccuracy: false, timeout: tempoLimiteMs, maximumAge: 300000 }
    );
  });
}

// endereço → Promise<{ latitude, longitude } | null>. Guarda a Promise, então dois pedidos do
// mesmo endereço ao mesmo tempo viram uma consulta só.
const cache = new Map();

/** Esvazia o que foi guardado. Usado nos testes automáticos. */
export function limparCacheDeEnderecos() {
  cache.clear();
}

// "Rua X, 10 - Bairro, Cidade - MG" → "Rua X, 10, Bairro, Cidade, MG, Brasil"
const prepararEndereco = (endereco) => `${endereco.replace(/\s+-\s+/g, ", ")}, Brasil`;

// Entra no fim da fila; a próxima só começa INTERVALO_ENTRE_CONSULTAS_MS depois que esta acabar
function naFila(tarefa) {
  const resultado = filaDeConsultas.then(tarefa);
  filaDeConsultas = resultado
    .catch(() => {})
    .then(() => new Promise((resolve) => setTimeout(resolve, INTERVALO_ENTRE_CONSULTAS_MS)));
  return resultado;
}

async function consultarNominatim(endereco) {
  try {
    const url = `${URL_NOMINATIM}?${new URLSearchParams({
      q: prepararEndereco(endereco),
      format: "jsonv2",
      limit: "1",
      countrycodes: "br",
    })}`;

    const resposta = await fetch(url, { headers: { "Accept-Language": "pt-BR" } });
    if (!resposta.ok) {
      return null;
    }

    const [achado] = await resposta.json();
    const latitude = Number(achado?.lat);
    const longitude = Number(achado?.lon);
    return Number.isFinite(latitude) && Number.isFinite(longitude) ? { latitude, longitude } : null;
  } catch {
    // sem internet ou serviço fora do ar: a distância fica "—"
    return null;
  }
}

export function geocodificarEndereco(endereco) {
  const texto = endereco?.trim();
  if (!texto) {
    return Promise.resolve(null);
  }

  if (!cache.has(texto)) {
    cache.set(
      texto,
      naFila(() => consultarNominatim(texto)).then((coordenadas) => {
        // Falha não fica guardada: tenta de novo na próxima vez que a tela abrir
        if (!coordenadas) cache.delete(texto);
        return coordenadas;
      })
    );
  }
  return cache.get(texto);
}
