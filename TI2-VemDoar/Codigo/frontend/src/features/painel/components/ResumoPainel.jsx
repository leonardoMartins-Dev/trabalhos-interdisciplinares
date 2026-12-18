import { rotuloQuantidade } from "../../../utils/painel";

/**
 * Os quatro cartões do topo do painel (wireframe 1). Cada um mostra o número em destaque e a
 * unidade ao lado, para ler "12 doadores" em vez de só "12".
 *
 * - resumo: { agendadosHoje, aguardandoConfirmacao, concluidosNoMes, horariosLivresNaSemana },
 *   de painelService (null enquanto carrega: os cartões aparecem como esqueleto)
 */
export default function ResumoPainel({ resumo }) {
  const cartoes = [
    {
      id: "hoje",
      rotulo: "Agendados hoje",
      valor: resumo && rotuloQuantidade(resumo.agendadosHoje, "doador", "doadores"),
    },
    {
      id: "pendentes",
      rotulo: "Esperando confirmação",
      valor: resumo && rotuloQuantidade(resumo.aguardandoConfirmacao, "pendente", "pendentes"),
    },
    {
      id: "mes",
      rotulo: "Doações no mês",
      valor: resumo && rotuloQuantidade(resumo.concluidosNoMes, "concluída", "concluídas"),
    },
    {
      id: "semana",
      rotulo: "Horários livres na semana",
      valor: resumo && rotuloQuantidade(resumo.horariosLivresNaSemana, "horário", "horários"),
    },
  ];

  return (
    <dl className="painel-hemocentro__resumo">
      {cartoes.map(({ id, rotulo, valor }) => (
        <div className="painel-hemocentro__numero" key={id}>
          <dt>{rotulo}</dt>
          <dd className={valor ? undefined : "painel-hemocentro__esqueleto"}>
            {valor ?? <span className="sr-only">Carregando</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
