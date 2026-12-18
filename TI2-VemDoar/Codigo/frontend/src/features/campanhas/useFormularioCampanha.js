import { useRef, useState } from "react";
import { isoParaDataHoraLocal } from "../../utils/mascaras";
import { CAMPOS_CAMPANHA, validarCampanha, validarCampoCampanha } from "../../utils/validacoes";

export const FORM_CAMPANHA_VAZIO = Object.freeze({
  nomeCampanha: "",
  tiposSanguineosAceitos: [],
  dataInicio: "",
  dataTermino: "",
  descricao: "",
});

/** Campanha do banco → valores do formulário de edição (datas no formato do datetime-local). */
export const formularioDaCampanha = (campanha) => ({
  nomeCampanha: campanha.nomeCampanha ?? "",
  tiposSanguineosAceitos: [...(campanha.tiposSanguineosAceitos ?? [])],
  dataInicio: isoParaDataHoraLocal(campanha.dataInicio),
  dataTermino: isoParaDataHoraLocal(campanha.dataTermino),
  descricao: campanha.descricao ?? "",
});

// Mudar o início pode tornar o término inválido (ou válido de novo)
const CAMPOS_AFETADOS = { dataInicio: ["dataInicio", "dataTermino"] };

/**
 * Estado e validação do formulário de campanha, usado por Criar (Gabriel Mota) e Editar
 * (Gabriel Aguiar). Mesmo comportamento do cadastro do doador: o erro aparece quando a pessoa
 * sai do campo (ou tenta salvar) e, daí em diante, é atualizado a cada tecla.
 *
 * @param {object | () => object} inicial  valores iniciais (FORM_CAMPANHA_VAZIO, formularioDaCampanha(...)
 *   ou uma função que devolve os valores, chamada uma vez só, como no useState)
 * @param {{ criando?: boolean }} opcoes  criando: o término precisa estar no futuro
 */
export default function useFormularioCampanha(inicial, { criando = false } = {}) {
  const formRef = useRef(null);
  const [form, setForm] = useState(inicial);
  const [erros, setErros] = useState({});
  const [tocados, setTocados] = useState({});

  const revalidar = (campos, dados) => {
    setErros((atuais) => {
      const novos = { ...atuais };
      for (const campo of campos) {
        const erro = validarCampoCampanha(campo, dados, { criando });
        if (erro) novos[campo] = erro;
        else delete novos[campo];
      }
      return novos;
    });
  };

  const alterar = (campo, valor) => {
    const novoForm = { ...form, [campo]: valor };
    setForm(novoForm);
    const afetados = CAMPOS_AFETADOS[campo] ?? [campo];
    revalidar(
      afetados.filter((nome) => tocados[nome] || erros[nome]),
      novoForm
    );
    // Marcar ou desmarcar um tipo já conta como "mexeu no campo"
    if (campo === "tiposSanguineosAceitos") {
      setTocados((atuais) => ({ ...atuais, tiposSanguineosAceitos: true }));
    }
  };

  const handleChange = (e) => alterar(e.target.name, e.target.value);

  const handleBlur = (e) => {
    const { name } = e.target;
    if (!CAMPOS_CAMPANHA.includes(name)) return;
    // Não acusa erro em campo que a pessoa só atravessou sem digitar nada
    if (!form[name]?.length && !tocados[name]) return;
    setTocados((atuais) => ({ ...atuais, [name]: true }));
    revalidar([name], form);
  };

  const focarPrimeiroErro = (errosAtuais) => {
    const primeiro = CAMPOS_CAMPANHA.find((campo) => errosAtuais[campo]);
    formRef.current?.querySelector(`[name="${primeiro}"]`)?.focus();
  };

  /** Valida tudo antes de salvar. true = pode enviar. */
  const validarTudo = () => {
    const errosValidacao = validarCampanha(form, { criando });
    setTocados(Object.fromEntries(CAMPOS_CAMPANHA.map((campo) => [campo, true])));
    setErros(errosValidacao);
    if (Object.keys(errosValidacao).length > 0) {
      focarPrimeiroErro(errosValidacao);
      return false;
    }
    return true;
  };

  /** Mostra os erros que a service devolveu ({ campo: "mensagem" } ou { geral: "..." }). */
  const mostrarErros = (errosDaService) => {
    setErros(errosDaService);
    focarPrimeiroErro(errosDaService);
  };

  return { formRef, form, erros, alterar, handleChange, handleBlur, validarTudo, mostrarErros };
}
