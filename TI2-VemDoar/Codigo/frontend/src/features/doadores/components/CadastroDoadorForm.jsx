import { useEffect, useRef, useState } from "react";
import Botao from "../../../components/Botao";
import Campo from "../../../components/Campo";
import CampoSenha from "../../../components/CampoSenha";
import Icone from "../../../components/Icone";
import Mensagem from "../../../components/Mensagem";
import { cadastrarDoador } from "../../../services/doadorService";
import { formatarCpf, formatarData } from "../../../utils/mascaras";
import {
  avisoIdade,
  CAMPOS_CADASTRO,
  SENHA_TAMANHO_MINIMO,
  validarCadastroDoador,
  validarCampoCadastro,
} from "../../../utils/validacoes";
import SeletorTipoSanguineo from "./SeletorTipoSanguineo";
import TermosDialog from "./TermosDialog";
import "./CadastroDoadorForm.css";

const FORM_INICIAL = {
  nome: "",
  cpf: "",
  email: "",
  dataNascimento: "",
  tipoSanguineo: "",
  senha: "",
  confirmarSenha: "",
};

// Máscara aplicada enquanto digita
const MASCARAS = {
  cpf: formatarCpf,
  dataNascimento: (valor) => {
    // O preenchimento automático do navegador manda "1998-03-21"
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);
    return iso ? `${iso[3]}/${iso[2]}/${iso[1]}` : formatarData(valor);
  },
};

/**
 * Formulário de cadastro do doador (RF 2), elementos 2 a 10 do wireframe.
 *
 * - onCadastrado(doador): chamado depois de salvar (a página abre a aba Login)
 * - onPrevia({ nome, tipoSanguineo }): avisa a página para atualizar o cartão do painel
 *
 * Quando os erros aparecem: depois que a pessoa sai do campo (blur) ou tenta enviar.
 * Daí em diante, o erro é atualizado a cada tecla, para sumir assim que for corrigido.
 */
export default function CadastroDoadorForm({ onCadastrado, onPrevia }) {
  const formRef = useRef(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [erros, setErros] = useState({});
  const [tocados, setTocados] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [falhaInesperada, setFalhaInesperada] = useState(false);
  const [termosAbertos, setTermosAbertos] = useState(null);

  useEffect(() => {
    onPrevia?.({ nome: form.nome, tipoSanguineo: form.tipoSanguineo });
  }, [form.nome, form.tipoSanguineo, onPrevia]);

  const revalidar = (campos, dados) => {
    setErros((atuais) => {
      const novos = { ...atuais };
      for (const campo of campos) {
        const erro = validarCampoCadastro(campo, dados);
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

    // Revalida o campo (e a confirmação, se a senha mudou) se ele já mostrou erro antes
    const afetados = name === "senha" ? ["senha", "confirmarSenha"] : [name];
    revalidar(
      afetados.filter((campo) => tocados[campo] || erros[campo]),
      novoForm
    );

    // Escolher o tipo sanguíneo já conta como "tocado"
    if (name === "tipoSanguineo") {
      setTocados((atuais) => ({ ...atuais, tipoSanguineo: true }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    // Não acusa erro em campo que a pessoa só atravessou sem digitar nada
    if (!form[name] && !tocados[name]) return;
    setTocados((atuais) => ({ ...atuais, [name]: true }));
    revalidar([name], form);
  };

  const focarPrimeiroErro = (errosAtuais) => {
    const primeiro = CAMPOS_CADASTRO.find((campo) => errosAtuais[campo]);
    formRef.current?.querySelector(`[name="${primeiro}"]`)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;

    const errosValidacao = validarCadastroDoador(form);
    setTocados(Object.fromEntries(CAMPOS_CADASTRO.map((campo) => [campo, true])));
    setErros(errosValidacao);
    if (Object.keys(errosValidacao).length > 0) {
      focarPrimeiroErro(errosValidacao);
      return;
    }

    setEnviando(true);
    setFalhaInesperada(false);

    try {
      const resultado = await cadastrarDoador(form);
      if (resultado.ok) {
        onCadastrado?.(resultado.doador);
        return;
      }
      setErros(resultado.erros); // e-mail ou CPF já cadastrados
      focarPrimeiroErro(resultado.erros);
    } catch (erro) {
      console.error("Erro inesperado no cadastro:", erro);
      setFalhaInesperada(true);
    }
    setEnviando(false);
  };

  const senhaTemTamanho = form.senha.length >= SENHA_TAMANHO_MINIMO;

  // Props repetidas em todos os campos de texto
  const campo = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    onBlur: handleBlur,
    erro: erros[name],
  });

  return (
    <>
      <form ref={formRef} className="cadastro" onSubmit={handleSubmit} noValidate>
        {falhaInesperada && (
          <Mensagem tipo="erro" titulo="Não foi possível concluir o cadastro.">
            Seus dados continuam aqui. Tente de novo em alguns instantes.
          </Mensagem>
        )}

        <div className="cadastro__grade">
          <Campo
            {...campo("nome")}
            className="cadastro__inteiro"
            label="Nome completo"
            autoComplete="name"
            autoCapitalize="words"
            placeholder="Ex.: Maria da Silva"
          />

          <Campo
            {...campo("cpf")}
            label="CPF"
            inputMode="numeric"
            autoComplete="off"
            placeholder="000.000.000-00"
            inputClassName="campo__entrada--numeros"
          />

          <Campo
            {...campo("dataNascimento")}
            label="Data de nascimento"
            inputMode="numeric"
            autoComplete="bday"
            placeholder="DD/MM/AAAA"
            inputClassName="campo__entrada--numeros"
            aviso={avisoIdade(form.dataNascimento)}
          />

          <Campo
            {...campo("email")}
            className="cadastro__inteiro"
            label="E-mail"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="maria@email.com"
            dica="Você vai usar este e-mail para entrar."
          />

          <SeletorTipoSanguineo
            name="tipoSanguineo"
            valor={form.tipoSanguineo}
            onChange={handleChange}
            onBlur={handleBlur}
            erro={erros.tipoSanguineo}
          />

          <CampoSenha
            {...campo("senha")}
            label="Senha"
            autoComplete="new-password"
            dica={
              <span
                className={`cadastro__regra ${senhaTemTamanho ? "cadastro__regra--ok" : ""}`.trim()}
              >
                <Icone nome={senhaTemTamanho ? "check" : "ponto"} tamanho={16} />
                Pelo menos {SENHA_TAMANHO_MINIMO} caracteres
              </span>
            }
          />

          <CampoSenha
            {...campo("confirmarSenha")}
            label="Confirmar senha"
            autoComplete="new-password"
          />
        </div>

        <Botao type="submit" larguraTotal carregando={enviando}>
          {enviando ? "Criando sua conta…" : "Concluir cadastro"}
        </Botao>

        <p className="cadastro__termos">
          Ao concluir o cadastro, você concorda com os{" "}
          <Botao variante="link" onClick={() => setTermosAbertos("termos")}>
            Termos de Uso
          </Botao>{" "}
          e a{" "}
          <Botao variante="link" onClick={() => setTermosAbertos("privacidade")}>
            Política de Privacidade
          </Botao>
          .
        </p>
      </form>

      <TermosDialog secao={termosAbertos} onFechar={() => setTermosAbertos(null)} />
    </>
  );
}
