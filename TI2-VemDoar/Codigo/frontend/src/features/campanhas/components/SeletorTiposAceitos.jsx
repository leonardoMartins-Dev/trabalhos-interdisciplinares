import { useId } from "react";
import Icone from "../../../components/Icone";
import { TIPOS_SANGUINEOS } from "../../../constants/enums";
// Mesmo visual da matriz de tipos do cadastro do doador
import "../../doadores/components/SeletorTipoSanguineo.css";
import "./SeletorTiposAceitos.css";

// Matriz ABO × Rh: Rh+ na primeira linha, Rh− na segunda (sem "Não sei")
const POSITIVOS = TIPOS_SANGUINEOS.filter((tipo) => tipo.fator === "+");
const NEGATIVOS = TIPOS_SANGUINEOS.filter((tipo) => tipo.fator === "−");
const OPCOES = [...POSITIVOS, ...NEGATIVOS];
const TODOS = OPCOES.map((tipo) => tipo.valor);

/**
 * Tipos sanguíneos que a campanha pede (vários). Os 8 tipos ficam à vista como caixas de
 * marcar, na mesma matriz do cadastro do doador, e um atalho marca ou desmarca todos.
 *
 * - valor: lista de enums ["O_NEGATIVO", "A_NEGATIVO"]
 * - onChange(novaLista): recebe a lista inteira, já atualizada
 */
export default function SeletorTiposAceitos({ name = "tiposSanguineosAceitos", valor = [], onChange, onBlur, erro }) {
  const id = useId();
  const idAjuda = `${id}-ajuda`;
  const todosMarcados = TODOS.every((tipo) => valor.includes(tipo));

  const alternar = (tipo) =>
    onChange(valor.includes(tipo) ? valor.filter((atual) => atual !== tipo) : [...valor, tipo]);

  return (
    <fieldset className={`tipos tipos-aceitos ${erro ? "tipos--erro" : ""}`.trim()} aria-describedby={idAjuda}>
      <legend className="campo__rotulo">Tipos sanguíneos que a campanha pede</legend>

      <div className="tipos__grade tipos-aceitos__grade">
        {OPCOES.map((tipo) => (
          <label key={tipo.valor} className="tipos__opcao">
            <input
              type="checkbox"
              className="tipos__radio"
              name={name}
              value={tipo.valor}
              checked={valor.includes(tipo.valor)}
              onChange={() => alternar(tipo.valor)}
              onBlur={onBlur}
            />
            <span className="tipos__face">
              <span aria-hidden="true">
                {tipo.grupo}
                <span className="tipos__fator">{tipo.fator}</span>
              </span>
              <span className="sr-only">{tipo.falado}</span>
            </span>
          </label>
        ))}
      </div>

      <div className="tipos-aceitos__rodape">
        {erro ? (
          <p id={idAjuda} className="campo__erro">
            <Icone nome="alerta" tamanho={16} />
            <span>{erro}</span>
          </p>
        ) : (
          <p id={idAjuda} className="campo__dica">
            Marque todos os tipos que o hemocentro precisa receber.
          </p>
        )}
        <button
          type="button"
          className="botao botao--link tipos-aceitos__atalho"
          onClick={() => onChange(todosMarcados ? [] : TODOS)}
        >
          {todosMarcados ? "Desmarcar todos" : "Marcar todos"}
        </button>
      </div>
    </fieldset>
  );
}
