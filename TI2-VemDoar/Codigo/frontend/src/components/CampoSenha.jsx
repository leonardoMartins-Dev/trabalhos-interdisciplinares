import { useState } from "react";
import Campo from "./Campo";
import Icone from "./Icone";

// Campo de senha com o botão de olho que mostra/oculta o texto.
// Aceita as mesmas props do <Campo>.
export default function CampoSenha(props) {
  const [visivel, setVisivel] = useState(false);

  return (
    <Campo
      {...props}
      type={visivel ? "text" : "password"}
      spellCheck={false}
      autoCapitalize="none"
      acessorio={
        <button
          type="button"
          className="campo__botao-olho"
          onClick={() => setVisivel((atual) => !atual)}
          aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
          aria-pressed={visivel}
        >
          <Icone nome={visivel ? "olhoFechado" : "olho"} />
        </button>
      }
    />
  );
}
