import { useState } from "react";
import Botao from "../../../components/Botao";
import Dialogo from "../../../components/Dialogo";
import Mensagem from "../../../components/Mensagem";
import { STATUS_AGENDAMENTO } from "../../../constants/enums";
import { atualizarStatus } from "../../../services/agendadosService";
import { rotuloDataHorario } from "../../../utils/agendados";

/**
 * Confirmação de cancelar um agendamento (wireframe 6). Cancelar não tem volta (CANCELADO é
 * situação final), então a ação sempre passa por esta pergunta, com o nome e o horário à vista.
 * Mesmo jeito do ExcluirCampanhaDialog.
 *
 * O horário volta a ficar livre sozinho: "livre" é calculado, só PENDENTE e CONFIRMADO reservam.
 *
 * - agendado: o agendamento a cancelar, item de listarAgendadosDaCampanha (null = fechado)
 * - onCancelado(): cancelou; a página fecha a janela e atualiza a lista
 * - onRecusado(): a service recusou (ex.: outra aba já cancelou); a página atualiza a lista
 */
export default function CancelarAgendamentoDialog({ agendado, usuario, onFechar, onCancelado, onRecusado }) {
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
      const resultado = await atualizarStatus(agendado._id, STATUS_AGENDAMENTO.CANCELADO, usuario);
      setEnviando(false);
      if (resultado.ok) {
        onCancelado();
        return;
      }
      setErro(resultado.erros.geral);
      onRecusado();
    } catch (falha) {
      console.error("Erro inesperado ao cancelar o agendamento:", falha);
      setEnviando(false);
      setErro("Confira a conexão e tente de novo.");
    }
  };

  return (
    <Dialogo
      aberto={Boolean(agendado)}
      titulo={agendado ? `Cancelar o agendamento de ${agendado.nomeDoador}?` : "Cancelar agendamento"}
      tamanho="sm"
      onFechar={fechar}
      travado={enviando}
    >
      {agendado && (
        <>
          <div className="janela__conteudo">
            <p className="janela__texto">
              O horário <strong>{rotuloDataHorario(agendado.data, agendado.horario)}</strong> volta a
              ficar livre para outro doador agendar.
              {agendado.telefone && (
                <>
                  {" "}
                  Avise o doador pelo telefone <strong>{agendado.telefone}</strong>.
                </>
              )}
            </p>
            {erro && (
              <Mensagem tipo="erro" titulo="Não foi possível cancelar.">
                {erro}
              </Mensagem>
            )}
          </div>
          <footer className="janela__rodape">
            <Botao variante="secundario" onClick={fechar} disabled={enviando}>
              Manter agendamento
            </Botao>
            <Botao variante="perigo" onClick={confirmar} carregando={enviando}>
              {enviando ? "Cancelando…" : "Cancelar agendamento"}
            </Botao>
          </footer>
        </>
      )}
    </Dialogo>
  );
}
