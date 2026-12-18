import { useId } from "react";
import Icone from "../../../components/Icone";
import { TIPO_SANGUINEO, TIPOS_SANGUINEOS } from "../../../constants/enums";
import "./SeletorTipoSanguineo.css";

// Ordem na tela: primeira linha Rh+, segunda linha Rh−, e "Não sei" ocupando as duas
const POSITIVOS = TIPOS_SANGUINEOS.filter((tipo) => tipo.fator === "+");
const NEGATIVOS = TIPOS_SANGUINEOS.filter((tipo) => tipo.fator === "−");
const NAO_SEI = TIPOS_SANGUINEOS.find((tipo) => tipo.valor === TIPO_SANGUINEO.DESCONHECIDO);
const OPCOES = [...POSITIVOS, ...NEGATIVOS, NAO_SEI];

/**
 * Escolha do tipo sanguíneo (elemento 4 do wireframe).
 * No lugar de um <select>, os 8 tipos ficam todos à vista (um toque só), como
 * botões de rádio: as setas do teclado andam entre as opções.
 * O valor é o enum da coleção: "O_POSITIVO", "DESCONHECIDO"...
 */
export default function SeletorTipoSanguineo({ name, valor, onChange, onBlur, erro }) {
  const id = useId();
  const idAjuda = `${id}-ajuda`;

  return (
    <fieldset
      className={`tipos ${erro ? "tipos--erro" : ""}`.trim()}
      aria-describedby={idAjuda}
    >
      <legend className="campo__rotulo">Tipo sanguíneo</legend>

      <div className="tipos__grade">
        {OPCOES.map((tipo) => {
          const desconhecido = tipo.valor === TIPO_SANGUINEO.DESCONHECIDO;
          return (
            <label
              key={tipo.valor}
              className={`tipos__opcao ${desconhecido ? "tipos__opcao--nao-sei" : ""}`.trim()}
            >
              <input
                type="radio"
                className="tipos__radio"
                name={name}
                value={tipo.valor}
                checked={valor === tipo.valor}
                onChange={onChange}
                onBlur={onBlur}
              />
              <span className="tipos__face">
                {desconhecido ? (
                  tipo.rotulo
                ) : (
                  <>
                    <span aria-hidden="true">
                      {tipo.grupo}
                      <span className="tipos__fator">{tipo.fator}</span>
                    </span>
                    <span className="sr-only">{tipo.falado}</span>
                  </>
                )}
              </span>
            </label>
          );
        })}
      </div>

      {erro ? (
        <p id={idAjuda} className="campo__erro">
          <Icone nome="alerta" tamanho={16} />
          <span>{erro}</span>
        </p>
      ) : (
        <p id={idAjuda} className="campo__dica">
          Não sabe? Tudo bem: o hemocentro identifica na sua primeira doação.
        </p>
      )}
    </fieldset>
  );
}
