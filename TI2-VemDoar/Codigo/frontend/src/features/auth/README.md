# auth: Sistema de Login

**Responsável:** Leonardo Martins (RF 3 – Sistema de Login). A tela de login também está pronta (o "Frontend Login" do planejamento era do Igor, combinar com ele).

## O que tem aqui

| Arquivo | O que faz |
|---|---|
| `AuthProvider.jsx` | Guarda quem está logado (na memória) e oferece `entrar` e `sair` |
| `authContext.js` | Hook `useAuth()` para qualquer tela saber quem está logado |
| `RotaProtegida.jsx` | Bloqueia páginas para quem não fez login (e, se quiser, por perfil) |
| `components/LoginForm.jsx` | Formulário de login: e-mail, senha com olho, reCAPTCHA, bloqueio por tentativas |
| `pages/AcessoPage.jsx` | Tela com as abas Cadastro / Login e o painel vermelho |

A regra de negócio (conferir a senha) fica em `src/services/authService.js`.

## Como os colegas usam

```jsx
import { useAuth } from "../auth/authContext";

const { usuario, sair } = useAuth();
// usuario = null ou { _id, nome, email, perfil: "doador" | "hemocentro" }
```

```jsx
// App.jsx: página só para quem está logado
<Route path="/campanhas" element={<RotaProtegida><Campanhas /></RotaProtegida>} />

// só para hemocentro
<Route path="/campanhas/nova" element={
  <RotaProtegida perfis={[PERFIL.HEMOCENTRO]}><CriarCampanha /></RotaProtegida>
} />
```

## Login do hemocentro (João Pedro)

Funcionando em `/hemocentro/login` (`<LoginForm perfil={PERFIL.HEMOCENTRO} />`). Página só de
hemocentro (`perfis={[PERFIL.HEMOCENTRO]}`) manda quem não está logado para esse login, e não para o do doador.

## Segurança (inspirada no SecureLoginPUC do professor)

- Senha guardada como hash bcrypt, nunca em texto.
- Mensagem genérica ("E-mail ou senha incorretos"), para não revelar quais e-mails têm conta.
- 5 tentativas erradas → 30 segundos bloqueado.
- reCAPTCHA v2 (chave de teste do Google se `VITE_RECAPTCHA_SITE_KEY` estiver vazia).
- Sessão só com dados públicos; some ao recarregar a página.
