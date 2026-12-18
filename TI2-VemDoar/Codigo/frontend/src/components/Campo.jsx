import { useId } from "react";
import Icone from "./Icone";
import "./ui.css";

/**
 * Campo de formulário: rótulo + input + dica/erro embaixo.
 * Todas as outras props vão direto para o <input> (name, value, onChange...).
 *
 * <Campo label="E-mail" name="email" type="email" erro={erros.email} />
 *
 * - dica: texto de ajuda (some quando há erro)
 * - erro: mensagem de erro; deixa o campo vermelho e é lida pelo leitor de tela
 * - aviso: informação extra que não impede o envio
 * - acessorio: algo dentro do campo, à direita (ex.: botão de mostrar senha)
 * - multilinha: usa <textarea> no lugar do <input> (textos longos, como a descrição da campanha)
 * - selecao: usa <select> no lugar do <input>; as <option> vão como filhos do Campo
 */
export default function Campo({
  label,
  dica,
  erro,
  aviso,
  acessorio,
  multilinha = false,
  selecao = false,
  className = "",
  inputClassName = "",
  ...propsDoInput
}) {
  const id = useId();
  const idAjuda = `${id}-ajuda`;
  const idAviso = `${id}-aviso`;
  const temAjuda = Boolean(erro || dica);
  const mostrarAviso = Boolean(aviso && !erro);

  const descritoPor = [temAjuda && idAjuda, mostrarAviso && idAviso].filter(Boolean).join(" ");
  const Entrada = multilinha ? "textarea" : selecao ? "select" : "input";

  return (
    <div className={`campo ${erro ? "campo--erro" : ""} ${className}`.trim()}>
      <label className="campo__rotulo" htmlFor={id}>
        {label}
      </label>

      <div className="campo__controle">
        <Entrada
          id={id}
          className={`campo__entrada ${multilinha ? "campo__entrada--area" : ""} ${acessorio ? "campo__entrada--com-acessorio" : ""} ${inputClassName}`.trim()}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descritoPor || undefined}
          {...propsDoInput}
        />
        {acessorio}
      </div>

      {erro ? (
        <p id={idAjuda} className="campo__erro">
          <Icone nome="alerta" tamanho={16} />
          <span>{erro}</span>
        </p>
      ) : (
        dica && (
          <p id={idAjuda} className="campo__dica">
            {dica}
          </p>
        )
      )}

      {mostrarAviso && (
        <p id={idAviso} className="campo__aviso">
          <Icone nome="info" tamanho={16} />
          <span>{aviso}</span>
        </p>
      )}
    </div>
  );
}
