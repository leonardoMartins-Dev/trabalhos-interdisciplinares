import { rotuloTipoSanguineo, TIPO_SANGUINEO } from "../../../constants/enums";
import { rotuloDataCompleta, rotuloDoMes } from "../../../utils/meusAgendamentos";
import "./ImpactoDoacao.css";

/**
 * Impacto da última doação (Sprint 3, artefato 4, wireframe 1 e 2 de Meus agendamentos).
 * Aparece quando o hemocentro conclui uma doação do doador. Só mostra números que existem:
 *   - doações do hemocentro no mês: de qualquer tipo sanguíneo (o doador não lê o tipo dos outros)
 *   - pessoas que podem ser ajudadas: até 4 por doação
 *   - total de doações do doador
 *
 * - ultimaDoacao, impacto, totalDoacoes: o que obterImpactoDoDoador devolve
 * - agora: o relógio da página, só para o texto do mês
 */
export default function ImpactoDoacao({ ultimaDoacao, impacto, totalDoacoes, agora }) {
  const tipo =
    ultimaDoacao.tipoSanguineo && ultimaDoacao.tipoSanguineo !== TIPO_SANGUINEO.DESCONHECIDO
      ? rotuloTipoSanguineo(ultimaDoacao.tipoSanguineo)
      : null;

  return (
    <section className="impacto-doacao" aria-labelledby="titulo-impacto">
      <p className="impacto-doacao__selo">Doação concluída em {rotuloDataCompleta(ultimaDoacao.data)}</p>

      <h2 id="titulo-impacto" className="impacto-doacao__titulo">
        {impacto
          ? `Sua doação pode ajudar até ${impacto.pessoasPorDoacao} pessoas`
          : "Obrigado por doar sangue"}
      </h2>

      <p className="impacto-doacao__texto">
        Você doou{tipo && ` ${tipo}`}
        {ultimaDoacao.hemocentro && ` no ${ultimaDoacao.hemocentro}`}
        {ultimaDoacao.campanha && `, na campanha “${ultimaDoacao.campanha}”`}.
      </p>

      <dl className="impacto-doacao__numeros">
        {impacto && (
          <>
            <div>
              <dt>Doações neste hemocentro {rotuloDoMes(impacto.mes, agora)}</dt>
              <dd>{impacto.doacoesNoMes}</dd>
            </div>
            <div>
              <dt>Pessoas que podem ser ajudadas</dt>
              <dd>até {impacto.pessoasAjudadas}</dd>
            </div>
          </>
        )}
        <div>
          <dt>Suas doações</dt>
          <dd>{totalDoacoes}</dd>
        </div>
      </dl>
    </section>
  );
}
