import { useState } from "react";
import Botao from "../../../components/Botao";
import Dialogo from "../../../components/Dialogo";
import Mensagem from "../../../components/Mensagem";
import { atualizarCampanha } from "../../../services/campanhaService";
import useFormularioCampanha, { formularioDaCampanha } from "../useFormularioCampanha";
import CamposCampanha from "./CamposCampanha";

/**
 * Editar campanha (Gabriel Aguiar). Abre por cima da tela de detalhes, já preenchida.
 *
 * - campanha: a campanha que está na tela (null = fechado)
 * - usuario: o hemocentro logado (a service confere se é o dono)
 * - onFechar(): fechou sem salvar
 * - onSalvo(campanhaAtualizada): salvou; a página troca a campanha da tela
 */
export default function EditarCampanhaDialog({ campanha, usuario, onFechar, onSalvo }) {
  const [enviando, setEnviando] = useState(false);

  return (
    <Dialogo aberto={Boolean(campanha)} titulo="Editar campanha" onFechar={onFechar} travado={enviando}>
      {campanha && (
        <FormularioEdicao
          campanha={campanha}
          usuario={usuario}
          enviando={enviando}
          setEnviando={setEnviando}
          onCancelar={onFechar}
          onSalvo={onSalvo}
        />
      )}
    </Dialogo>
  );
}

// Separado para o formulário nascer de novo (com os dados atuais) cada vez que a janela abre
function FormularioEdicao({ campanha, usuario, enviando, setEnviando, onCancelar, onSalvo }) {
  const { formRef, form, erros, alterar, handleChange, handleBlur, validarTudo, mostrarErros } =
    useFormularioCampanha(formularioDaCampanha(campanha));
  const [falhaInesperada, setFalhaInesperada] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando || !validarTudo()) return;

    setEnviando(true);
    setFalhaInesperada(false);
    try {
      const resultado = await atualizarCampanha(campanha._id, form, usuario);
      setEnviando(false);
      if (resultado.ok) {
        onSalvo(resultado.campanha);
        return;
      }
      mostrarErros(resultado.erros);
    } catch (erro) {
      console.error("Erro inesperado ao salvar a campanha:", erro);
      setEnviando(false);
      setFalhaInesperada(true);
    }
  };

  return (
    <form ref={formRef} className="janela__form" onSubmit={handleSubmit} noValidate>
      <div className="janela__conteudo">
        {erros.geral && (
          <Mensagem tipo="erro" titulo="Não foi possível salvar.">
            {erros.geral}
          </Mensagem>
        )}
        {falhaInesperada && (
          <Mensagem tipo="erro" titulo="Não foi possível salvar.">
            Confira a conexão e tente de novo. Suas alterações continuam aqui.
          </Mensagem>
        )}
        <CamposCampanha
          form={form}
          erros={erros}
          alterar={alterar}
          handleChange={handleChange}
          handleBlur={handleBlur}
        />
      </div>

      <footer className="janela__rodape">
        <Botao variante="secundario" onClick={onCancelar} disabled={enviando}>
          Cancelar
        </Botao>
        <Botao type="submit" carregando={enviando}>
          {enviando ? "Salvando…" : "Salvar alterações"}
        </Botao>
      </footer>
    </form>
  );
}
