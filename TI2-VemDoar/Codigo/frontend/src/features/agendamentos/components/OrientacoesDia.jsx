import "./OrientacoesDia.css";

/**
 * Caixa "No dia da doação" (wireframe 4 de Meus agendamentos): orientações fixas, as mesmas do
 * wireframe da equipe. Não depende de nenhum dado.
 */
export default function OrientacoesDia() {
  return (
    <aside className="orientacoes-dia" aria-labelledby="titulo-orientacoes-dia">
      <h2 id="titulo-orientacoes-dia" className="orientacoes-dia__titulo">
        No dia da doação
      </h2>
      <ul className="orientacoes-dia__lista">
        <li>Chegue 15 minutos antes do horário</li>
        <li>Leve um documento oficial com foto</li>
        <li>Esteja alimentado e hidratado</li>
        <li>Não pode ir? Cancele aqui para liberar o horário</li>
      </ul>
    </aside>
  );
}
