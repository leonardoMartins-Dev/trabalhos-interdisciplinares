import { useEffect, useMemo, useState } from "react";
import { geocodificarEndereco, obterPosicaoAtual } from "../../services/localizacaoService";
import { calcularDistanciaKm } from "../../utils/distancia";

/**
 * Distância (km, em linha reta) do doador até o hemocentro de cada campanha.
 * Nada disso vai para o banco: a posição do doador e as coordenadas ficam só na tela.
 *
 * @param {object[]|null} campanhas  campanhas do campanhaService (null enquanto carrega)
 * @param {boolean} ativo  só o doador precisa de distância; para o hemocentro nem pede a localização
 * @returns {{ distancias: Object<string, number>, situacao: string }}
 *   distancias: { [idDaCampanha]: km }, só das campanhas em que já deu para calcular
 *   situacao: "inativa" | "calculando" | "pronta" | "sem-posicao" (doador negou ou sem GPS)
 */
export default function useDistancias(campanhas, ativo) {
  const [posicao, setPosicao] = useState(undefined); // undefined = pedindo; null = sem localização
  const [coordenadas, setCoordenadas] = useState({}); // endereço → { latitude, longitude } | null

  useEffect(() => {
    if (!ativo) return;
    let vivo = true;
    obterPosicaoAtual().then((encontrada) => {
      if (vivo) setPosicao(encontrada);
    });
    return () => {
      vivo = false;
    };
  }, [ativo]);

  // Um endereço por hemocentro (campanhas do mesmo hemocentro dividem a consulta)
  const enderecos = useMemo(
    () => [...new Set((campanhas ?? []).map((c) => c.hemocentro?.endereco).filter(Boolean))],
    [campanhas]
  );

  useEffect(() => {
    // Sem a posição do doador não há distância para calcular: nem gasta consulta de endereço
    if (!ativo || !posicao) return;
    let vivo = true;
    for (const endereco of enderecos) {
      geocodificarEndereco(endereco).then((encontradas) => {
        if (vivo) setCoordenadas((atuais) => ({ ...atuais, [endereco]: encontradas }));
      });
    }
    return () => {
      vivo = false;
    };
  }, [ativo, posicao, enderecos]);

  const distancias = useMemo(() => {
    const resultado = {};
    if (!posicao) return resultado;
    for (const campanha of campanhas ?? []) {
      const km = calcularDistanciaKm(posicao, coordenadas[campanha.hemocentro?.endereco]);
      if (km !== null) resultado[campanha._id] = km;
    }
    return resultado;
  }, [campanhas, posicao, coordenadas]);

  let situacao = "inativa";
  if (ativo) {
    if (posicao === undefined) situacao = "calculando";
    else situacao = posicao === null ? "sem-posicao" : "pronta";
  }

  return { distancias, situacao };
}
