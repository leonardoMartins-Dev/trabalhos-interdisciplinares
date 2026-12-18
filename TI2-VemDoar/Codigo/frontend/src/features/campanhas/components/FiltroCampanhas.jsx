import { TIPOS_SANGUINEOS } from "../../../constants/enums";
import {
  FILTROS_VAZIOS,
  PRIORIDADE_CAMPANHA,
  ROTULO_PRIORIDADE,
  ROTULO_STATUS_CAMPANHA,
  STATUS_CAMPANHA,
} from "../../../utils/campanhas";
import "./FiltroCampanhas.css";

const TIPOS = TIPOS_SANGUINEOS.filter((tipo) => tipo.grupo); // os 8 tipos, sem "Não sei"
const PRIORIDADES = Object.values(PRIORIDADE_CAMPANHA).map((valor) => ({ valor, rotulo: ROTULO_PRIORIDADE[valor] }));
const STATUS = Object.values(STATUS_CAMPANHA).map((valor) => ({ valor, rotulo: ROTULO_STATUS_CAMPANHA[valor] }));

/**
 * Filtrar Campanhas (Gabriel Aguiar). Painel que abre pelo botão "Filtrar" da lista.
 * Cada opção é uma caixa de marcar com cara de etiqueta; o filtro vale na hora, sem botão
 * "aplicar". A regra (o que combina com o quê) está em utils/campanhas.js → filtrarCampanhas.
 *
 * - filtros: { tipos: [], prioridades: [], status: [] }
 * - onChange(novosFiltros)
 * - ehHemocentro: o hemocentro filtra por situação (vê ativas, agendadas e encerradas);
 *   o doador, por prioridade (só vê campanhas ativas)
 * - total / visiveis: para o "Mostrando 2 de 5 campanhas"
 */
export default function FiltroCampanhas({ id, filtros, onChange, ehHemocentro, total, visiveis }) {
  const alternar = (grupo, valor) => {
    const atuais = filtros[grupo];
    onChange({
      ...filtros,
      [grupo]: atuais.includes(valor) ? atuais.filter((item) => item !== valor) : [...atuais, valor],
    });
  };

  const grupo = (nome, legenda, opcoes, { sangue = false } = {}) => (
    <fieldset className="filtro__grupo">
      <legend className="filtro__legenda">{legenda}</legend>
      <div className="filtro__opcoes">
        {opcoes.map((opcao) => (
          <label key={opcao.valor} className={`filtro__opcao ${sangue ? "filtro__opcao--sangue" : ""}`.trim()}>
            <input
              type="checkbox"
              className="filtro__caixa"
              checked={filtros[nome].includes(opcao.valor)}
              onChange={() => alternar(nome, opcao.valor)}
            />
            <span className="filtro__etiqueta">
              <span aria-hidden={opcao.falado ? true : undefined}>{opcao.rotulo}</span>
              {opcao.falado && <span className="sr-only">{opcao.falado}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  const algumFiltro = visiveis !== total;

  return (
    <section id={id} className="filtro" aria-label="Filtros das campanhas">
      <div className="filtro__grupos">
        {grupo("tipos", "Tipo sanguíneo", TIPOS, { sangue: true })}
        {ehHemocentro
          ? grupo("status", "Situação", STATUS)
          : grupo("prioridades", "Prioridade", PRIORIDADES)}
      </div>

      <footer className="filtro__rodape">
        <p className="filtro__contagem" role="status">
          {algumFiltro
            ? `Mostrando ${visiveis} de ${total} ${total === 1 ? "campanha" : "campanhas"}`
            : `${total} ${total === 1 ? "campanha" : "campanhas"}`}
        </p>
        <button type="button" className="botao botao--link filtro__limpar" onClick={() => onChange(FILTROS_VAZIOS)}>
          Limpar filtros
        </button>
      </footer>
    </section>
  );
}
