import { ROTULO_STATUS_AGENDAMENTO } from "../../../utils/agendados";
import "./SeloSituacao.css";

/**
 * Selo da situação do agendamento (Pendente, Confirmado, Concluído, Cancelado).
 * O texto sempre aparece: a cor sozinha não diz a situação (DESIGN.md, "Erro não é só cor").
 * Usado em "Meus agendamentos" (Henrique).
 */
export default function SeloSituacao({ status }) {
  return (
    <span className={`selo-situacao selo-situacao--${String(status).toLowerCase()}`}>
      {ROTULO_STATUS_AGENDAMENTO[status] ?? status}
    </span>
  );
}
