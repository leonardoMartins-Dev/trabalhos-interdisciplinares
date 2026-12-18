import CONFIG from "./env";

// Mesmo esquema do SecureLoginPUC (projeto do professor):
// sem chave no .env, usa a chave de teste oficial do Google. O widget sempre libera
// e mostra o aviso "somente para testes". Para tirar o aviso, crie uma chave em
// https://www.google.com/recaptcha/admin (tipo v2 "Não sou um robô") e coloque a
// Site key em VITE_RECAPTCHA_SITE_KEY. Nunca coloque a Secret key no front.
const RECAPTCHA_TEST_SITE_KEY = "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";

const RECAPTCHA_CONFIG = {
  ATIVO: CONFIG.RECAPTCHA_ATIVO,
  SITE_KEY: CONFIG.RECAPTCHA_SITE_KEY || RECAPTCHA_TEST_SITE_KEY,
  LANGUAGE: "pt-BR",
};

export default RECAPTCHA_CONFIG;
