import { useEffect, useState } from "react";
import { INTERVALO_ATUALIZACAO_MS, tempoDesdeAtualizacao } from "../../../utils/painel";

/**
 * "Atualizado há 12 segundos" (wireframe 4). Tem o próprio relógio de 1 segundo, para só este
 * texto ser desenhado de novo a cada tick e não a página inteira.
 *
 * Fica fora de uma região `aria-live` de propósito: um texto que muda a cada segundo faria o
 * leitor de tela falar sem parar. Quando a busca falha, o aviso (role="status") é lido uma vez.
 *
 * - atualizadoEm: ISO de painel.atualizadoEm
 * - falhou: a última tentativa de atualizar não deu certo; os números na tela são os de antes
 * - onTentarDeNovo: busca agora, sem esperar os 30 segundos
 */
export default function IndicadorAtualizacao({ atualizadoEm, falhou = false, onTentarDeNovo }) {
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    const relogio = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(relogio);
  }, []);

  const segundos = INTERVALO_ATUALIZACAO_MS / 1000;

  return (
    <p className="painel-hemocentro__atualizacao">
      Atualizado {tempoDesdeAtualizacao(atualizadoEm, agora)} · os números se atualizam sozinhos a cada{" "}
      {segundos} segundos
      {falhou && (
        <span className="painel-hemocentro__atualizacao-aviso" role="status">
          {" "}
          Não foi possível atualizar agora; estes números podem estar desatualizados.{" "}
          <button type="button" className="painel-hemocentro__atualizacao-botao" onClick={onTentarDeNovo}>
            Atualizar agora
          </button>
        </span>
      )}
    </p>
  );
}
