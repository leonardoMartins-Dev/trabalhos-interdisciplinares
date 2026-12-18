import { NavLink } from "react-router-dom";

// Rotas de cada perfil para cada aba (cadastro ou login)
const ROTAS = {
  doador: { cadastro: "/cadastro", login: "/login" },
  hemocentro: { cadastro: "/hemocentro/cadastro", login: "/hemocentro/login" },
};

/**
 * Alterna entre a tela de acesso do doador e a do hemocentro, mantendo a aba atual
 * (quem está no login do doador vai para o login do hemocentro, e vice-versa).
 * Usado em AcessoPage e AcessoHemocentroPage.
 */
export default function SeletorPerfil({ aba }) {
  return (
    <div className="seletor-perfil">
      <span className="seletor-perfil__rotulo" id="seletor-perfil-rotulo">
        Você é
      </span>
      <nav className="abas" aria-labelledby="seletor-perfil-rotulo">
        <NavLink to={ROTAS.doador[aba]} className="abas__aba" replace end>
          Doador
        </NavLink>
        <NavLink to={ROTAS.hemocentro[aba]} className="abas__aba" replace end>
          Hemocentro
        </NavLink>
      </nav>
    </div>
  );
}
