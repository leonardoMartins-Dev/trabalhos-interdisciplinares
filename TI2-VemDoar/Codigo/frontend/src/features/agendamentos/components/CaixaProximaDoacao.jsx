import { Link } from "react-router-dom";
import { rotuloDataCompleta } from "../../../utils/meusAgendamentos";
import "./CaixaProximaDoacao.css";

// "60 dias para homens" · sem o sexo informado: o intervalo mais cuidadoso e o caminho para informar
function explicarIntervalo({ intervaloDias, sexo }) {
  if (!sexo) {
    return (
      <>
        ({intervaloDias} dias: o intervalo mais cuidadoso. <Link to="/perfil">Informe o sexo no Perfil</Link> para
        a data exata.)
      </>
    );
  }
  return `(${intervaloDias} dias para ${sexo === "MASCULINO" ? "homens" : "mulheres"})`;
}

const vezes = (quantidade) => `${quantidade} ${quantidade === 1 ? "vez" : "vezes"}`;

/**
 * Próxima doação (Sprint 3, artefato 4, wireframe 3 a 5 de Meus agendamentos).
 * A data vem de utils/proximaDoacao.js, a mesma do Início e das notificações (RNF-09).
 *   3 a partir de quando pode doar, pelo intervalo do Ministério da Saúde
 *   4 quantas doações ainda cabem nos 12 meses
 *   5 "Ver campanhas" só quando já pode doar; antes disso, a contagem de dias
 *
 * - proximaDoacao: o que obterImpactoDoDoador devolve
 */
export default function CaixaProximaDoacao({ proximaDoacao }) {
  const { aPartirDe, podeDoar, dias, doacoesRestantesNoAno: restantes, limiteAnual, sexo } = proximaDoacao;

  return (
    <section className="proxima-doacao" aria-labelledby="titulo-proxima-doacao">
      <h2 id="titulo-proxima-doacao" className="proxima-doacao__titulo">
        Próxima doação
      </h2>

      <div className="proxima-doacao__corpo">
        <p className="proxima-doacao__contagem">
          <strong>{podeDoar ? "Hoje" : `${dias}d`}</strong>
          <span className="sr-only">{podeDoar ? "Você já pode doar" : `Faltam ${dias} dias`}</span>
        </p>

        {aPartirDe === null ? (
          <p className="proxima-doacao__texto">Você ainda não doou pelo VemDoar. Pode agendar quando quiser.</p>
        ) : (
          <p className="proxima-doacao__texto">
            {podeDoar ? "Você já pode doar de novo desde " : "Você pode doar de novo a partir de "}
            <strong>{rotuloDataCompleta(`${aPartirDe}T00:00:00.000Z`)}</strong>{" "}
            {explicarIntervalo({ intervaloDias: proximaDoacao.intervaloDias, sexo })}
          </p>
        )}
      </div>

      <p className="proxima-doacao__limite">
        {restantes > 0
          ? `Ainda pode doar ${vezes(restantes)} nos próximos 12 meses (limite de ${limiteAnual}).`
          : `Você já fez as ${limiteAnual} doações permitidas em 12 meses.`}
      </p>

      {podeDoar && (
        <Link to="/campanhas" className="botao botao--primario">
          Ver campanhas
        </Link>
      )}
    </section>
  );
}
