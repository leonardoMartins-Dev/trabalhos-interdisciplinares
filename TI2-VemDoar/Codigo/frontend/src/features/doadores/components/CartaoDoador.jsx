import { Gota } from "../../../components/Logo";
import {
  RANK_DOADOR,
  ROTULO_RANK,
  TIPO_SANGUINEO,
  TIPOS_SANGUINEOS,
} from "../../../constants/enums";
import "./CartaoDoador.css";

/**
 * Cartão do doador: nome, tipo sanguíneo, nível (rank) e quantidade de doações.
 *
 * - previa: usado no painel do cadastro, se preenche enquanto a pessoa digita.
 *   Repete o que já está no formulário, por isso fica escondido do leitor de tela.
 * - sem previa: dados reais do doador (ex.: depois do login).
 */
export default function CartaoDoador({
  nome,
  tipoSanguineo,
  rank = RANK_DOADOR.INICIANTE,
  qtdDoacoes = 0,
  previa = false,
  className = "",
}) {
  const tipo = TIPOS_SANGUINEOS.find((opcao) => opcao.valor === tipoSanguineo);
  const desconhecido = tipoSanguineo === TIPO_SANGUINEO.DESCONHECIDO;

  let estadoCarimbo = "vazio";
  if (tipo) estadoCarimbo = desconhecido ? "desconhecido" : "definido";

  return (
    <article
      className={`cartao ${previa ? "cartao--previa" : ""} ${className}`.trim()}
      aria-hidden={previa || undefined}
      aria-label={previa ? undefined : "Cartão do doador"}
    >
      <div className="cartao__topo">
        <span className="cartao__marca">
          <Gota className="cartao__gota" />
          VemDoar
        </span>
        <span className="cartao__rotulo">Cartão do doador</span>
      </div>

      <div className="cartao__meio">
        <p className={`cartao__nome ${nome ? "" : "cartao__nome--vazio"}`.trim()}>
          {nome || "Seu nome aqui"}
        </p>

        {/* key muda a cada tipo escolhido: o carimbo "bate" de novo */}
        <div
          key={tipoSanguineo || "vazio"}
          className={`cartao__carimbo cartao__carimbo--${estadoCarimbo}`}
          aria-hidden="true"
        >
          {estadoCarimbo === "definido" && (
            <>
              {tipo.grupo}
              <span className="cartao__fator">{tipo.fator}</span>
            </>
          )}
          {estadoCarimbo === "desconhecido" && "?"}
        </div>
      </div>

      <dl className="cartao__dados">
        <div>
          <dt>Nível</dt>
          <dd>{ROTULO_RANK[rank] ?? rank}</dd>
        </div>
        <div>
          <dt>Doações</dt>
          <dd>{qtdDoacoes}</dd>
        </div>
        <div>
          <dt>Tipo</dt>
          <dd>{tipo ? (desconhecido ? "A descobrir" : tipo.rotulo) : "—"}</dd>
        </div>
      </dl>
    </article>
  );
}
