import { TIPOS_SANGUINEOS } from "../../../constants/enums";
import "./CarimboTipo.css";

// Os 8 tipos com grupo ABO e fator Rh ("Não sei" não é um tipo que uma campanha possa pedir)
const TIPOS_DE_CAMPANHA = TIPOS_SANGUINEOS.filter((tipo) => tipo.grupo);

/**
 * Carimbo do tipo sanguíneo da campanha (a assinatura visual do VemDoar, ver DESIGN.md).
 * Campanha com mais de um tipo mostra o primeiro no carimbo e "+N" ao lado; se aceita os 8
 * tipos, mostra "Todos". O leitor de tela lê a lista completa.
 *
 * - tamanho: "sm" (ao lado de um texto, ex.: Meus agendamentos) | "md" (card da lista) | "lg" (tela de detalhes)
 * - animar: o carimbo "bate" ao aparecer (só na tela de detalhes, uma vez)
 */
export default function CarimboTipo({ tipos = [], tamanho = "md", animar = false }) {
  const aceitos = TIPOS_DE_CAMPANHA.filter((tipo) => tipos.includes(tipo.valor));
  if (aceitos.length === 0) return null;

  const todos = aceitos.length === TIPOS_DE_CAMPANHA.length;
  const [principal] = aceitos;
  const extras = aceitos.length - 1;

  return (
    <span
      className={`carimbo-tipo carimbo-tipo--${tamanho}`}
      role="img"
      aria-label={`Tipos sanguíneos aceitos: ${todos ? "todos" : aceitos.map((tipo) => tipo.falado).join(", ")}`}
    >
      <span
        className={`carimbo-tipo__selo ${animar ? "carimbo-tipo__selo--animado" : ""} ${todos ? "carimbo-tipo__selo--todos" : ""}`.trim()}
        aria-hidden="true"
      >
        {todos ? (
          "Todos"
        ) : (
          <>
            {principal.grupo}
            <span className="carimbo-tipo__fator">{principal.fator}</span>
          </>
        )}
      </span>
      {!todos && extras > 0 && (
        <span className="carimbo-tipo__extras" aria-hidden="true">
          +{extras}
        </span>
      )}
    </span>
  );
}
