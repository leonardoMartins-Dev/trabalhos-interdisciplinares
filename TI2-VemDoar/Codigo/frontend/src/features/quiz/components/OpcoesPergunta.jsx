import "./OpcoesPergunta.css";

export default function OpcoesPergunta({ name, legenda, opcoes, valor, onChange }) {
  return (
    <fieldset className="opcoes-pergunta">
      <legend className="sr-only">{legenda}</legend>

      {opcoes.map((opcao) => (
        <label key={opcao.valor} className="opcoes-pergunta__opcao">
          <input
            type="radio"
            className="opcoes-pergunta__radio"
            name={name}
            value={opcao.valor}
            checked={valor === opcao.valor}
            onChange={() => onChange(opcao.valor)}
          />
          <span className="opcoes-pergunta__marca" aria-hidden="true" />
          <span className="opcoes-pergunta__rotulo">{opcao.rotulo}</span>
        </label>
      ))}
    </fieldset>
  );
}
