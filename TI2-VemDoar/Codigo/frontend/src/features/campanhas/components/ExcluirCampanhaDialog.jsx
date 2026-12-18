import { useState } from "react";
import Botao from "../../../components/Botao";
import Dialogo from "../../../components/Dialogo";
import Mensagem from "../../../components/Mensagem";
import { excluirCampanha } from "../../../services/campanhaService";
import { tituloDaCampanha } from "../../../utils/campanhas";

/**
 * Confirmação de excluir campanha (Gabriel Aguiar). Excluir não tem volta, então a ação
 * sempre passa por esta pergunta, com o nome da campanha à vista.
 *
 * - campanha: a campanha a excluir (null = fechado)
 * - onExcluida(): apagou; a página volta para a lista
 */
export default function ExcluirCampanhaDialog({ campanha, usuario, onFechar, onExcluida }) {
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  const fechar = () => {
    setErro(null);
    onFechar();
  };

  const confirmar = async () => {
    setEnviando(true);
    setErro(null);
    try {
      const resultado = await excluirCampanha(campanha._id, usuario);
      setEnviando(false);
      if (resultado.ok) {
        onExcluida();
        return;
      }
      setErro(resultado.erros.geral);
    } catch (falha) {
      console.error("Erro inesperado ao excluir a campanha:", falha);
      setEnviando(false);
      setErro("Confira a conexão e tente de novo.");
    }
  };

  return (
    <Dialogo
      aberto={Boolean(campanha)}
      titulo="Excluir esta campanha?"
      tamanho="sm"
      onFechar={fechar}
      travado={enviando}
    >
      {campanha && (
        <>
          <div className="janela__conteudo">
            <p className="janela__texto">
              <strong>“{tituloDaCampanha(campanha)}”</strong> sai da lista dos doadores e não pode
              ser recuperada. Se ela só precisa terminar antes, edite a data de término.
            </p>
            {erro && (
              <Mensagem tipo="erro" titulo="Não foi possível excluir.">
                {erro}
              </Mensagem>
            )}
          </div>
          <footer className="janela__rodape">
            <Botao variante="secundario" onClick={fechar} disabled={enviando}>
              Manter campanha
            </Botao>
            <Botao variante="perigo" onClick={confirmar} carregando={enviando}>
              {enviando ? "Excluindo…" : "Excluir campanha"}
            </Botao>
          </footer>
        </>
      )}
    </Dialogo>
  );
}
