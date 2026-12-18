// Lê as variáveis do arquivo .env (o Vite só expõe as que começam com VITE_).
// Todas têm valor padrão: o projeto abre mesmo sem .env.
// Depois de mudar o .env, pare e rode `npm run dev` de novo.

const env = import.meta.env;

const CONFIG = {
  // "memoria" (Sprint 1) ou "restheart" (quando o banco estiver ligado)
  FONTE_DADOS: env.VITE_FONTE_DADOS || "memoria",

  // Endereço do RESTHeart (só usado quando FONTE_DADOS = "restheart")
  RESTHEART_URL: env.VITE_RESTHEART_URL || "http://localhost:8080",

  // Atraso artificial do banco em memória, para ver os estados de "carregando"
  MEMORIA_LATENCIA_MS: Number(env.VITE_MEMORIA_LATENCIA_MS ?? 300),

  // reCAPTCHA na tela de login ("false" desliga, útil para testar rápido)
  RECAPTCHA_ATIVO: env.VITE_RECAPTCHA_ATIVO !== "false",
  RECAPTCHA_SITE_KEY: env.VITE_RECAPTCHA_SITE_KEY || "",
};

export default CONFIG;
