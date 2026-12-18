import { useCallback, useEffect, useState } from "react";
import { PERFIL } from "../../constants/enums";
import { listarNotificacoes } from "../../services/notificacaoService";
import { obterPosicaoAtual } from "../../services/localizacaoService";
import { INTERVALO_ATUALIZACAO_MS, contarNaoLidas } from "../../utils/notificacoes";

// Evento que avisa todas as partes abertas (sino do menu e tela de notificações) que algo mudou,
// por exemplo depois de "Marcar todas como lidas" ou "Vou comparecer".
const EVENTO_MUDANCA = "vemdoar:notificacoes-mudaram";

/** Pede para o sino e a tela buscarem as notificações de novo agora. */
export function avisarMudancaNasNotificacoes() {
  globalThis.window?.dispatchEvent(new Event(EVENTO_MUDANCA));
}

// Usa a posição só se o doador JÁ deu permissão (por exemplo, na lista de campanhas). O sino
// aparece em todas as telas: perguntar a localização em cada uma seria invasivo.
async function posicaoJaPermitida() {
  try {
    const permissao = await globalThis.navigator?.permissions?.query({ name: "geolocation" });
    return permissao?.state === "granted" ? await obterPosicaoAtual({ tempoLimiteMs: 5000 }) : null;
  } catch {
    return null;
  }
}

/**
 * Notificações do doador logado, buscadas ao abrir e de novo a cada 30 segundos enquanto o app
 * está aberto (RNF-01), quando a aba volta a ficar visível e quando outra parte avisa mudança.
 *
 * @param {object|null} usuario  o usuário da sessão; para hemocentro não busca nada
 * @returns {{ notificacoes: object[]|null, naoLidas: number, falhou: boolean,
 *             atualizadoEm: Date|null, atualizar: () => Promise<void> }}
 *   notificacoes: null enquanto carrega a primeira vez
 */
export default function useNotificacoes(usuario) {
  const ativo = usuario?.perfil === PERFIL.DOADOR;
  const [notificacoes, setNotificacoes] = useState(null);
  const [falhou, setFalhou] = useState(false);
  const [atualizadoEm, setAtualizadoEm] = useState(null);

  const atualizar = useCallback(async () => {
    if (!ativo) return;
    try {
      const posicao = await posicaoJaPermitida();
      const agora = new Date();
      const lista = await listarNotificacoes(usuario, agora, posicao);
      setNotificacoes(lista);
      setAtualizadoEm(agora);
      setFalhou(false);
    } catch (erro) {
      console.error("Não foi possível buscar as notificações:", erro);
      setFalhou(true);
    }
  }, [ativo, usuario]);

  useEffect(() => {
    if (!ativo) return;
    let vivo = true;
    const buscar = () => {
      if (vivo) void atualizar();
    };
    const aoVoltar = () => {
      if (globalThis.document?.visibilityState === "visible") buscar();
    };

    buscar();
    const intervalo = setInterval(buscar, INTERVALO_ATUALIZACAO_MS);
    globalThis.window?.addEventListener(EVENTO_MUDANCA, buscar);
    globalThis.document?.addEventListener("visibilitychange", aoVoltar);

    return () => {
      vivo = false;
      clearInterval(intervalo);
      globalThis.window?.removeEventListener(EVENTO_MUDANCA, buscar);
      globalThis.document?.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [ativo, atualizar]);

  return {
    notificacoes: ativo ? notificacoes : [],
    naoLidas: ativo ? contarNaoLidas(notificacoes ?? []) : 0,
    falhou,
    atualizadoEm,
    atualizar,
  };
}
