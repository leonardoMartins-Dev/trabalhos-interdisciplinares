import { useCallback, useState } from "react";
import { Link, Navigate, NavLink, useLocation, useNavigate } from "react-router-dom";
import Icone from "../../../components/Icone";
import Logo from "../../../components/Logo";
import { PERFIL, RANK_DOADOR } from "../../../constants/enums";
import CadastroDoadorForm from "../../doadores/components/CadastroDoadorForm";
import CartaoDoador from "../../doadores/components/CartaoDoador";
import { useAuth } from "../authContext";
import LoginForm from "../components/LoginForm";
import SeletorPerfil from "../components/SeletorPerfil";
import "./AcessoPage.css";

const TEXTOS = {
  cadastro: {
    tituloAba: "Cadastro · VemDoar",
    titulo: "Crie sua conta de doador",
    subtitulo: "Telefone e peso você completa depois, no seu perfil.",
    painel:
      "Ao se cadastrar, você passa a fazer parte de uma comunidade ativa que responde rapidamente a situações críticas de estoque de sangue.",
  },
  login: {
    tituloAba: "Login · VemDoar",
    titulo: "Entre na sua conta",
    subtitulo: "Use o e-mail e a senha do seu cadastro.",
    painel: "Entre para ver as campanhas de doação e acompanhar o seu cartão de doador.",
  },
};

/**
 * Tela de acesso do doador: abas Cadastro e Login (elemento 1 do wireframe).
 * Cada aba é uma rota (/cadastro e /login): troca sem recarregar a página e
 * dá para mandar o link direto de uma delas.
 */
export default function AcessoPage({ aba }) {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [previa, setPrevia] = useState({ nome: "", tipoSanguineo: "" });

  const atualizarPrevia = useCallback((dados) => setPrevia(dados), []);

  const irParaLogin = useCallback(
    (doador) => navigate("/login", { state: { aviso: "cadastro", email: doador.email } }),
    [navigate]
  );

  // Já está logado: não faz sentido ver cadastro/login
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
          <p className="acesso__manchete">Conectando esperança e salvando vidas.</p>
          <p className="acesso__apoio">{textos.painel}</p>
        </div>

        {aba === "cadastro" && (
          <CartaoDoador
            previa
            className="acesso__cartao"
            nome={previa.nome.trim()}
            tipoSanguineo={previa.tipoSanguineo}
            rank={RANK_DOADOR.INICIANTE}
            qtdDoacoes={0}
          />
        )}

        <p className="acesso__rodape">Uma única doação pode salvar até quatro vidas.</p>
      </aside>

      <main className="acesso__conteudo">
        <div className="acesso__coluna">
          <Link to="/" className="acesso__voltar">
            <Icone nome="voltar" tamanho={18} />
            Voltar para a página inicial
          </Link>

          <SeletorPerfil aba={aba} />

          <nav className="abas" aria-label="Cadastro ou login">
            <NavLink to="/cadastro" className="abas__aba" replace>
              Cadastro
            </NavLink>
            <NavLink to="/login" className="abas__aba" replace>
              Login
            </NavLink>
          </nav>

          <header className="acesso__cabecalho">
            <h1 className="acesso__titulo">{textos.titulo}</h1>
            <p className="acesso__subtitulo">{textos.subtitulo}</p>
          </header>

          {aba === "cadastro" ? (
            <CadastroDoadorForm onCadastrado={irParaLogin} onPrevia={atualizarPrevia} />
          ) : (
            <>
              <LoginForm
                key={location.key}
                perfil={PERFIL.DOADOR}
                emailInicial={location.state?.email ?? ""}
                avisoCadastro={vemDoCadastro}
              />
              <p className="acesso__troca">
                Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
