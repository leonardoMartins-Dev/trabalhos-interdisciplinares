import { useEffect, useRef, useState } from "react";
import Botao from "../../../components/Botao";
import Campo from "../../../components/Campo";
import Icone from "../../../components/Icone";
import Mensagem from "../../../components/Mensagem";
import { adicionarHorarios, listarEnfermeiros } from "../../../services/horarioService";
import {
  DURACOES_ATENDIMENTO,
  diaDeHoje,
  diaParaIso,
  gerarHorarios,
  rotuloHorario,
} from "../../../utils/horarios";
import { CAMPOS_HORARIOS, validarCampoHorarios, validarHorarios } from "../../../utils/validacoes";

const quantidade = (numero) => `${numero} ${numero === 1 ? "horário" : "horários"}`;

const emLista = (horarios) =>
  new Intl.ListFormat("pt-BR", { style: "long", type: "conjunction" }).format(horarios.map(rotuloHorario));

// O início e a duração também decidem se o término está certo
const CAMPOS_AFETADOS = { das: ["das", "ate"], duracao: ["duracao", "ate"] };

/**
 * Formulário "Adicionar horários" (Gabriel Mota). Numeração do wireframe (Planejamento da Sprint 2):
 * 1 dia · 2 das · 3 até · 4 duração · 5 enfermeiro · 6 prévia · 7 Adicionar horários.
 *
 * - usuario: o hemocentro logado
 * - onDiaEscolhido(dia): trocou o dia; a lista ao lado mostra o mesmo dia
 * - onAdicionados(dia): salvou; a lista busca de novo
 */
