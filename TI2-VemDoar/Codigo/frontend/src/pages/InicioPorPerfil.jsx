import { PERFIL } from "../constants/enums";
import { useAuth } from "../features/auth/authContext";
import PainelHemocentroPage from "../features/painel/pages/PainelHemocentroPage";
import InicioDoadorPage from "../features/doadores/pages/InicioDoadorPage";

/**
 * O que a rota /inicio mostra, conforme quem entrou:
 *   hemocentro → o painel (Gabriel Sousa Aguiar, artefato 3 da Sprint 3)
 *   doador     → Início do doador (Igor, artefato 6 da Sprint 3)
 */
export default function InicioPorPerfil() {
  const { usuario } = useAuth();

  return usuario.perfil === PERFIL.HEMOCENTRO ? <PainelHemocentroPage /> : <InicioDoadorPage />;
}
