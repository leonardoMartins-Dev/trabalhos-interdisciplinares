import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ReCAPTCHA from "react-google-recaptcha";
import Botao from "../../../components/Botao";
import Campo from "../../../components/Campo";
import CampoSenha from "../../../components/CampoSenha";
import Mensagem from "../../../components/Mensagem";
import RECAPTCHA_CONFIG from "../../../config/recaptchaConfig";
import { PERFIL } from "../../../constants/enums";
import { validarLogin } from "../../../utils/validacoes";
import { useAuth } from "../authContext";
import "./LoginForm.css";

// Mensagens para cada motivo de falha devolvido pelo authService
const FALHAS = {
  credenciais: {
    titulo: "E-mail ou senha incorretos.",
    texto: "Confira os dados e tente de novo.",
  },
  "cadastro-incompleto": {
    titulo: "Não encontramos o seu cadastro.",
    texto: "Fale com o hemocentro ou cadastre-se de novo.",
  },
  captcha: {
    titulo: "Confirme que você não é um robô.",
    texto: "Marque a caixa logo acima do botão Entrar.",
  },
  inesperada: {
    titulo: "Não foi possível entrar agora.",
    texto: "Tente de novo em alguns instantes.",
  },
};

/**
 * Formulário de login (RF 3). Funciona para qualquer perfil:
 *   <LoginForm />                               → doador (tela de acesso do doador)
 *   <LoginForm perfil={PERFIL.HEMOCENTRO} />    → hemocentro (quando o João ligar no authService)
 *
 * - emailInicial: já vem preenchido (ex.: logo depois do cadastro)
 * - avisoCadastro: mostra "Conta criada" no topo
 * - destino: para onde vai depois de entrar (se não veio de uma rota protegida)
 */
export default function LoginForm({
  perfil = PERFIL.DOADOR,
  emailInicial = "",
  avisoCadastro = false,
  destino = "/inicio",
}) {
  const { entrar } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const recaptchaRef = useRef(null);
  const emailRef = useRef(null);
  const senhaRef = useRef(null);

  const [form, setForm] = useState({ email: emailInicial, senha: "" });
  const [erros, setErros] = useState({});
  const [falha, setFalha] = useState(null);
  const [segundosBloqueio, setSegundosBloqueio] = useState(0);
  const [captchaToken, setCaptchaToken] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const bloqueado = segundosBloqueio > 0;

  // Contagem regressiva do bloqueio por tentativas
  useEffect(() => {
    if (!bloqueado) return undefined;
    const timer = setTimeout(() => setSegundosBloqueio((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [bloqueado, segundosBloqueio]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const novoForm = { ...form, [name]: value };
    setForm(novoForm);

    // Corrigiu o campo? O erro some na hora
    if (erros[name]) {
      setErros((atuais) => ({ ...atuais, [name]: validarLogin(novoForm)[name] }));
    }
  };

  const reiniciarCaptcha = () => {
    recaptchaRef.current?.reset();
    setCaptchaToken(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando || bloqueado) return;

    const errosValidacao = validarLogin(form);
    setErros(errosValidacao);
    if (errosValidacao.email) return emailRef.current?.focus();
    if (errosValidacao.senha) return senhaRef.current?.focus();

    // Sem back-end, o reCAPTCHA é conferido só aqui no front (igual ao SecureLoginPUC)
    if (RECAPTCHA_CONFIG.ATIVO && !captchaToken) {
      setFalha("captcha");
      return;
    }

    setFalha(null);
    setEnviando(true);

    let resultado;
    try {
      resultado = await entrar(form.email, form.senha, perfil);
    } catch (erro) {
      console.error("Erro inesperado no login:", erro);
      resultado = { ok: false, motivo: "inesperada" };
    }

    if (resultado.ok) {
      navigate(location.state?.voltarPara || destino, { replace: true });
      return;
    }

    setEnviando(false);
    setFalha(resultado.motivo);
    if (resultado.motivo === "bloqueado") {
      setSegundosBloqueio(resultado.segundos);
    }
    setForm((atual) => ({ ...atual, senha: "" }));
    reiniciarCaptcha(); // cada token do reCAPTCHA vale para uma tentativa
    senhaRef.current?.focus();
  };

  const mensagemFalha = falha && falha !== "bloqueado" ? FALHAS[falha] : null;

  return (
    <form className="login" onSubmit={handleSubmit} noValidate>
      {location.state?.aviso === "sessao-expirada" && !falha && (
        <Mensagem tipo="info" titulo="Sua sessão expirou.">
          Entre de novo para continuar de onde parou.
        </Mensagem>
      )}

      {avisoCadastro && !falha && (
        <Mensagem tipo="sucesso" titulo="Conta criada!">
          Agora é só entrar com seu e-mail e senha.
        </Mensagem>
      )}

      {mensagemFalha && (
        <Mensagem tipo="erro" titulo={mensagemFalha.titulo}>
          {mensagemFalha.texto}
        </Mensagem>
      )}

      {falha === "bloqueado" && bloqueado && (
        <Mensagem tipo="espera" titulo="Muitas tentativas seguidas.">
          Por segurança, o login fica pausado por alguns segundos. Depois, tente de novo.
        </Mensagem>
      )}

      <Campo
        ref={emailRef}
        label="E-mail"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="maria@email.com"
        value={form.email}
        onChange={handleChange}
        erro={erros.email}
        autoFocus={!emailInicial}
      />

      <CampoSenha
        ref={senhaRef}
        label="Senha"
        name="senha"
        autoComplete="current-password"
        value={form.senha}
        onChange={handleChange}
        erro={erros.senha}
        autoFocus={Boolean(emailInicial)}
      />

      {RECAPTCHA_CONFIG.ATIVO && (
        <div className="login__recaptcha">
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={RECAPTCHA_CONFIG.SITE_KEY}
            hl={RECAPTCHA_CONFIG.LANGUAGE}
            onChange={(token) => {
              setCaptchaToken(token);
              if (falha === "captcha") setFalha(null);
            }}
            onExpired={() => setCaptchaToken(null)}
          />
        </div>
      )}

      <Botao type="submit" larguraTotal carregando={enviando} disabled={bloqueado}>
        {enviando ? "Entrando…" : bloqueado ? `Aguarde ${segundosBloqueio} s` : "Entrar"}
      </Botao>
    </form>
  );
}
