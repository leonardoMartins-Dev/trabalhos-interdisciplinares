import "./ui.css";

// Gota de sangue usada na marca (também no favicon: public/favicon.svg)
export function Gota({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12 2.6c-.33 0-.64.16-.83.43C9.33 5.68 5.6 10.7 5.6 14.6a6.4 6.4 0 0 0 12.8 0c0-3.9-3.73-8.92-5.57-11.57A1 1 0 0 0 12 2.6Z"
      />
    </svg>
  );
}

/**
 * Marca VemDoar.
 * - variante "padrao": círculo vermelho, para fundo branco
 * - variante "clara": círculo branco, para o painel vermelho
 */
export default function Logo({ variante = "padrao", className = "" }) {
  return (
    <span className={`logo logo--${variante} ${className}`.trim()}>
      <span className="logo__simbolo">
        <Gota className="logo__gota" />
      </span>
      <span className="logo__nome">VemDoar</span>
    </span>
  );
}
