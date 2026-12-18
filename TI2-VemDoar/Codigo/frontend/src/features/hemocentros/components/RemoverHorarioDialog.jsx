import { useState } from "react";
import Botao from "../../../components/Botao";
import Dialogo from "../../../components/Dialogo";
import Mensagem from "../../../components/Mensagem";
import { removerHorario } from "../../../services/horarioService";
import { formatarDia, rotuloHorario } from "../../../utils/horarios";

/**
 * Confirmação de remover horário (Gabriel Mota). Mesmo jeito do ExcluirCampanhaDialog.
 *
 * - horario: o horário a remover (null = fechado)
 * - dia: o dia dele, "AAAA-MM-DD"
 * - onRemovido(): apagou; a página fecha a janela e atualiza a lista
 * - onRecusado(): a service recusou (ex.: um doador reservou agora); a página atualiza a lista
 */
export default function RemoverHorarioDialog({ horario, dia, usuario, onFechar, onRemovido, onRecusado }) {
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
      const resultado = await removerHorario(horario._id, usuario);
      setEnviando(false);
      if (resultado.ok) {
        onRemovido();
        return;
      }
      setErro(resultado.erros.geral);
      onRecusado();
    } catch (falha) {
      console.error("Erro inesperado ao remover o horário:", falha);
      setEnviando(false);
      setErro("Confira a conexão e tente de novo.");
    }
  };

  return (
    <Dialogo
      aberto={Boolean(horario)}
      titulo="Remover este horário?"
      tamanho="sm"
      onFechar={fechar}
      travado={enviando}
    >
      {horario && (
        <>
          <div className="janela__conteudo">
            <p className="janela__texto">
              <strong>{rotuloHorario(horario)}</strong> de {formatarDia(dia)} deixa de aparecer para os
              doadores agendarem.
            </p>
            {erro && (
              <Mensagem tipo="erro" titulo="Não foi possível remover.">
                {erro}
              </Mensagem>
            )}
          </div>
          <footer className="janela__rodape">
            <Botao variante="secundario" onClick={fechar} disabled={enviando}>
              Manter horário
            </Botao>
            <Botao variante="perigo" onClick={confirmar} carregando={enviando}>
              {enviando ? "Removendo…" : "Remover horário"}
            </Botao>
          </footer>
        </>
      )}
    </Dialogo>
  );
}
