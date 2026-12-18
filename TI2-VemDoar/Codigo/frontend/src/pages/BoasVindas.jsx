import { Link, Navigate } from "react-router-dom";
import ilustracao from "../assets/boas-vindas.jpg";
import Logo from "../components/Logo";
import { useAuth } from "../features/auth/authContext";
import "./BoasVindas.css";

export default function BoasVindas() {
  const { usuario } = useAuth();

  if (usuario) {
    return <Navigate to="/inicio" replace />;
  }

  return (
    <div className="boas-vindas">
      <title>VemDoar · Sua doação salva vidas</title>

      <header className="boas-vindas__topo">
        <Logo />
        <div className="boas-vindas__conta">
          <span>Já tem uma conta?</span>
          <Link to="/login" className="boas-vindas__entrar">
            Entrar
          </Link>
        </div>
      </header>

      <main className="boas-vindas__conteudo">
        {/* Ilustração decorativa: alt vazio para o leitor de tela pular */}
        <img className="boas-vindas__imagem" src={ilustracao} alt="" width="1145" height="1374" />

        <section className="boas-vindas__texto">
          <h1 className="boas-vindas__marca">VemDoar</h1>
          <p className="boas-vindas__titulo">Sua doação salva vidas.</p>
          <p className="boas-vindas__descricao">
            Conectamos doadores voluntários com hemocentros em todo o Brasil de forma rápida,
            simples e totalmente segura. Faça parte desse elo de solidariedade.
          </p>

          <p className="boas-vindas__pergunta">Como deseja começar?</p>
          <div className="boas-vindas__botoes">
            <Link to="/cadastro" className="boas-vindas__botao boas-vindas__botao--primario">
              Sou Doador
            </Link>
            <Link
              to="/hemocentro/cadastro"
              className="boas-vindas__botao boas-vindas__botao--secundario"
            >
              Sou Hemocentro
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
