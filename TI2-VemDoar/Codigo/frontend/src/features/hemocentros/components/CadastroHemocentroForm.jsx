import { useRef, useState } from "react";
import Botao from "../../../components/Botao";
import Campo from "../../../components/Campo";
import CampoSenha from "../../../components/CampoSenha";
import Icone from "../../../components/Icone";
import Mensagem from "../../../components/Mensagem";
import { cadastrarHemocentro } from "../../../services/hemocentroService";
import { formatarCnpj } from "../../../utils/mascaras";
import {
  CAMPOS_CADASTRO_HEMOCENTRO,
  SENHA_TAMANHO_MINIMO,
  validarCadastroHemocentro,
  validarCampoCadastroHemocentro,
} from "../../../utils/validacoes";
import "./CadastroHemocentroForm.css";

const FORM_INICIAL = {
  nome: "",
  cnpj: "",
  email: "",
  endereco: "",
  senha: "",
  confirmarSenha: "",
};

const MASCARAS = { cnpj: formatarCnpj };

export default function CadastroHemocentroForm({ onCadastrado }) {
  const formRef = useRef(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [erros, setErros] = useState({});
  const [tocados, setTocados] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [falhaInesperada, setFalhaInesperada] = useState(false);

  const revalidar = (campos, dados) => {
    setErros((atuais) => {
      const novos = { ...atuais };
      for (const campo of campos) {
        const erro = validarCampoCadastroHemocentro(campo, dados);
        if (erro) novos[campo] = erro;
        else delete novos[campo];
      }
      return novos;
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const novoForm = { ...form, [name]: MASCARAS[name] ? MASCARAS[name](value) : value };
    setForm(novoForm);

    const afetados = name === "senha" ? ["senha", "confirmarSenha"] : [name];
    revalidar(
      afetados.filter((campo) => tocados[campo] || erros[campo]),
      novoForm
    );
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (!form[name] && !tocados[name]) return;
    setTocados((atuais) => ({ ...atuais, [name]: true }));
    revalidar([name], form);
  };

  const focarPrimeiroErro = (errosAtuais) => {
    const primeiro = CAMPOS_CADASTRO_HEMOCENTRO.find((campo) => errosAtuais[campo]);
    formRef.current?.querySelector(`[name="${primeiro}"]`)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;

    const errosValidacao = validarCadastroHemocentro(form);
    setTocados(Object.fromEntries(CAMPOS_CADASTRO_HEMOCENTRO.map((campo) => [campo, true])));
    setErros(errosValidacao);
    if (Object.keys(errosValidacao).length > 0) {
      focarPrimeiroErro(errosValidacao);
      return;
    }

    setEnviando(true);
    setFalhaInesperada(false);

    try {
      const resultado = await cadastrarHemocentro(form);
      if (resultado.ok) {
        onCadastrado?.(resultado.hemocentro);
        return;
      }
      setErros(resultado.erros);
      focarPrimeiroErro(resultado.erros);
    } catch (erro) {
      console.error("Erro inesperado no cadastro do hemocentro:", erro);
      setFalhaInesperada(true);
    }
    setEnviando(false);
  };

  const senhaTemTamanho = form.senha.length >= SENHA_TAMANHO_MINIMO;

  const campo = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    onBlur: handleBlur,
    erro: erros[name],
  });

  return (
    <form ref={formRef} className="cadastro-hemocentro" onSubmit={handleSubmit} noValidate>
      {falhaInesperada && (
        <Mensagem tipo="erro" titulo="Não foi possível concluir o cadastro.">
          Seus dados continuam aqui. Tente de novo em alguns instantes.
        </Mensagem>
      )}

      <div className="cadastro-hemocentro__grade">
        <Campo
          {...campo("nome")}
          className="cadastro-hemocentro__inteiro"
          label="Nome do hemocentro"
          autoComplete="organization"
          placeholder="Ex.: Hemocentro Regional de BH"
        />

        <Campo
          {...campo("cnpj")}
          className="cadastro-hemocentro__inteiro"
          label="CNPJ"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="00.000.000/0000-00"
          inputClassName="campo__entrada--numeros"
        />

        <Campo
          {...campo("email")}
          className="cadastro-hemocentro__inteiro"
          label="E-mail institucional"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="contato@hemocentro.org"
          dica="Este e-mail será o login da instituição."
        />

        <Campo
          {...campo("endereco")}
          className="cadastro-hemocentro__inteiro"
          label="Endereço completo"
          autoComplete="street-address"
          placeholder="Rua Francisco Sales, 1111 - Centro"
        />

        <CampoSenha
          {...campo("senha")}
          label="Senha"
          autoComplete="new-password"
          dica={
            <span
              className={`cadastro-hemocentro__regra ${senhaTemTamanho ? "cadastro-hemocentro__regra--ok" : ""}`.trim()}
            >
              <Icone nome={senhaTemTamanho ? "check" : "ponto"} tamanho={16} />
              Pelo menos {SENHA_TAMANHO_MINIMO} caracteres
            </span>
          }
        />

        <CampoSenha {...campo("confirmarSenha")} label="Confirmar senha" autoComplete="new-password" />
      </div>

      <Botao type="submit" larguraTotal carregando={enviando}>
        {enviando ? "Cadastrando hemocentro…" : "Concluir cadastro"}
      </Botao>

      <p className="cadastro-hemocentro__termos">
        Ao registrar a instituição, você concorda com os Termos de Parceria e as Políticas Gerais.
      </p>
    </form>
  );
}
