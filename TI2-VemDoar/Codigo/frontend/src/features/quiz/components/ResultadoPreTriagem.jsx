import Icone from "../../../components/Icone";
import { RESULTADO_PRE_TRIAGEM } from "../../../constants/enums";
import { SITUACAO_CRITERIO, resumirCriterios } from "../../../utils/preTriagem";
import AvisoPreTriagem from "./AvisoPreTriagem";
import ProximoPasso from "./ProximoPasso";
import "./ResultadoPreTriagem.css";

const ICONE = {
  [SITUACAO_CRITERIO.OK]: "check",
  [SITUACAO_CRITERIO.IMPEDIMENTO]: "fechar",
  [SITUACAO_CRITERIO.CONFIRMAR]: "alerta",
};

const LEITOR_DE_TELA = {
  [SITUACAO_CRITERIO.OK]: "Confere:",
  [SITUACAO_CRITERIO.IMPEDIMENTO]: "Impedimento:",
  [SITUACAO_CRITERIO.CONFIRMAR]: "A confirmar:",
};

function textosDoResultado(inapto, temConfirmacao) {
  if (inapto) {
    return {
      selo: "Inapto no momento",
      titulo: "Por enquanto, você não pode doar.",
      texto: "Veja abaixo quando você poderá doar. Quem decide é o hemocentro.",
    };
  }

  if (temConfirmacao) {
    return {
      selo: "Possivelmente apto",
      titulo: "Você pode doar, mas há pontos a confirmar.",
      texto: "O hemocentro confere os itens marcados com atenção na triagem do dia da doação.",
    };
  }

  return {
    selo: "Possivelmente apto",
    titulo: "Pelas suas respostas, você pode doar.",
    texto: "A confirmação é feita pela equipe do hemocentro, na triagem do dia da doação.",
  };
}

const plural = (quantidade, singular, varios) => `${quantidade} ${quantidade === 1 ? singular : varios}`;

/**
 * Resultado da pré-triagem: resumo e relatório à esquerda, veredito e próximo passo
 * à direita e, no fim, a lista de critérios (recolhível).
 */
export default function ResultadoPreTriagem({ avaliacao, podeAgendar, resumoCampanhas, onRefazer }) {
  const inapto = avaliacao.resultado === RESULTADO_PRE_TRIAGEM.INAPTO;
  const resumo = resumirCriterios(avaliacao.criterios);
  const { porcentagens } = resumo;
  const { selo, titulo, texto } = textosDoResultado(inapto, resumo.confirmar > 0);
  const prazos = avaliacao.criterios.filter(
    (item) => item.situacao === SITUACAO_CRITERIO.IMPEDIMENTO && item.quando
  );

  return (
    <div className="resultado-pt">
      <div className="resultado-pt__grade">
        <div className="resultado-pt__coluna">
          <section className="resultado-pt__caixa">
            <h2 className="resultado-pt__subtitulo">Resumo dos critérios</h2>
            <p className="resultado-pt__texto">
              Você atendeu a <strong className="resultado-pt__destaque">{porcentagens.ok}%</strong>{" "}
              dos critérios para doar.
              {resumo.confirmar > 0 && (
                <>
                  {" "}
                  <strong className="resultado-pt__destaque">{porcentagens.confirmar}%</strong> ficam
                  para o hemocentro confirmar.
                </>
              )}
              {resumo.impedimento > 0 && (
                <>
                  {" "}
                  <strong className="resultado-pt__destaque">{porcentagens.impedimento}%</strong>{" "}
                  {resumo.impedimento === 1 ? "é impedimento" : "são impedimentos"} no momento.
                </>
              )}
            </p>
          </section>

          <section className="resultado-pt__caixa">
            <h2 className="resultado-pt__subtitulo">Relatório dos critérios</h2>
            <ul className="resultado-pt__barras">
              <Barra rotulo="Conferem" valor={porcentagens.ok} situacao="ok" />
              <Barra rotulo="A confirmar no hemocentro" valor={porcentagens.confirmar} situacao="confirmar" />
              <Barra rotulo="Impedimentos" valor={porcentagens.impedimento} situacao="impedimento" />
            </ul>
          </section>

          <AvisoPreTriagem variante="resultado" />
        </div>

        <aside className="resultado-pt__caixa resultado-pt__lateral">
          <span className={`resultado-pt__selo resultado-pt__selo--${inapto ? "inapto" : "apto"}`}>
            {selo}
          </span>
          <h2 className="resultado-pt__veredito">{titulo}</h2>
          <p className="resultado-pt__texto resultado-pt__texto--menor">{texto}</p>

          {prazos.length > 0 && (
            <div className="resultado-pt__prazos">
              <p className="resultado-pt__prazos-titulo">Quando você poderá doar:</p>
              <ul>
                {prazos.map((item) => (
                  <li key={item.id}>{item.quando}</li>
                ))}
              </ul>
            </div>
          )}

          <ProximoPasso podeAgendar={podeAgendar} resumoCampanhas={resumoCampanhas} onRefazer={onRefazer} />
        </aside>
      </div>

      <details className="resultado-pt__caixa resultado-pt__criterios">
        <summary className="resultado-pt__criterios-cabecalho">
          <span className="resultado-pt__subtitulo">Critérios avaliados</span>
          <span className="resultado-pt__contagem">
            {plural(resumo.ok, "confere", "conferem")} · {resumo.confirmar} a confirmar ·{" "}
            {plural(resumo.impedimento, "impedimento", "impedimentos")}
          </span>
          <svg
            className="resultado-pt__seta"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m9 6 6 6-6 6" />
          </svg>
        </summary>

        <ul className="resultado-pre-triagem__criterios">
          {avaliacao.criterios.map((item) => (
            <li
              key={item.id}
              className={`resultado-pre-triagem__criterio resultado-pre-triagem__criterio--${item.situacao.toLowerCase()}`}
            >
              <Icone nome={ICONE[item.situacao]} tamanho={18} />
              <span className="sr-only">{LEITOR_DE_TELA[item.situacao]}</span>
              <span className="resultado-pre-triagem__conteudo">
                {item.texto}
                {item.quando && <span className="resultado-pre-triagem__quando">{item.quando}</span>}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

function Barra({ rotulo, valor, situacao }) {
  return (
    <li className="resultado-pt__barra">
      <div className="resultado-pt__barra-topo">
        <span>{rotulo}</span>
        <span className="resultado-pt__barra-valor">{valor}%</span>
      </div>
      <div className="resultado-pt__trilho" aria-hidden="true">
        <div
          className={`resultado-pt__preenchido resultado-pt__preenchido--${situacao}`}
          style={{ "--valor": `${valor}%` }}
        />
      </div>
    </li>
  );
}
