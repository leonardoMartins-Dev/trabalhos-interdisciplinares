import { ROTULO_PRIORIDADE, ROTULO_STATUS_CAMPANHA } from "../../../utils/campanhas";
import "./SeloPrioridade.css";

/**
 * Selo da campanha: a prioridade (Crítica, Alta, Média) quando ela está ativa; nas outras
 * (agendada, encerrada) não há prioridade, então o selo mostra o status.
 * A cor reforça, mas o texto sempre diz o que é (a marca é vermelha: cor sozinha não basta).
 */
export default function SeloPrioridade({ prioridade, status }) {
  const rotulo = prioridade ? ROTULO_PRIORIDADE[prioridade] : ROTULO_STATUS_CAMPANHA[status];
  const variante = prioridade ? prioridade.toLowerCase() : "status";

  return (
    <span className={`selo-prioridade selo-prioridade--${variante}`}>
      {prioridade && <span className="sr-only">Prioridade </span>}
      {rotulo}
    </span>
  );
}
