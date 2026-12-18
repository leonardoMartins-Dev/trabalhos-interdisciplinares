import "./ui.css";

/**
 * Botão padrão.
 * - variante: "primario" (vermelho, ação principal) | "secundario" (contorno) | "link"
 *   | "perigo" (confirma algo que apaga, ex.: excluir campanha)
 * - carregando: mostra o indicador e bloqueia novos cliques
 */
export default function Botao({
  variante = "primario",
  carregando = false,
  larguraTotal = false,
  className = "",
  children,
  disabled,
  type = "button",
  ...props
}) {
  const classes = [
    "botao",
    `botao--${variante}`,
    larguraTotal && "botao--largura-total",
    carregando && "botao--carregando",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || carregando}
      aria-busy={carregando || undefined}
      {...props}
    >
      {carregando && <span className="botao__indicador" aria-hidden="true" />}
      {children}
    </button>
  );
}
