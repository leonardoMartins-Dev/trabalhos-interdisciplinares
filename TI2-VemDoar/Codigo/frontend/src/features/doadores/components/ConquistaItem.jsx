import Icone from "../../../components/Icone";
import { rotuloDataCompleta } from "../../../utils/meusAgendamentos";
import "./ConquistaItem.css";

const ICONES_CONQUISTAS = {
  PRIMEIRA_DOACAO: "gota",
  DOADOR_DE_EMERGENCIA: "raio",
  TRES_DOACOES: "coracao",
  CINCO_DOACOES: "medalha",
  DEZ_DOACOES: "trofeu",
  UM_ANO_DOANDO: "calendario",
};

// O selo é decorativo; quem o usa informa o título e o estado também em texto.
export function SeloConquista({ conquista, compacto = false }) {
  return (
    <span
      className={`selo-conquista${conquista.conquistada ? " selo-conquista--alcancada" : ""}${compacto ? " selo-conquista--compacto" : ""}`}
      aria-hidden="true"
    >
      <Icone nome={ICONES_CONQUISTAS[conquista.id] ?? "estrela"} tamanho={compacto ? 18 : 30} />
      {conquista.conquistada && (
        <span className="selo-conquista__check"><Icone nome="check" tamanho={12} /></span>
      )}
    </span>
  );
}

export default function ConquistaItem({ conquista }) {
  const { titulo, descricao, conquistada, conquistadaEm, falta } = conquista;

  return (
    <li className={`conquista-item${conquistada ? " conquista-item--conquistada" : ""}`}>
      <SeloConquista conquista={conquista} />
      <span className="conquista-item__estado">
        <Icone nome={conquistada ? "check" : "cadeado"} tamanho={14} />
        {conquistada ? "Conquistada" : "A conquistar"}
      </span>
      <h3 className="conquista-item__titulo">{titulo}</h3>
      <p className="conquista-item__descricao">{descricao}</p>
      <p className="conquista-item__detalhe">
        {conquistada ? (
          conquistadaEm ? (
            <>Conquistada em <time dateTime={conquistadaEm.slice(0, 10)}>{rotuloDataCompleta(conquistadaEm)}</time></>
          ) : "Conquistada · data não registrada"
        ) : falta !== null ? (
          `Falta${falta === 1 ? "" : "m"} ${falta} ${falta === 1 ? "doação" : "doações"}`
        ) : "Complete o critério acima para conquistar este selo."}
      </p>
    </li>
  );
}
