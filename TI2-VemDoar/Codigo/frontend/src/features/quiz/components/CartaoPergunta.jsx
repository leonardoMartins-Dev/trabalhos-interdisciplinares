import { useEffect, useRef } from "react";
import Botao from "../../../components/Botao";
import OpcoesPergunta from "./OpcoesPergunta";
import "./CartaoPergunta.css";

export default function CartaoPergunta({
  pergunta,
  valor,
  primeira,
  ultima,
  enviando = false,
  focarTitulo = false,
  onChange,
  onVoltar,
  onAvancar,
}) {
  const titulo = useRef(null);

  useEffect(() => {
    if (focarTitulo) titulo.current.focus();
  }, [focarTitulo]);

  const enviar = (evento) => {
    evento.preventDefault();
    if (valor) onAvancar();
  };

  return (
    <form className="cartao-pergunta" onSubmit={enviar}>
      <h2 ref={titulo} tabIndex={-1} className="cartao-pergunta__pergunta">
        {pergunta.pergunta}
      </h2>
      <p className="cartao-pergunta__explicacao">{pergunta.explicacao}</p>

      <OpcoesPergunta
        name={pergunta.id}
        legenda={pergunta.pergunta}
        opcoes={pergunta.opcoes}
        valor={valor}
        onChange={onChange}
      />

      <footer
        className={`cartao-pergunta__acoes${primeira ? " cartao-pergunta__acoes--so-avancar" : ""}`}
      >
        {!primeira && (
          <Botao variante="secundario" onClick={onVoltar} disabled={enviando}>
            Voltar
          </Botao>
        )}
        <Botao type="submit" disabled={!valor} carregando={enviando}>
          {ultima ? "Ver resultado" : "Próxima pergunta"}
        </Botao>
      </footer>
    </form>
  );
}
