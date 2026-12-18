import { useState } from "react";
import Botao from "../../../components/Botao";
import Dialogo from "../../../components/Dialogo";
import Mensagem from "../../../components/Mensagem";
import { cancelarAgendamento } from "../../../services/agendamentoService";
import { rotuloDataHorario } from "../../../utils/agendados";

/**
 * Confirmação de cancelar o PRÓPRIO agendamento (wireframe 3 de Meus agendamentos). Cancelar não
 * tem volta (CANCELADO é situação final), então a ação sempre passa por esta pergunta, com o dia
 * e o horário à vista. Mesmo jeito do CancelarAgendamentoDialog, que é o do hemocentro.
 *
 * O horário volta a ficar livre sozinho: "livre" é calculado, só PENDENTE e CONFIRMADO reservam.
 *
 * - agendamento: o `proximo` de listarAgendamentosDoDoador (null = fechado)
 * - onCancelado(): cancelou; a página fecha a janela e atualiza a lista
 * - onRecusado(): a service recusou (ex.: o hemocentro já cancelou); a página atualiza a lista
 */
export default function CancelarMeuAgendamentoDialog({
  agendamento,
  usuario,
  onFechar,
  onCancelado,
  onRecusado,
}) {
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
      const resultado = await cancelarAgendamento(agendamento._id, usuario);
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
      aberto={Boolean(agendamento)}
      titulo="Cancelar o seu agendamento?"
      tamanho="sm"
      onFechar={fechar}
      travado={enviando}
    >
      {agendamento && (
        <>
          <div className="janela__conteudo">
            <p className="janela__texto">
              O horário <strong>{rotuloDataHorario(agendamento.data, agendamento.horario)}</strong>
              {agendamento.hemocentro?.nome && <> em {agendamento.hemocentro.nome}</>} volta a ficar
              livre para outro doador. Para doar depois, será preciso agendar de novo.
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
