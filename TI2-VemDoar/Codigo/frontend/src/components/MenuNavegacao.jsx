import { startTransition } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { PERFIL } from "../constants/enums";
import { useAuth } from "../features/auth/authContext";
import SinoNotificacoes from "../features/notificacoes/components/SinoNotificacoes";
import Botao from "./Botao";
import Icone from "./Icone";
import Logo from "./Logo";
import "./MenuNavegacao.css";

// Menu do Figma da equipe. `emBreve`: a tela ainda não existe (é de outro artefato da
// Sprint 2); aparece no menu, mas sem link, para ninguém cair numa página de erro.
// Quando a rota existir no App.jsx, é só tirar o `emBreve`.
// `perfil`: o item só aparece para esse perfil; sem ele, aparece para todo mundo.
const ITENS = [
  { rotulo: "Início", para: "/inicio" },
  { rotulo: "Campanhas", para: "/campanhas" },
  { rotulo: "Horários", para: "/hemocentro/horarios", perfil: PERFIL.HEMOCENTRO },
  { rotulo: "Equipe", para: "/hemocentro/equipe", perfil: PERFIL.HEMOCENTRO },
  { rotulo: "Agendamentos", para: "/agendamentos", perfil: PERFIL.DOADOR },
  { rotulo: "Conquistas", para: "/conquistas", perfil: PERFIL.DOADOR },
  { rotulo: "Quiz", para: "/quiz", perfil: PERFIL.DOADOR },
  { rotulo: "Perfil", para: "/perfil", perfil: PERFIL.DOADOR },
];

/**
 * Barra de cima das telas de quem está logado: marca, menu, inicial do usuário e "Sair".
 * Usada pelas telas de campanhas; qualquer tela logada pode reaproveitar.
 */
export default function MenuNavegacao() {
  const { usuario, sair } = useAuth();
  const navigate = useNavigate();
  const itens = ITENS.filter((item) => !item.perfil || item.perfil === usuario.perfil);

  // Sair e trocar de página na MESMA transição: o React Router muda de página como transição
  // (prioridade baixa). Se o sair() viesse antes, a página atual ficaria um instante sem usuário
  // e a RotaProtegida mandaria para a tela de login em vez da página inicial.
  const handleSair = () => {
    startTransition(() => {
      sair();
      navigate("/", { replace: true });
    });
  };

  return (
    <header className="menu">
      <div className="menu__marca">
        <Logo />
      </div>

      <nav className="menu__navegacao" aria-label="Principal">
        <ul className="menu__lista">
          {itens.map((item) => (
            <li key={item.para}>
              {item.emBreve ? (
                <span className="menu__item menu__item--em-breve" aria-disabled="true" title="Em breve">
                  {item.rotulo}
                </span>
              ) : (
                <NavLink to={item.para} className="menu__item" end={item.para === "/inicio"}>
                  {item.rotulo}
                </NavLink>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="menu__usuario">
        {/* Gabriel Mota (Notificações, Sprint 3): sino com as não lidas, só para o doador */}
        {usuario.perfil === PERFIL.DOADOR && <SinoNotificacoes />}
        <span className="menu__avatar" aria-hidden="true">
          {usuario.nome.trim().charAt(0).toUpperCase()}
        </span>
        <span className="sr-only">Logado como {usuario.nome}</span>
        <Botao variante="secundario" onClick={handleSair}>
          <Icone nome="sair" tamanho={18} />
          Sair
        </Botao>
      </div>
    </header>
  );
}
