import { useId } from "react";
import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import "./ProximoPasso.css";

export default function ProximoPasso({ podeAgendar, resumoCampanhas = null, onRefazer }) {
  const idTitulo = useId();

  const texto = podeAgendar
    ? (resumoCampanhas ?? "Escolha uma campanha e agende o seu horário.")
    : "Quando o impedimento passar, refaça a pré-triagem e agende a sua doação.";

  return (
    <aside className="proximo-passo" aria-labelledby={idTitulo}>
      <h2 id={idTitulo} className="proximo-passo__titulo">
        Próximo passo
      </h2>
      <p className="proximo-passo__texto">{texto}</p>

      <div className="proximo-passo__acoes">
        {podeAgendar && (
          <Link to="/campanhas" className="botao botao--primario botao--largura-total">
            Ver campanhas para agendar
          </Link>
        )}
        <Botao variante="secundario" larguraTotal onClick={onRefazer}>
          Refazer pré-triagem
        </Botao>
      </div>
    </aside>
  );
}
