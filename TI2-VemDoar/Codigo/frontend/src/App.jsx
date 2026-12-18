import { Route, Routes } from "react-router-dom";
import { PERFIL } from "./constants/enums";
import AcessoPage from "./features/auth/pages/AcessoPage";
import RotaProtegida from "./features/auth/RotaProtegida";
import CadastroCampanhaPage from "./features/campanhas/pages/CadastroCampanhaPage";
import CampanhasPage from "./features/campanhas/pages/CampanhasPage";
import DetalheCampanhaPage from "./features/campanhas/pages/DetalheCampanhaPage";
import AgendarDoacaoPage from "./features/agendamentos/pages/AgendarDoacaoPage";
import PerfilPage from "./features/doadores/pages/PerfilPage";
import PreTriagemPage from "./features/quiz/pages/PreTriagemPage";
import QuizPage from "./features/quiz/pages/QuizPage";
import QuizzesPage from "./features/quiz/pages/QuizzesPage";
import AcessoHemocentroPage from "./features/hemocentros/pages/AcessoHemocentroPage";
import EquipePage from "./features/hemocentros/pages/EquipePage";
import HorariosPage from "./features/hemocentros/pages/HorariosPage";
import BoasVindas from "./pages/BoasVindas";
import InicioPorPerfil from "./pages/InicioPorPerfil";
import NaoEncontrada from "./pages/NaoEncontrada";
import AgendadosPage from "./features/agendamentos/pages/AgendadosPage";
import MeusAgendamentosPage from "./features/agendamentos/pages/MeusAgendamentosPage";
import ConquistasPage from "./features/doadores/pages/ConquistasPage";
import HemocentrosPage from "./features/doadores/pages/HemocentrosPage";
import NotificacoesPage from "./features/notificacoes/pages/NotificacoesPage";

// Rotas da aplicação. Cada membro adiciona aqui as rotas das suas telas.
// Telas que exigem login vão dentro de <RotaProtegida>.
export default function App() {
  return (
    <Routes>
      {/* João Pedro: boas-vindas (escolhe entre doador e hemocentro) */}
      <Route path="/" element={<BoasVindas />} />

      {/* Leonardo Martins: cadastro do doador + login */}
      <Route path="/cadastro" element={<AcessoPage aba="cadastro" />} />
      <Route path="/login" element={<AcessoPage aba="login" />} />

      {/* João Pedro (Registrar Hemocentro): cadastro + login do hemocentro */}
      <Route path="/hemocentro/cadastro" element={<AcessoHemocentroPage aba="cadastro" />} />
      <Route path="/hemocentro/login" element={<AcessoHemocentroPage aba="login" />} />

      {/* Doador: Início; hemocentro: painel de acompanhamento */}
      <Route
        path="/inicio"
        element={
          <RotaProtegida>
            <InicioPorPerfil />
          </RotaProtegida>
        }
      />
      {/* Igor (Início do doador): hemocentros perto de você, só doador */}
      <Route
        path="/hemocentros"
        element={
          <RotaProtegida perfis={[PERFIL.DOADOR]}>
            <HemocentrosPage />
          </RotaProtegida>
        }
      />

      {/* Henrique (Ver Campanhas): lista e detalhes. Na lista fica o filtro do Gabriel Aguiar
          (Filtrar Campanhas); nos detalhes, o editar e o excluir dele (Editar e Deletar) */}
      <Route
        path="/campanhas"
        element={
          <RotaProtegida>
            <CampanhasPage />
          </RotaProtegida>
        }
      />
      <Route
        path="/campanhas/:id"
        element={
          <RotaProtegida>
            <DetalheCampanhaPage />
          </RotaProtegida>
        }
      />
      {/* Leonardo (Agendar doação): só doador */}
      <Route
        path="/campanhas/:id/agendar"
        element={
          <RotaProtegida perfis={[PERFIL.DOADOR]}>
            <AgendarDoacaoPage />
          </RotaProtegida>
        }
      />

      {/* Gabriel Mota (Cadastrar Campanha): só hemocentro */}
      <Route
        path="/campanhas/nova"
        element={
          <RotaProtegida perfis={[PERFIL.HEMOCENTRO]}>
            <CadastroCampanhaPage />
          </RotaProtegida>
        }
      />

      {/* João Pedro (Dados e equipe do hemocentro): só hemocentro */}
      <Route
        path="/hemocentro/equipe"
        element={
          <RotaProtegida perfis={[PERFIL.HEMOCENTRO]}>
            <EquipePage />
          </RotaProtegida>
        }
      />

      {/* Gabriel Mota (Cadastrar horários disponíveis): só hemocentro */}
      <Route
        path="/hemocentro/horarios"
        element={
          <RotaProtegida perfis={[PERFIL.HEMOCENTRO]}>
            <HorariosPage />
          </RotaProtegida>
        }
      />

      {/* Igor (Perfil do doador): só doador */}
      <Route
        path="/perfil"
        element={
          <RotaProtegida perfis={[PERFIL.DOADOR]}>
            <PerfilPage />
          </RotaProtegida>
        }
      />
      {/* Henrique (Meus agendamentos e Conquistas): só doador */}
      <Route
        path="/agendamentos"
        element={
          <RotaProtegida perfis={[PERFIL.DOADOR]}>
            <MeusAgendamentosPage />
          </RotaProtegida>
        }
      />
      <Route
        path="/conquistas"
        element={
          <RotaProtegida perfis={[PERFIL.DOADOR]}>
            <ConquistasPage />
          </RotaProtegida>
        }
      />

      {/* Gabriel Mota (Notificações e lembretes, Sprint 3): só doador; abre pelo sino do menu */}
      <Route
        path="/notificacoes"
        element={
          <RotaProtegida perfis={[PERFIL.DOADOR]}>
            <NotificacoesPage />
          </RotaProtegida>
        }
      />

      {/* João Pedro (Quizzes informativos): lista dos quizzes, só doador */}
      <Route
        path="/quiz"
        element={
          <RotaProtegida perfis={[PERFIL.DOADOR]}>
            <QuizzesPage />
          </RotaProtegida>
        }
      />
      <Route
        path="/quiz/:id"
        element={
          <RotaProtegida perfis={[PERFIL.DOADOR]}>
            <QuizPage />
          </RotaProtegida>
        }
      />

      <Route
        path="/pre-triagem"
        element={
          <RotaProtegida perfis={[PERFIL.DOADOR]}>
            <PreTriagemPage />
          </RotaProtegida>
        }
      />
      {/* Gabriel Sousa (gerenciador de agendamentos): para hemocentro */}
        <Route
          path="/campanhas/:id/agendados"
          element={
          <RotaProtegida perfis={[PERFIL.HEMOCENTRO]}>
          <AgendadosPage />
          </RotaProtegida>
      }
/>
      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  );
}
