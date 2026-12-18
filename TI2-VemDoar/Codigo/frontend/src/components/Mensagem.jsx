import Icone from "./Icone";
import "./ui.css";

const ICONE_POR_TIPO = { erro: "alerta", sucesso: "sucesso", info: "info", espera: "relogio" };

/**
 * Caixa de mensagem dos formulários (baseada no Message do SecureLoginPUC).
 *
 * <Mensagem tipo="erro" titulo="E-mail ou senha incorretos.">
 *   Confira os dados e tente de novo.
 * </Mensagem>
 *
 * Erros usam role="alert" (o leitor de tela lê na hora); o resto usa role="status".
 */
export default function Mensagem({ tipo = "info", titulo, children, className = "" }) {
  return (
    <div
      className={`mensagem mensagem--${tipo} ${className}`.trim()}
      role={tipo === "erro" ? "alert" : "status"}
    >
      <Icone nome={ICONE_POR_TIPO[tipo]} className="mensagem__icone" />
      <div className="mensagem__texto">
        {titulo && <strong className="mensagem__titulo">{titulo}</strong>}
        {children && <span>{children}</span>}
      </div>
    </div>
  );
}
