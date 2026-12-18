import { Link } from "react-router-dom";
import { ROTULO_RANK } from "../../../constants/enums";
import { progressoDoNivel } from "../../../utils/conquistas";
import Icone from "../../../components/Icone";
import "./NivelDoador.css";

/**
 * Atalho para as conquistas (Sprint 3, artefato 4, wireframe 6 de Meus agendamentos): o nível
 * atual e quanto falta para o próximo, pelas faixas de utils/rank.js.
 *
 * - totalDoacoes: o `qtdDoacoes` do doador
 */
export default function NivelDoador({ totalDoacoes }) {
  const { rank, proximo, falta } = progressoDoNivel(totalDoacoes);
  const doacoes = `${totalDoacoes} ${totalDoacoes === 1 ? "doação" : "doações"}`;

  return (
    <Link to="/conquistas" className="nivel-doador">
      <span className="nivel-doador__icone" aria-hidden="true">
        <Icone nome="pessoa" tamanho={22} />
      </span>
      <span className="nivel-doador__texto">
        <strong>
          Nível {ROTULO_RANK[rank]} · {doacoes}
        </strong>
        <span>
          {proximo
            ? `Falta ${falta} ${falta === 1 ? "doação" : "doações"} para o nível ${ROTULO_RANK[proximo.rank]}. Veja as suas conquistas.`
            : "Você chegou ao nível mais alto. Veja as suas conquistas."}
        </span>
      </span>
    </Link>
  );
}
