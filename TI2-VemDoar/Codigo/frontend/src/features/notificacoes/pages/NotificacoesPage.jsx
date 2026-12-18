import { useState } from "react";
import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { confirmarPresenca } from "../../../services/agendamentoService";
import { marcarComoLidas } from "../../../services/notificacaoService";
import { useAuth } from "../../auth/authContext";
import CartaoNotificacao from "../components/CartaoNotificacao";
import useNotificacoes, { avisarMudancaNasNotificacoes } from "../useNotificacoes";
import "./NotificacoesPage.css";

/**
 * Notificações (Gabriel Mota, Sprint 3, artefato 2). Só doador. Rota: /notificacoes (sino do menu).
 *
 * Numeração do wireframe: 1 sino com as não lidas (no MenuNavegacao) · 2 Marcar todas como lidas ·
 * 3 lembrete do agendamento · 4 Vou comparecer · 5 campanha urgente compatível · 6 próxima doação ·
 * 7 não lidas com fundo destacado, da mais nova para a mais antiga.
 *
 * A tela só lê e grava pelas services: as regras de cada tipo ficam em utils/notificacoes.js e as
 * da confirmação de presença em agendamentoService.confirmarPresenca.
 */
export default function NotificacoesPage() {
  const { usuario } = useAuth();
  const { notificacoes, naoLidas, falhou, atualizadoEm, atualizar } = useNotificacoes(usuario);

  const [marcando, setMarcando] = useState(false);
  const [confirmando, setConfirmando] = useState(null); // agendamentoId gravando
  const [aviso, setAviso] = useState(null); // { tipo, titulo, texto }

  const marcarTodas = async () => {
    setMarcando(true);
    setAviso(null);
    try {
      const resultado = await marcarComoLidas(usuario);
      if (!resultado.ok) {
        setAviso({ tipo: "erro", titulo: "Não foi possível marcar como lidas.", texto: resultado.erros.geral });
      }
    } catch (erro) {
      console.error("Erro ao marcar as notificações como lidas:", erro);
      setAviso({ tipo: "erro", titulo: "Não foi possível marcar como lidas.", texto: "Confira a conexão e tente de novo." });
    }
    setMarcando(false);
    avisarMudancaNasNotificacoes();
  };

  const vouComparecer = async (agendamentoId) => {
    setConfirmando(agendamentoId);
    setAviso(null);
    try {
      const resultado = await confirmarPresenca(agendamentoId, usuario);
      setAviso(
        resultado.ok
          ? {
              tipo: "sucesso",
              titulo: "Presença confirmada.",
              texto: "Obrigado! O hemocentro já vê que você vai.",
            }
          : { tipo: "erro", titulo: "Não foi possível confirmar a presença.", texto: resultado.erros.geral }
      );
    } catch (erro) {
      console.error("Erro ao confirmar a presença:", erro);
      setAviso({ tipo: "erro", titulo: "Não foi possível confirmar a presença.", texto: "Confira a conexão e tente de novo." });
    }
    setConfirmando(null);
    avisarMudancaNasNotificacoes();
  };

  return (
    <div className="notificacoes">
      <title>{naoLidas > 0 ? `(${naoLidas}) Notificações · VemDoar` : "Notificações · VemDoar"}</title>
      <MenuNavegacao />

      <main className="notificacoes__conteudo">
        <header className="notificacoes__cabecalho">
          <div>
            <h1 className="notificacoes__titulo">Notificações</h1>
            <p className="notificacoes__subtitulo">
              Seus lembretes e as campanhas que precisam do seu tipo sanguíneo.
            </p>
          </div>
          <Botao variante="secundario" onClick={marcarTodas} carregando={marcando} disabled={naoLidas === 0}>
            Marcar todas como lidas
          </Botao>
        </header>

        {aviso && (
          <Mensagem tipo={aviso.tipo} titulo={aviso.titulo}>
            {aviso.texto}
          </Mensagem>
        )}

        {falhou && (
          <div className="notificacoes__falha">
            <Mensagem tipo="erro" titulo="Não foi possível carregar as notificações.">
              Confira a conexão e tente de novo.
            </Mensagem>
            <Botao variante="secundario" onClick={atualizar}>
              Tentar de novo
            </Botao>
          </div>
        )}

        {!falhou && notificacoes === null && (
          <p className="notificacoes__estado" role="status">
            Carregando as suas notificações…
          </p>
        )}

        {notificacoes?.length === 0 && (
          <section className="notificacoes__vazio">
            <h2>Nenhuma notificação por enquanto</h2>
            <p>
              Aqui aparecem o lembrete do seu próximo agendamento, as campanhas urgentes para o seu
              tipo sanguíneo e o aviso de quando você puder doar de novo.
            </p>
            <Link to="/campanhas" className="botao botao--secundario">
              Ver campanhas
            </Link>
          </section>
        )}

        {notificacoes?.length > 0 && (
          <ul className="notificacoes__lista" aria-label="Notificações, da mais nova para a mais antiga">
            {notificacoes.map((notificacao) => (
              <CartaoNotificacao
                key={notificacao.id}
                notificacao={notificacao}
                agora={atualizadoEm}
                confirmando={confirmando === notificacao.agendamentoId}
                onConfirmarPresenca={vouComparecer}
              />
            ))}
          </ul>
        )}

        <p className="notificacoes__rodape">
          A lista se atualiza sozinha a cada 30 segundos enquanto o VemDoar está aberto. Notificações
          lidas ficam sem destaque.
        </p>
      </main>
    </div>
  );
}
