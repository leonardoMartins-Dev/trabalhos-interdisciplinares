import { tituloDaCampanha } from "../../../utils/campanhas";
import { campanhaPadraoDoFunil, montarEtapasDoFunil } from "../../../utils/painel";
import IndicadorAtualizacao from "./IndicadorAtualizacao";

/**
 * Funil de mobilização da campanha (wireframe 2 a 4): visualizações → interesses → agendamentos →
 * doações concluídas, com a porcentagem de cada etapa em relação à anterior.
 *
 * A barra é só reforço visual (aria-hidden): o número e a porcentagem estão em texto, que é o que
 * o leitor de tela lê. Trocar a campanha no seletor não busca nada: o painel já trouxe o funil
 * de todas as campanhas.
 *
 * - campanhas: de painelService, com `funil` em cada uma (da mais recente para a mais antiga)
 * - campanhaId: a campanha escolhida no seletor
 * - onEscolher(id): a pessoa trocou de campanha
 * - atualizadoEm, falhou, onAtualizar: repassados ao IndicadorAtualizacao
 */
export default function FunilCampanha({ campanhas, campanhaId, onEscolher, atualizadoEm, falhou, onAtualizar }) {
  const campanha = campanhas.find(({ _id }) => _id === campanhaId) ?? campanhaPadraoDoFunil(campanhas);
  const etapas = campanha ? montarEtapasDoFunil(campanha.funil) : [];

  return (
    <section className="painel-hemocentro__cartao" aria-labelledby="titulo-funil">
      <div className="painel-hemocentro__cartao-topo">
        <h2 id="titulo-funil">Funil da campanha</h2>
        {campanha && (
          <div className="painel-hemocentro__seletor">
            <label htmlFor="funil-campanha" className="sr-only">
              Campanha do funil
            </label>
            <select
              id="funil-campanha"
              className="campo__entrada painel-hemocentro__seletor-campo"
              value={campanha._id}
              onChange={(evento) => onEscolher(evento.target.value)}
            >
              {campanhas.map((opcao) => (
                <option key={opcao._id} value={opcao._id}>
                  {tituloDaCampanha(opcao)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {!campanha ? (
        <p className="painel-hemocentro__vazio">
          Você ainda não tem campanhas. Crie uma para acompanhar quantos doadores a viram, se interessaram,
          agendaram e doaram.
        </p>
      ) : (
        <ol className="painel-hemocentro__funil">
          {etapas.map(({ id, rotulo, detalhe, deQuem, valor, porcentagem, largura }) => (
            <li className="painel-hemocentro__etapa" key={id}>
              <div className="painel-hemocentro__etapa-texto">
                <span className="painel-hemocentro__etapa-nome">
                  {rotulo}
                  {detalhe && <span className="painel-hemocentro__etapa-detalhe"> ({detalhe})</span>}
                </span>
                <span className="painel-hemocentro__etapa-valor">
                  {valor.toLocaleString("pt-BR")}
                  {porcentagem !== null && (
                    <span className="painel-hemocentro__etapa-porcentagem">
                      {" "}
                      · {porcentagem}% {deQuem}
                    </span>
                  )}
                </span>
              </div>
              <div className="painel-hemocentro__barra" aria-hidden="true">
                <div className="painel-hemocentro__barra-cheia" style={{ width: `${largura}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}

      <IndicadorAtualizacao atualizadoEm={atualizadoEm} falhou={falhou} onTentarDeNovo={onAtualizar} />
    </section>
  );
}
