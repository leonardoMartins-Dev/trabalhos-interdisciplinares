import { ROTULO_RANK } from "../../../constants/enums";
import "./ProximaDoacao.css";

const dataLocal = (valor) => {
  const [ano, mes, dia] = valor.split("-").map(Number);
  return new Date(ano, mes - 1, dia);
};

const diasEntre = (inicio, fim) => {
  const inicioUtc = Date.UTC(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
  const fimUtc = Date.UTC(fim.getFullYear(), fim.getMonth(), fim.getDate());
  return Math.max(0, Math.ceil((fimUtc - inicioUtc) / (24 * 60 * 60 * 1000)));
};

export default function ProximaDoacao({ aPartirDe, rank, qtdDoacoes = 0, agora }) {
  const hoje = agora;
  const diasRestantes = aPartirDe ? diasEntre(hoje, dataLocal(aPartirDe)) : null;
  const dataFormatada = aPartirDe
    ? new Date(`${aPartirDe}T00:00:00.000Z`).toLocaleDateString("pt-BR", { timeZone: "UTC" })
    : null;

  return (
    <section className="proxima-doacao" aria-labelledby="titulo-proxima-doacao">
      <h2 id="titulo-proxima-doacao">Próxima doação possível</h2>
      {aPartirDe ? (
        <>
          <p className="proxima-doacao__quando">{diasRestantes === 0 ? "Hoje" : `Em ${diasRestantes} dias`}</p>
          <p className="proxima-doacao__data">A partir de {dataFormatada}</p>
        </>
      ) : (
        <p className="proxima-doacao__indisponivel">
          Não foi possível confirmar a data. Consulte seu histórico no hemocentro.
        </p>
      )}
      <p className="proxima-doacao__nivel">
        Nível {ROTULO_RANK[rank] ?? rank ?? ROTULO_RANK.INICIANTE}
        <span aria-hidden="true"> · </span>
        {qtdDoacoes} {qtdDoacoes === 1 ? "doação" : "doações"}
      </p>
    </section>
  );
}
