import { useCallback } from "react";
import { Link, Navigate, NavLink, useLocation, useNavigate } from "react-router-dom";
import Icone from "../../../components/Icone";
import Logo from "../../../components/Logo";
import { PERFIL } from "../../../constants/enums";
import { useAuth } from "../../auth/authContext";
import LoginForm from "../../auth/components/LoginForm";
import SeletorPerfil from "../../auth/components/SeletorPerfil";
import CadastroHemocentroForm from "../components/CadastroHemocentroForm";
import "../../auth/pages/AcessoPage.css";

const TEXTOS = {
  cadastro: {
    tituloAba: "Cadastro de hemocentro · VemDoar",
    titulo: "Cadastre seu hemocentro",
    subtitulo: "Telefone e local de coleta você completa depois.",
  },
  login: {
    tituloAba: "Login de hemocentro · VemDoar",
    titulo: "Entre como hemocentro",
    subtitulo: "Use o e-mail institucional e a senha do cadastro.",
  },
};

export default function AcessoHemocentroPage({ aba }) {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const irParaLogin = useCallback(
    ({ email }) => navigate("/hemocentro/login", { state: { aviso: "cadastro", email } }),
    [navigate]
  );

  if (usuario) {
    return <Navigate to={location.state?.voltarPara || "/inicio"} replace />;
  }

  const textos = TEXTOS[aba];
  const vemDoCadastro = aba === "login" && location.state?.aviso === "cadastro";

  return (
    <div className={`acesso acesso--${aba}`}>
      <title>{textos.tituloAba}</title>

      <aside className="acesso__painel">
        <Logo variante="clara" />

        <div className="acesso__mensagem">
          <p className="acesso__manchete">Apoie a sua comunidade regional de saúde.</p>
          <p className="acesso__apoio">
            Publique campanhas direcionadas e convoque doadores cadastrados de maneira direta,
            rápida e eficiente.
          </p>
        </div>

        <p className="acesso__rodape">Doação de sangue é gratuita, voluntária e salva vidas.</p>
      </aside>

      <main className="acesso__conteudo">
        <div className="acesso__coluna">
          <Link to="/" className="acesso__voltar">
            <Icone nome="voltar" tamanho={18} />
            Voltar para a página inicial
          </Link>

          <SeletorPerfil aba={aba} />

          <nav className="abas" aria-label="Cadastro ou login do hemocentro">
            <NavLink to="/hemocentro/cadastro" className="abas__aba" replace>
              Cadastro
            </NavLink>
            <NavLink to="/hemocentro/login" className="abas__aba" replace>
              Login
            </NavLink>
          </nav>

          <header className="acesso__cabecalho">
            <h1 className="acesso__titulo">{textos.titulo}</h1>
            <p className="acesso__subtitulo">{textos.subtitulo}</p>
          </header>

          {aba === "cadastro" ? (
            <CadastroHemocentroForm onCadastrado={irParaLogin} />
          ) : (
            <>
              <LoginForm
                key={location.key}
                perfil={PERFIL.HEMOCENTRO}
                emailInicial={location.state?.email ?? ""}
                avisoCadastro={vemDoCadastro}
              />
              <p className="acesso__troca">
                Ainda não cadastrou o hemocentro? <Link to="/hemocentro/cadastro">Cadastre aqui</Link>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
