import { useState } from "react";
import Botao from "../../../components/Botao";
import Dialogo from "../../../components/Dialogo";
import Mensagem from "../../../components/Mensagem";
import { ROTULO_RANK } from "../../../constants/enums";
import { concluirDoacao } from "../../../services/agendadosService";
import { rotuloDataHorario } from "../../../utils/agendados";
import { calcularRank } from "../../../utils/rank";

/**
 * Concluir doação (wireframe da tela 2): 1 orientação · 2 resumo do que muda · 3 Concluir doação ·
 * 4 Voltar. Mesmo jeito do ExcluirCampanhaDialog.
 *
 * Concluir soma a doação ao cartão do doador e não tem volta (CONCLUIDO é situação final), então
 * a janela mostra antes o que vai mudar: doações antes → depois e o nível.
 *
 * - agendado: o agendamento a concluir, item de listarAgendadosDaCampanha (null = fechado)
 * - onConcluida(resultado): concluiu; resultado.doador traz as doações e o nível novos
 * - onRecusado(): a service recusou (ex.: outra aba já concluiu); a página atualiza a lista
 */
export default function ConcluirDoacaoDialog({ agendado, usuario, onFechar, onConcluida, onRecusado }) {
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
      const resultado = await concluirDoacao(agendado._id, usuario);
      setEnviando(false);
      if (resultado.ok) {
        onConcluida(resultado);
        return;
      }
      setErro(resultado.erros.geral);
      onRecusado();
    } catch (falha) {
      console.error("Erro inesperado ao concluir a doação:", falha);
      setEnviando(false);
      setErro("Confira a conexão e tente de novo.");
    }
  };

  const antes = agendado?.qtdDoacoes ?? 0;
  const nivelAntes = ROTULO_RANK[calcularRank(antes)];
  const nivelDepois = ROTULO_RANK[calcularRank(antes + 1)];

  return (
    <Dialogo
      aberto={Boolean(agendado)}
      titulo={agendado ? `Concluir a doação de ${agendado.nomeDoador}?` : "Concluir doação"}
      tamanho="sm"
      onFechar={fechar}
      travado={enviando}
    >
      {agendado && (
        <>
          <div className="janela__conteudo">
            <p className="janela__texto">
              Confirme só depois que a coleta terminou. A doação passa a contar no cartão do doador:
            </p>
            <dl className="agendados-pagina__resumo">
              <div>
                <dt>Doações</dt>
                <dd>
                  {antes} → {antes + 1}
                </dd>
              </div>
              <div>
                <dt>Nível</dt>
                <dd>{nivelAntes === nivelDepois ? nivelDepois : `${nivelAntes} → ${nivelDepois}`}</dd>
              </div>
              <div>
                <dt>Horário</dt>
                <dd>{rotuloDataHorario(agendado.data, agendado.horario)}</dd>
              </div>
            </dl>
            {erro && (
              <Mensagem tipo="erro" titulo="Não foi possível concluir.">
                {erro}
              </Mensagem>
            )}
          </div>
          <footer className="janela__rodape">
            <Botao variante="secundario" onClick={fechar} disabled={enviando}>
              Voltar
            </Botao>
            <Botao onClick={confirmar} carregando={enviando}>
              {enviando ? "Concluindo…" : "Concluir doação"}
            </Botao>
          </footer>
        </>
      )}
    </Dialogo>
  );
}
