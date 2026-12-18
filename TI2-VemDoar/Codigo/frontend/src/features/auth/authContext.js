import { createContext, useContext } from "react";

// Dados da sessão disponíveis em qualquer tela:
//
//   const { usuario, entrar, sair } = useAuth();
//
//   usuario  → null (ninguém logado) ou { _id, nome, email, perfil }
//   entrar   → async (email, senha, perfil) => resultado do authService.autenticar
//   sair     → () => void
//   atualizarUsuario → (campos) => void   muda dados públicos da sessão (ex.: { nome })
export const AuthContext = createContext({
  usuario: null,
  entrar: async () => ({ ok: false, motivo: "credenciais" }),
  sair: () => {},
  atualizarUsuario: () => {},
  motivoSaida: null,
});

export const useAuth = () => useContext(AuthContext);
