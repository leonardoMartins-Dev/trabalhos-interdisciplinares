import { useEffect, useRef } from "react";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import "./TermosDialog.css";

/**
 * Janela com os Termos de Uso e a Política de Privacidade (elemento 10 do wireframe).
 * Abre por cima do formulário para o que já foi digitado não se perder.
 *
 * - secao: "termos" | "privacidade" | null (fechado)
 * - onFechar: chamado ao fechar (botão, Esc ou clique fora)
 *
 * O texto é PROVISÓRIO: a versão final deve ser definida pela equipe.
 */
export default function TermosDialog({ secao, onFechar }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (secao) {
      if (!dialog.open) dialog.showModal();
      // Rola só a área de texto até a seção pedida (scrollIntoView rolaria a página de trás)
      const conteudo = dialog.querySelector(".termos__conteudo");
      const alvo = dialog.querySelector(`#termos-${secao}`);
      if (conteudo && alvo) conteudo.scrollTop = alvo.offsetTop - conteudo.offsetTop - 8;
    } else if (dialog.open) {
      dialog.close();
    }
  }, [secao]);

  // Clique no fundo escuro (fora da caixa) também fecha
  const handleClick = (e) => {
    if (e.target === dialogRef.current) dialogRef.current.close();
  };

  return (
    <dialog
      ref={dialogRef}
      className="termos"
      aria-labelledby="termos-titulo"
      onClose={onFechar}
      onClick={handleClick}
    >
      <div className="termos__caixa">
        <header className="termos__cabecalho">
          <h2 id="termos-titulo">Termos e privacidade</h2>
          <button
            type="button"
            className="termos__fechar"
            onClick={() => dialogRef.current?.close()}
            aria-label="Fechar"
          >
            <Icone nome="fechar" />
          </button>
        </header>

        <div className="termos__conteudo">
          <p className="termos__provisorio">
            Texto provisório do projeto acadêmico VemDoar. A versão final será definida pela
            equipe.
          </p>

          <section id="termos-termos" aria-labelledby="termos-titulo-uso">
            <h3 id="termos-titulo-uso">Termos de Uso</h3>
            <ul>
              <li>
                O VemDoar ajuda você a encontrar campanhas de doação de sangue e a agendar sua
                doação em hemocentros.
              </li>
              <li>
                O questionário de pré-triagem é só informativo. Quem confirma se você pode doar é a
                triagem feita no hemocentro.
              </li>
              <li>Mantenha seus dados corretos e não compartilhe sua senha.</li>
            </ul>
          </section>

          <section id="termos-privacidade" aria-labelledby="termos-titulo-privacidade">
            <h3 id="termos-titulo-privacidade">Política de Privacidade</h3>
            <ul>
              <li>
                Coletamos nome, CPF, e-mail, data de nascimento e tipo sanguíneo. Telefone e peso
                são pedidos depois, no seu perfil.
              </li>
              <li>
                Usamos esses dados para identificar você e mostrar campanhas compatíveis com o seu
                tipo sanguíneo.
              </li>
              <li>Sua senha é guardada criptografada: ninguém consegue lê-la.</li>
              <li>
                Tipo sanguíneo é um dado de saúde, protegido pela LGPD (Lei 13.709/2018).
              </li>
            </ul>
          </section>
        </div>

        <footer className="termos__rodape">
          <Botao onClick={() => dialogRef.current?.close()}>Entendi</Botao>
        </footer>
      </div>
    </dialog>
  );
}
