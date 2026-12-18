import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContext";
import { autenticar } from "../../services/authService";
import db from "../../services/db";
import CONFIG from "../../config/env";

const CHAVE_USUARIO = "vemdoar.sessao.usuario";

function lerUsuario() {
  if (CONFIG.FONTE_DADOS !== "restheart") {
    return null;
  }
  try {
    return JSON.parse(globalThis.sessionStorage?.getItem(CHAVE_USUARIO) ?? "null");
  } catch {
    return null;
  }
}

function salvarUsuario(usuario) {
  if (CONFIG.FONTE_DADOS !== "restheart") {
    return;
  }
  try {
    if (usuario) {
      globalThis.sessionStorage?.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
    } else {
      globalThis.sessionStorage?.removeItem(CHAVE_USUARIO);
    }
  } catch {
    // O armazenamento pode estar bloqueado pelo navegador.
  }
}

/**
 * Mantém o usuário autenticado e oferece as ações de entrar, sair e atualizar a sessão.
 * No modo RESTHeart, guarda o usuário público em sessionStorage para preservar a sessão
 * após atualizar a página. No modo memória, o F5 reinicia o banco e a sessão fica no estado.
 * Ao receber "vemdoar:sessao-expirada", encerra a sessão e informa a rota protegida.
 */
export default function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(lerUsuario);
  const [motivoSaida, setMotivoSaida] = useState(null);

  const entrar = useCallback(async (email, senha, perfil) => {
    const resultado = await autenticar({ email, senha, perfil });
    if (resultado.ok) {
      setUsuario(resultado.usuario);
      salvarUsuario(resultado.usuario);
      setMotivoSaida(null);
    }
    return resultado;
  }, []);

  // Zera o usuário ANTES do await: assim, quem chama sair() dentro de um startTransition
  // (o "Sair" do menu) troca de página e de usuário na mesma renderização.
  const sair = useCallback(async (motivo = null) => {
    setUsuario(null);
    salvarUsuario(null);
    setMotivoSaida(motivo);
    await db.sair();
  }, []);

  useEffect(() => {
    const expirada = () => {
      void sair("sessao-expirada");
    };
    globalThis.window?.addEventListener("vemdoar:sessao-expirada", expirada);
    return () => {
      globalThis.window?.removeEventListener("vemdoar:sessao-expirada", expirada);
    };
  }, [sair]);

  const atualizarUsuario = useCallback((campos) => {
    setUsuario((atual) => {
      if (!atual) {
        return atual;
      }
      const atualizado = { ...atual, ...campos };
      salvarUsuario(atualizado);
      return atualizado;
    });
  }, []);

  const valor = useMemo(
    () => ({ usuario, entrar, sair, atualizarUsuario, motivoSaida }),
    [usuario, entrar, sair, atualizarUsuario, motivoSaida]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
