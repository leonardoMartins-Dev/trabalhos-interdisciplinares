import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ROTULO_RANK } from "../../../constants/enums";
import { obterImpactoDoDoador } from "../../../services/impactoService";
import { obterProximaConquista, progressoDoNivel } from "../../../utils/conquistas";
import { useAuth } from "../../auth/authContext";
import { SeloConquista } from "./ConquistaItem";
import "./ResumoConquistas.css";

export default function ResumoConquistas() {
  const { usuario } = useAuth();
  const [estado, setEstado] = useState(null);

  useEffect(() => {
    let ativo = true;
    obterImpactoDoDoador(usuario._id, usuario)
      .then((resumo) => {
        if (ativo) setEstado({ usuario, resumo, falhou: !resumo });
      })
      .catch(() => {
        if (ativo) setEstado({ usuario, falhou: true });
      });
    return () => { ativo = false; };
  }, [usuario]);

  // Não mostra dados de uma sessão anterior durante a troca de usuário.
  const atual = estado?.usuario === usuario ? estado : null;
  if (atual?.falhou) return null;
  if (!atual?.resumo) {
    return <p className="resumo-conquistas__carregando" role="status">Carregando suas conquistas…</p>;
  }

  const { totalDoacoes, conquistas } = atual.resumo;
  const nivel = progressoDoNivel(totalDoacoes);
  const proxima = obterProximaConquista(conquistas);
  const alcancadas = conquistas.filter(({ conquistada }) => conquistada).length;
  const progresso = nivel.proximo
    ? `Falta${nivel.falta === 1 ? "" : "m"} ${nivel.falta} ${nivel.falta === 1 ? "doação" : "doações"} para ${ROTULO_RANK[nivel.proximo.rank]}`
    : "Nível mais alto alcançado";

  return (
    <section className="resumo-conquistas" aria-labelledby="titulo-resumo-conquistas">
      <h2 id="titulo-resumo-conquistas">Suas conquistas</h2>
      <div className="resumo-conquistas__nivel">
        <strong>Nível {ROTULO_RANK[nivel.rank]}</strong>
        <p>{progresso}</p>
        <div
          className="resumo-conquistas__barra"
          role="progressbar"
          aria-label="Caminho até o próximo nível"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={nivel.percentual}
          aria-valuetext={progresso}
        >
          <span style={{ width: `${nivel.percentual}%` }} />
        </div>
      </div>
      <div className="resumo-conquistas__proxima">
        {proxima ? (
          <>
            <p>Próxima conquista</p>
            <strong>{proxima.titulo}</strong>
            <p>{proxima.falta !== null
              ? `Falta${proxima.falta === 1 ? "" : "m"} ${proxima.falta} ${proxima.falta === 1 ? "doação" : "doações"}`
              : proxima.descricao}</p>
          </>
        ) : <strong>Todos os selos conquistados. Continue fazendo a diferença!</strong>}
      </div>
      <ul className="resumo-conquistas__selos" aria-label="Seus selos">
        {conquistas.map((conquista) => (
          <li key={conquista.id} title={`${conquista.titulo}: ${conquista.conquistada ? "Conquistada" : "A conquistar"}`}>
            <SeloConquista conquista={conquista} compacto />
            <span className="sr-only">{conquista.titulo}: {conquista.conquistada ? "Conquistada" : "A conquistar"}</span>
          </li>
        ))}
      </ul>
      <p className="resumo-conquistas__contador">{alcancadas} de {conquistas.length} conquistas</p>
      <Link className="resumo-conquistas__link" to="/conquistas">Ver minhas conquistas</Link>
    </section>
  );
}
