import { useEffect, useId, useRef } from "react";
import Icone from "./Icone";
import "./ui.css";

/**
 * Janela por cima da tela (<dialog> do navegador: prende o foco, fecha com Esc e devolve o
 * foco para quem abriu). Mesmo jeito do TermosDialog do cadastro.
 *
 * <Dialogo aberto={editando} titulo="Editar campanha" onFechar={() => setEditando(false)}>
 *   <div className="janela__conteudo">...</div>
 *   <footer className="janela__rodape">...botões...</footer>
 * </Dialogo>
 *
 * - aberto: mostra ou esconde
 * - onFechar: chamado ao fechar (botão X, Esc ou clique no fundo escuro)
 * - travado: enquanto salva, Esc e clique fora não fecham (o pedido já foi enviado)
 * - tamanho: "md" (formulário) | "sm" (confirmação)
 * O conteúdo só existe enquanto está aberto: ao reabrir, um formulário começa do zero.
 */
export default function Dialogo({ aberto, titulo, onFechar, travado = false, tamanho = "md", children }) {
  const dialogRef = useRef(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (aberto && !dialog.open) dialog.showModal();
    if (!aberto && dialog.open) dialog.close();
  }, [aberto]);

  const fechar = () => {
    if (!travado) dialogRef.current?.close();
  };

  // Clique no fundo escuro (fora da caixa) também fecha
  const handleClick = (e) => {
    if (e.target === dialogRef.current) fechar();
  };

  // Esc: o navegador dispara "cancel" antes de fechar
  const handleCancel = (e) => {
    if (travado) e.preventDefault();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`janela janela--${tamanho}`}
      aria-labelledby={idTitulo}
      onClose={onFechar}
      onCancel={handleCancel}
      onClick={handleClick}
    >
      {aberto && (
        <div className="janela__caixa">
          <header className="janela__cabecalho">
            <h2 id={idTitulo} className="janela__titulo">
              {titulo}
            </h2>
            <button
              type="button"
              className="janela__fechar"
              onClick={fechar}
              disabled={travado}
              aria-label="Fechar"
            >
              <Icone nome="fechar" />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}
