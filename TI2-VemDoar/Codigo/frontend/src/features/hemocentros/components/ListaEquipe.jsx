import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import Mensagem from "../../../components/Mensagem";
import { CARGO_FUNCIONARIO, ROTULO_CARGO } from "../../../constants/enums";

/**
 * Lista da equipe (artefato 7): nome, registro, cargo e "Remover".
 *
 * - aviso: texto de sucesso depois de adicionar ou remover
 * - onAdicionar(): abre a janela de adicionar
 * - onRemover(funcionario): abre a confirmação de remover
 */
export default function ListaEquipe({ funcionarios, aviso, onAdicionar, onRemover }) {
  const enfermeiros = funcionarios.filter(({ cargo }) => cargo === CARGO_FUNCIONARIO.ENFERMEIRO).length;

  return (
    <section className="equipe__cartao" aria-labelledby="equipe-lista-titulo">
      <header className="equipe__cabecalho-lista">
        <div>
          <h2 id="equipe-lista-titulo" className="equipe__titulo-cartao">
            Equipe
          </h2>
          <p className="equipe__contagem">
            {funcionarios.length} {funcionarios.length === 1 ? "pessoa" : "pessoas"} · {enfermeiros}{" "}
            {enfermeiros === 1 ? "enfermeiro" : "enfermeiros"}
          </p>
        </div>
        <Botao onClick={onAdicionar}>
          <Icone nome="mais" tamanho={18} />
          Adicionar
        </Botao>
      </header>

      {aviso && <Mensagem tipo="sucesso" titulo={aviso} />}

      {enfermeiros === 0 && (
        <Mensagem tipo="info" titulo="Nenhum enfermeiro na equipe.">
          Sem enfermeiro, o hemocentro não consegue abrir horários para os doadores agendarem.
        </Mensagem>
      )}

      {funcionarios.length > 0 && (
        <ul className="equipe__lista">
          {funcionarios.map((funcionario) => (
            <li key={funcionario.registro} className="equipe__item">
              <span className="equipe__avatar" aria-hidden="true">
                {funcionario.nome.trim().charAt(0).toUpperCase()}
              </span>
              <div className="equipe__pessoa">
                <p className="equipe__nome">{funcionario.nome}</p>
                <p className="equipe__registro">{funcionario.registro}</p>
              </div>
              <span
                className={`equipe__cargo equipe__cargo--${funcionario.cargo === CARGO_FUNCIONARIO.ENFERMEIRO ? "enfermeiro" : "funcionario"}`}
              >
                {ROTULO_CARGO[funcionario.cargo] ?? funcionario.cargo}
              </span>
              <Botao variante="secundario" className="equipe__remover" onClick={() => onRemover(funcionario)}>
                Remover<span className="sr-only"> {funcionario.nome}</span>
              </Botao>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
