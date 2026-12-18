import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import Mensagem from "../../../components/Mensagem";
import { diaDeHoje, somarDias } from "../../../utils/horarios";
import "./CalendarioHorarios.css";

const SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const contar = (numero, singular, plural) => `${numero} ${numero === 1 ? singular : plural}`;

/** Mês controlado pela página; resumo null indica carregamento, sem presumir dias vazios. */
export default function CalendarioHorarios({
  mesExibido,
  dia,
  hoje = diaDeHoje(),
  resumo,
  falhou = false,
  onSelecionarDia,
  onTrocarMes,
  onTentarDeNovo,
}) {
  const primeiroDia = `${mesExibido}-01`;
  const inicio = new Date(`${primeiroDia}T00:00:00.000Z`);
  const fim = new Date(inicio);
  fim.setUTCMonth(fim.getUTCMonth() + 1, 0);
  const titulo = inicio.toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
  const temResumo = resumo !== null && !falhou;

  return (
    <section className="horarios__cartao calendario-horarios" aria-labelledby="titulo-calendario">
      <header className="calendario-horarios__navegacao">
        <button type="button" className="horarios__botao-icone" aria-label="Mês anterior" onClick={() => onTrocarMes(-1)}>
          <Icone nome="voltar" tamanho={18} />
        </button>
        <h2 id="titulo-calendario" className="calendario-horarios__titulo" aria-live="polite">{titulo}</h2>
        <button type="button" className="horarios__botao-icone" aria-label="Próximo mês" onClick={() => onTrocarMes(1)}>
          <Icone nome="avancar" tamanho={18} />
        </button>
      </header>

      <div className="calendario-horarios__atalho">
        <p className="horarios__contagem">Selecione um dia.</p>
        <Botao variante="secundario" onClick={() => onSelecionarDia(hoje)}>Hoje</Botao>
      </div>

      {falhou && (
        <Mensagem tipo="erro" titulo="Não foi possível carregar o calendário.">
          <Botao variante="link" onClick={onTentarDeNovo}>Tentar de novo</Botao>
        </Mensagem>
      )}
      {!falhou && !temResumo && <p className="horarios__contagem" role="status">Carregando o calendário…</p>}
      {temResumo && Object.keys(resumo).length === 0 && (
        <p className="horarios__contagem" role="status">Nenhum horário aberto neste mês.</p>
      )}

      <div className="calendario-horarios__grade" aria-busy={!falhou && !temResumo}>
        {SEMANA.map((nome) => <span key={nome} className="calendario-horarios__semana" aria-hidden="true">{nome}</span>)}
        {Array.from({ length: inicio.getUTCDay() }, (_, indice) => (
          <span key={`vazio-${indice}`} className="calendario-horarios__vazio" aria-hidden="true" />
        ))}
        {Array.from({ length: fim.getUTCDate() }, (_, indice) => {
          const data = somarDias(primeiroDia, indice);
          const { livres = 0, reservados = 0 } = temResumo ? resumo[data] ?? {} : {};
          const porExtenso = new Date(`${data}T00:00:00.000Z`).toLocaleDateString("pt-BR", {
            day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
          });
          const contagens = `${contar(livres, "livre", "livres")} e ${contar(reservados, "reservado", "reservados")}`;
          const classes = [
            "calendario-horarios__dia",
            data < hoje && "calendario-horarios__dia--passado",
            temResumo && livres + reservados > 0 && "calendario-horarios__dia--aberto",
          ].filter(Boolean).join(" ");
          return (
            <button
              key={data}
              type="button"
              className={classes}
              onClick={() => onSelecionarDia(data)}
              aria-label={`${porExtenso}, ${temResumo ? contagens : "contagens indisponíveis"}`}
              aria-pressed={data === dia}
              aria-current={data === hoje ? "date" : undefined}
            >
              <span className="calendario-horarios__numero" aria-hidden="true">{indice + 1}</span>
              {temResumo && livres + reservados > 0 && (
                <span className="calendario-horarios__indicadores" aria-hidden="true">
                  {livres > 0 && <span className="calendario-horarios__quantidade calendario-horarios__quantidade--livre">{livres}</span>}
                  {reservados > 0 && <span className="calendario-horarios__quantidade calendario-horarios__quantidade--reservado">{reservados}</span>}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <ul className="calendario-horarios__legenda" aria-label="Legenda do calendário">
        <li><span className="calendario-horarios__ponto calendario-horarios__ponto--livre" aria-hidden="true" />Livres</li>
        <li><span className="calendario-horarios__ponto calendario-horarios__ponto--reservado" aria-hidden="true" />Reservados</li>
        {temResumo && <li>Sem indicador: sem horário</li>}
      </ul>
    </section>
  );
}
