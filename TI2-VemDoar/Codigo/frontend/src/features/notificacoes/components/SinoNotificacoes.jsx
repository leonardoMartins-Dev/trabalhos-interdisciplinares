import { NavLink } from "react-router-dom";
import Icone from "../../../components/Icone";
import { useAuth } from "../../auth/authContext";
import useNotificacoes from "../useNotificacoes";
import "./SinoNotificacoes.css";

/**
 * Sino do menu (wireframe 1): abre /notificacoes e mostra quantas não lidas existem.
 * Só aparece para o doador. O número se atualiza ao abrir o app e a cada 30 segundos (RNF-01).
 */
export default function SinoNotificacoes() {
  const { usuario } = useAuth();
  const { naoLidas } = useNotificacoes(usuario);

  const descricao =
    naoLidas === 0
      ? "Notificações, nenhuma nova"
      : `Notificações, ${naoLidas} ${naoLidas === 1 ? "nova" : "novas"}`;

  return (
    <NavLink to="/notificacoes" className="sino" aria-label={descricao} title={descricao}>
      <Icone nome="sino" tamanho={20} />
      {naoLidas > 0 && (
        <span className="sino__contador" aria-hidden="true">
          {naoLidas > 9 ? "9+" : naoLidas}
        </span>
      )}
    </NavLink>
  );
}
