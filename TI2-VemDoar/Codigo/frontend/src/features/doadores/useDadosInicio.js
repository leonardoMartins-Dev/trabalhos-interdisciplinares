import { useEffect, useMemo, useState } from "react";
import { listarCampanhasVisiveis } from "../../services/campanhaService";
import { listarHemocentrosPublicos } from "../../services/hemocentroService";
import { listarAgendamentosDoDoador } from "../../services/agendamentoService";
import { buscarDoadorPorId } from "../../services/doadorService";
import { geocodificarEndereco, obterPosicaoAtual } from "../../services/localizacaoService";
import { calcularDistanciaKm } from "../../utils/distancia";
import { ordenarHemocentros } from "../../utils/inicio";

const COORDENADAS_VAZIAS = Object.freeze({});

export default function useDadosInicio(usuario) {
  const [tentativa, setTentativa] = useState(0);
  const [resultado, setResultado] = useState({ chave: null, dados: null });
  const [falhaCarregamento, setFalhaCarregamento] = useState(null);
  const [localizacao, setLocalizacao] = useState({ chave: null, posicao: undefined, falha: false });
  const [geocodificacao, setGeocodificacao] = useState({ chave: null, coordenadas: {}, falha: false });
  const chave = `${usuario._id}:${tentativa}`;

  useEffect(() => {
    let ativo = true;

    Promise.all([
      buscarDoadorPorId(usuario._id),
      listarCampanhasVisiveis(usuario),
      listarHemocentrosPublicos(),
      listarAgendamentosDoDoador(usuario._id, usuario),
    ])
      .then(([doador, campanhas, hemocentros, agendamentos]) => {
        if (!doador) throw new Error("Perfil do doador não encontrado.");
        if (ativo) setResultado({ chave, dados: { doador, campanhas, hemocentros, agendamentos } });
      })
      .catch(() => {
        if (ativo) setFalhaCarregamento(chave);
      });

    return () => {
      ativo = false;
    };
  }, [chave, usuario]);

  useEffect(() => {
    let ativo = true;

    obterPosicaoAtual()
      .then((encontrada) => {
        if (ativo) setLocalizacao({ chave, posicao: encontrada, falha: false });
      })
      .catch(() => {
        if (ativo) setLocalizacao({ chave, posicao: null, falha: true });
      });

    return () => {
      ativo = false;
    };
  }, [chave]);

  const dados = resultado.chave === chave ? resultado.dados : null;
  const falhou = falhaCarregamento === chave;
  const posicao = localizacao.chave === chave ? localizacao.posicao : undefined;
  const falhaLocalizacao = localizacao.chave === chave && localizacao.falha;
  const chaveGeocodificacao = `${chave}:${posicao?.latitude ?? ""}:${posicao?.longitude ?? ""}`;
  const coordenadas =
    geocodificacao.chave === chaveGeocodificacao
      ? geocodificacao.coordenadas
      : COORDENADAS_VAZIAS;
  const falhaGeocodificacao =
    geocodificacao.chave === chaveGeocodificacao && geocodificacao.falha;

  useEffect(() => {
    if (!dados || !posicao) return undefined;
    let ativo = true;
    const enderecos = [...new Set(dados.hemocentros.map(({ endereco }) => endereco).filter(Boolean))];

    Promise.all(
      enderecos.map(async (endereco) => [endereco, await geocodificarEndereco(endereco)])
    )
      .then((resultado) => {
        if (ativo) {
          setGeocodificacao({
            chave: chaveGeocodificacao,
            coordenadas: Object.fromEntries(resultado),
            falha: false,
          });
        }
      })
      .catch(() => {
        if (ativo) setGeocodificacao({ chave: chaveGeocodificacao, coordenadas: {}, falha: true });
      });

    return () => {
      ativo = false;
    };
  }, [dados, posicao, chaveGeocodificacao]);

  const hemocentros = useMemo(() => {
    const lista = (dados?.hemocentros ?? []).map((hemocentro) => ({
      ...hemocentro,
      coordenadas: coordenadas[hemocentro.endereco] ?? null,
    }));
    return ordenarHemocentros(lista, posicao);
  }, [dados, coordenadas, posicao]);

  const distancias = useMemo(() => {
    const resultado = {};
    if (!dados || !posicao) return resultado;

    for (const campanha of dados.campanhas) {
      const endereco = campanha.hemocentro?.endereco;
      const distancia = calcularDistanciaKm(posicao, coordenadas[endereco]);
      if (distancia !== null) resultado[campanha._id] = distancia;
    }
    return resultado;
  }, [dados, posicao, coordenadas]);

  const tentarDeNovo = () => setTentativa((atual) => atual + 1);

  return {
    ...dados,
    hemocentros,
    distancias,
    posicao,
    carregando: dados === null && !falhou,
    falhou,
    falhaLocalizacao,
    falhaGeocodificacao,
    tentarDeNovo,
  };
}
