import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import Mensagem from "../../../components/Mensagem";
import { formatarDia, rotuloHorario } from "../../../utils/horarios";

const contagem = (numero, singular, plural) => `${numero} ${numero === 1 ? singular : plural}`;

/**
 * Horários de um dia (Gabriel Mota). Numeração do wireframe (Planejamento da Sprint 2):
 * 8 navegação de dia · 9 Remover · 10 contagem de livres e reservados.
 * Horário reservado não tem "Remover": para liberar, o agendamento precisa ser cancelado.
 *
 * - horarios: lista de listarHorariosDoDia (null = carregando)
 * - falhou: a busca deu erro; onTentarDeNovo busca outra vez
 * - onTrocarDia(-1 | 1): dia anterior ou próximo
 * - onRemover(horario): abre a confirmação
 */
export default function ListaHorariosDoDia({ dia, horarios, falhou, aviso, onTrocarDia, onTentarDeNovo, onRemover }) {
  const reservados = horarios?.filter((horario) => horario.reservado).length ?? 0;
  const livres = (horarios?.length ?? 0) - reservados;

  return (
    <section className="horarios__cartao horarios__dia" aria-labelledby="titulo-dia">
      <header className="horarios__navegacao">
        <button
          type="button"
          className="horarios__botao-icone"
          onClick={() => onTrocarDia(-1)}
          aria-label="Dia anterior"
        >
          <Icone nome="voltar" tamanho={18} />
        </button>
        <h2 id="titulo-dia" className="horarios__dia-titulo">
          {formatarDia(dia)}
        </h2>
        <button
          type="button"
          className="horarios__botao-icone"
          onClick={() => onTrocarDia(1)}
          aria-label="Próximo dia"
        >
          <Icone nome="avancar" tamanho={18} />
        </button>
      </header>

      {aviso && <Mensagem tipo="sucesso" titulo={aviso} />}

      {falhou && (
        <Mensagem tipo="erro" titulo="Não foi possível carregar os horários.">
          <Botao variante="link" onClick={onTentarDeNovo}>
            Tentar de novo
          </Botao>
        </Mensagem>
      )}

      {!falhou && !horarios && (
        <p className="horarios__contagem" role="status">
          Carregando os horários…
        </p>
      )}

      {!falhou && horarios && (
        <p className="horarios__contagem" role="status">
          {horarios.length === 0
            ? "Nenhum horário aberto neste dia."
            : `${contagem(livres, "livre", "livres")} · ${contagem(reservados, "reservado", "reservados")}`}
        </p>
      )}

      {!falhou && horarios?.length > 0 && (
        <ul className="horarios__lista">
          {horarios.map((horario) => (
            <li key={horario._id} className="horarios__linha">
              <span className="horarios__hora">{rotuloHorario(horario)}</span>
              <span className={`horarios__selo horarios__selo--${horario.reservado ? "reservado" : "livre"}`}>
                {horario.reservado ? "Reservado" : "Livre"}
              </span>
              {horario.reservado ? (
                <span className="horarios__doador">{horario.doadorNome ?? "Doador"}</span>
              ) : (
                <button
                  type="button"
                  className="horarios__botao-icone horarios__remover"
                  onClick={() => onRemover(horario)}
                  aria-label={`Remover o horário ${rotuloHorario(horario)}`}
                >
                  <Icone nome="lixeira" tamanho={18} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
