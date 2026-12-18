import Icone from "../../../components/Icone";
import "./AvisoPreTriagem.css";

const TEXTOS = {
  inicio: {
    titulo: "Antes de começar:",
    texto:
      "este quiz é uma ferramenta educativa e não substitui a avaliação feita pelo hemocentro. A decisão final sobre a doação é sempre da equipe de hemoterapia.",
  },
  resultado: {
    titulo: "Atenção:",
    texto:
      "este resultado é informativo e não substitui a triagem clínica feita presencialmente pelo hemocentro.",
  },
};

export default function AvisoPreTriagem({ variante = "resultado" }) {
  const { titulo, texto } = TEXTOS[variante];

  return (
    <p className="aviso-pre-triagem" role="note">
      <Icone nome="info" tamanho={18} className="aviso-pre-triagem__icone" />
      <span>
        <strong>{titulo}</strong> {texto}
      </span>
    </p>
  );
}