export default function FormularioHorarios({ usuario, onDiaEscolhido, onAdicionados }) {
  const formRef = useRef(null);
  const [form, setForm] = useState(() => ({
    dia: diaDeHoje(),
    das: "08:00",
    ate: "12:00",
    duracao: 30,
    enfermeiroRegistro: "",
  }));
  const [erros, setErros] = useState({});
  const [tocados, setTocados] = useState({});
  const [enfermeiros, setEnfermeiros] = useState(null); // null = carregando
  const [enviando, setEnviando] = useState(false);
  const [falhaInesperada, setFalhaInesperada] = useState(false);
  const [resultado, setResultado] = useState(null);

  // A equipe vem do cadastro do hemocentro. Com um enfermeiro só, ele já vem escolhido.
  useEffect(() => {
    let ativo = true;
    listarEnfermeiros(usuario._id)
      .then((lista) => {
        if (!ativo) return;
        setEnfermeiros(lista);
        if (lista.length === 1) {
          setForm((atual) => ({ ...atual, enfermeiroRegistro: lista[0].registro }));
        }
      })
      .catch(() => ativo && setEnfermeiros([]));
    return () => {
      ativo = false;
    };
  }, [usuario._id]);

  const revalidar = (campos, dados) => {
    setErros((atuais) => {
      const novos = { ...atuais };
      for (const campo of campos) {
        const erro = validarCampoHorarios(campo, dados);
        if (erro) novos[campo] = erro;
        else delete novos[campo];
      }
      return novos;
    });
  };

  const alterar = (campo, valor) => {
    const novoForm = { ...form, [campo]: valor };
    setForm(novoForm);
    setResultado(null);
    const afetados = CAMPOS_AFETADOS[campo] ?? [campo];
    revalidar(
      afetados.filter((nome) => tocados[nome] || erros[nome]),
      novoForm
    );
    if (campo === "dia" && diaParaIso(valor)) onDiaEscolhido(valor);
  };

  const handleChange = (e) => alterar(e.target.name, e.target.value);

  const handleBlur = (e) => {
    const { name } = e.target;
    setTocados((atuais) => ({ ...atuais, [name]: true }));
    revalidar([name], form);
  };

  const focarPrimeiroErro = (errosAtuais) => {
    const primeiro = CAMPOS_HORARIOS.find((campo) => errosAtuais[campo]);
    formRef.current?.querySelector(`[name="${primeiro}"]`)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando) return;

    setResultado(null);
    setFalhaInesperada(false);
    setTocados(Object.fromEntries(CAMPOS_HORARIOS.map((campo) => [campo, true])));

    const errosValidacao = validarHorarios(form);
    setErros(errosValidacao);
    if (Object.keys(errosValidacao).length > 0) {
      focarPrimeiroErro(errosValidacao);
      return;
    }

    setEnviando(true);
    try {
      const resposta = await adicionarHorarios(form, usuario);
      if (resposta.ok) {
        setResultado(resposta);
        onAdicionados(form.dia);
      } else {
        setErros(resposta.erros);
        focarPrimeiroErro(resposta.erros);
      }
    } catch (erro) {
      console.error("Erro inesperado ao adicionar os horários:", erro);
      setFalhaInesperada(true);
    }
    setEnviando(false);
  };

  // A prévia só aparece quando o dia e o intervalo estão certos; o enfermeiro não muda a conta
  const { enfermeiroRegistro: _enfermeiro, ...errosDaPrevia } = validarHorarios(form);
  const previa =
    Object.keys(errosDaPrevia).length === 0 ? gerarHorarios(form.dia, form.das, form.ate, form.duracao) : [];
  const semEnfermeiro = enfermeiros?.length === 0;

  return (
    <form ref={formRef} className="horarios__cartao horarios__formulario" onSubmit={handleSubmit} noValidate>
      <h2 className="horarios__titulo-cartao">Adicionar horários</h2>

      <Campo
        label="Dia"
        name="dia"
        type="date"
        min={diaDeHoje()}
        value={form.dia}
        onChange={handleChange}
        onBlur={handleBlur}
        erro={erros.dia}
      />

      <div className="horarios__par">
        <Campo
          label="Das"
          name="das"
          type="time"
          value={form.das}
          onChange={handleChange}
          onBlur={handleBlur}
          erro={erros.das}
        />
        <Campo
          label="Até"
          name="ate"
          type="time"
          value={form.ate}
          onChange={handleChange}
          onBlur={handleBlur}
          erro={erros.ate}
        />
      </div>

      <fieldset className="horarios__duracoes">
        <legend className="campo__rotulo">Duração de cada atendimento</legend>
        <div className="horarios__duracoes-grade">
          {DURACOES_ATENDIMENTO.map((duracao) => (
            <label key={duracao} className="horarios__duracao">
              <input
                type="radio"
                className="horarios__duracao-radio"
                name="duracao"
                value={duracao}
                checked={form.duracao === duracao}
                onChange={(e) => alterar("duracao", Number(e.target.value))}
              />
              <span className="horarios__duracao-face">{duracao} min</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Campo
        selecao
        label="Enfermeiro responsável"
        name="enfermeiroRegistro"
        value={form.enfermeiroRegistro}
        onChange={handleChange}
        onBlur={handleBlur}
        erro={erros.enfermeiroRegistro}
        disabled={!enfermeiros || semEnfermeiro}
        dica={semEnfermeiro ? "Este hemocentro ainda não tem enfermeiro. Adicione um na tela Equipe." : undefined}
      >
        <option value="">{enfermeiros ? "Escolha um enfermeiro" : "Carregando a equipe…"}</option>
        {enfermeiros?.map(({ nome, registro }) => (
          <option key={registro} value={registro}>
            {nome} · {registro}
          </option>
        ))}
      </Campo>

      <div role="status">
        {previa.length > 0 && (
          <p className="horarios__previa">
            <Icone nome="info" tamanho={18} />
            <span>
              Serão criados <strong>{quantidade(previa.length)}</strong> de {form.duracao} minutos, das{" "}
              {previa[0].horaInicio} às {previa.at(-1).horaTermino}.
            </span>
          </p>
        )}
      </div>

      {erros.geral && (
        <Mensagem tipo="erro" titulo="Não foi possível adicionar os horários.">
          {erros.geral}
        </Mensagem>
      )}
      {falhaInesperada && (
        <Mensagem tipo="erro" titulo="Não foi possível adicionar os horários.">
          Confira a conexão e veja na lista ao lado quais foram criados antes de tentar de novo.
        </Mensagem>
      )}
      {resultado && (
        <Mensagem
          tipo={resultado.criados.length > 0 ? "sucesso" : "info"}
          titulo={
            resultado.criados.length > 0
              ? `${quantidade(resultado.criados.length)} ${resultado.criados.length === 1 ? "criado" : "criados"}.`
              : "Nenhum horário criado."
          }
        >
          {resultado.ignorados.length > 0 &&
            `Ignorados porque se sobrepõem a outros já existentes: ${emLista(resultado.ignorados)}.`}
        </Mensagem>
      )}

      <footer className="horarios__rodape">
        <Botao type="submit" carregando={enviando} disabled={semEnfermeiro}>
          {!enviando && <Icone nome="mais" tamanho={18} />}
          {enviando ? "Adicionando…" : "Adicionar horários"}
        </Botao>
      </footer>
    </form>
  );
}
