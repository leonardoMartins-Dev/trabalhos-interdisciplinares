import { Navigate, useLocation } from "react-router-dom";
import { PERFIL } from "../../constants/enums";
import { useAuth } from "./authContext";

/**
 * Só deixa ver a página quem estiver logado.
 * Sem login → vai para o login e, depois de entrar, volta para a página que tentou abrir.
 *
 * <Route path="/campanhas" element={<RotaProtegida><Campanhas /></RotaProtegida>} />
 *
 * `perfis` limita quem pode entrar, ex.: perfis={[PERFIL.HEMOCENTRO]} na tela de
 * criar campanha. Sem `perfis`, qualquer usuário logado entra.
 * Página só de hemocentro manda para o login do hemocentro; as outras, para o do doador.
 */
export default function RotaProtegida({ children, perfis }) {
  const { usuario, motivoSaida } = useAuth();
  const location = useLocation();

  if (!usuario) {
    const soHemocentro = perfis?.length === 1 && perfis[0] === PERFIL.HEMOCENTRO;
    return (
      <Navigate
        to={soHemocentro ? "/hemocentro/login" : "/login"}
        replace
        state={{
          voltarPara: location.pathname + location.search,
          ...(motivoSaida === "sessao-expirada" ? { aviso: "sessao-expirada" } : {}),
        }}
      />
    );
  }

  if (perfis && !perfis.includes(usuario.perfil)) {
    return <Navigate to="/inicio" replace />;
  }

  return children;
}
