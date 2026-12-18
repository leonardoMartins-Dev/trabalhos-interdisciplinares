import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import { TIPO_NOTIFICACAO } from "../../../constants/enums";
import { tempoRelativo } from "../../../utils/notificacoes";

// Ícone e cor de cada tipo. "urgente" = borda vermelha; "info" = borda azul (DESIGN: azul só
// para avisos informativos, como o de prazo).
const APARENCIA = {
  [TIPO_NOTIFICACAO.LEMBRETE_AGENDAMENTO]: { icone: "calendario", tom: "urgente" },
  [TIPO_NOTIFICACAO.CAMPANHA_URGENTE]: { icone: "gota", tom: "urgente" },
  [TIPO_NOTIFICACAO.PROXIMA_DOACAO]: { icone: "relogio", tom: "info" },
  [TIPO_NOTIFICACAO.PODE_DOAR]: { icone: "relogio", tom: "info" },
};

/**
 * Uma notificação da lista (wireframe 3, 5 e 6), com os botões do seu tipo:
 *   lembrete        "Vou comparecer" (ou "Presença confirmada") e "Ver agendamento"
 *   campanha        "Ver campanha"
 *   pode doar       "Ver campanhas"
 * Não lida: fundo destacado, borda colorida e a etiqueta "Nova" (nunca só a cor).
 *
 * - notificacao: item de listarNotificacoes
 * - agora: Date usada no "Há 2 horas"
 * - confirmando: true enquanto o "Vou comparecer" deste lembrete está gravando
 * - onConfirmarPresenca(agendamentoId)
 */
export default function CartaoNotificacao({ notificacao, agora, confirmando, onConfirmarPresenca }) {
  const { icone, tom } = APARENCIA[notificacao.tipo] ?? { icone: "info", tom: "info" };
  const idTitulo = `notificacao-${notificacao.id.replace(/[^\w-]/g, "-")}`;
  const classes = [
    "notificacao",
    `notificacao--${tom}`,
    !notificacao.lida && "notificacao--nova",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <li>
      <article className={classes} aria-labelledby={idTitulo}>
        <span className="notificacao__icone">
          <Icone nome={icone} tamanho={20} />
        </span>

        <div className="notificacao__corpo">
          <div className="notificacao__topo">
            <h2 id={idTitulo} className="notificacao__titulo">
              {!notificacao.lida && <span className="notificacao__nova">Nova</span>}
              {notificacao.titulo}
            </h2>
            <time className="notificacao__tempo" dateTime={notificacao.criadaEm}>
              {tempoRelativo(notificacao.criadaEm, agora)}
            </time>
          </div>
          <p className="notificacao__texto">{notificacao.texto}</p>

          <AcoesDaNotificacao
            notificacao={notificacao}
            confirmando={confirmando}
            onConfirmarPresenca={onConfirmarPresenca}
          />
        </div>
      </article>
    </li>
  );
}

function AcoesDaNotificacao({ notificacao, confirmando, onConfirmarPresenca }) {
  if (notificacao.tipo === TIPO_NOTIFICACAO.LEMBRETE_AGENDAMENTO) {
    return (
      <div className="notificacao__acoes">
        {notificacao.presencaConfirmada ? (
          <span className="notificacao__confirmada">
            <Icone nome="check" tamanho={16} />
            Presença confirmada
          </span>
        ) : (
          <Botao carregando={confirmando} onClick={() => onConfirmarPresenca(notificacao.agendamentoId)}>
            Vou comparecer
          </Botao>
        )}
        <Link to="/agendamentos" className="botao botao--secundario">
          Ver agendamento
        </Link>
      </div>
    );
  }

  if (notificacao.tipo === TIPO_NOTIFICACAO.CAMPANHA_URGENTE) {
    return (
      <div className="notificacao__acoes">
        <Link to={`/campanhas/${notificacao.campanhaId}`} className="botao botao--secundario">
          Ver campanha
        </Link>
      </div>
    );
  }

  if (notificacao.tipo === TIPO_NOTIFICACAO.PODE_DOAR) {
    return (
      <div className="notificacao__acoes">
        <Link to="/campanhas" className="botao botao--secundario">
          Ver campanhas
        </Link>
      </div>
    );
  }

  return null;
}
