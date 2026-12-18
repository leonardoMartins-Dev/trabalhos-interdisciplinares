import Campo from "../../../components/Campo";
import { LIMITE_ALTA_HORAS, LIMITE_CRITICA_HORAS } from "../../../utils/campanhas";
import { CAMPANHA_DESCRICAO_MAXIMA, CAMPANHA_NOME_MAXIMO } from "../../../utils/validacoes";
import SeletorTiposAceitos from "./SeletorTiposAceitos";
import "./CamposCampanha.css";

const DIAS_CRITICA = LIMITE_CRITICA_HORAS / 24;
const DIAS_ALTA = LIMITE_ALTA_HORAS / 24;

/**
 * Os campos de uma campanha, iguais em Criar (Gabriel Mota) e Editar (Gabriel Aguiar).
 * Recebe o que o useFormularioCampanha devolve: { form, erros, alterar, handleChange, handleBlur }.
 */
export default function CamposCampanha({ form, erros, alterar, handleChange, handleBlur }) {
  const campo = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    onBlur: handleBlur,
    erro: erros[name],
  });

  const caracteres = form.descricao.trim().length;

  return (
    <div className="campos-campanha">
      <Campo
        label="Nome da campanha"
        placeholder="Ex.: Estoque de O− em nível crítico"
        maxLength={CAMPANHA_NOME_MAXIMO}
        autoComplete="off"
        dica="É o título que os doadores veem no card."
        {...campo("nomeCampanha")}
      />

      <SeletorTiposAceitos
        valor={form.tiposSanguineosAceitos}
        onChange={(lista) => alterar("tiposSanguineosAceitos", lista)}
        onBlur={handleBlur}
        erro={erros.tiposSanguineosAceitos}
      />

      <div className="campos-campanha__par">
        <Campo
          label="Começa em"
          type="datetime-local"
          inputClassName="campo__entrada--numeros"
          {...campo("dataInicio")}
        />
        <Campo
          label="Termina em"
          type="datetime-local"
          inputClassName="campo__entrada--numeros"
          {...campo("dataTermino")}
        />
      </div>
      <p className="campos-campanha__nota">
        A prioridade vem do prazo: termina em até {DIAS_CRITICA} dias, é crítica; em até {DIAS_ALTA}{" "}
        dias, alta. Quanto mais urgente, mais no alto da lista dos doadores.
      </p>

      <Campo
        label="Apelo aos doadores"
        multilinha
        rows={6}
        maxLength={CAMPANHA_DESCRICAO_MAXIMA}
        placeholder="Por que o estoque está baixo, horários de atendimento, orientações para quem vai doar…"
        dica={`${caracteres} de ${CAMPANHA_DESCRICAO_MAXIMA} caracteres`}
        {...campo("descricao")}
      />
    </div>
  );
}
