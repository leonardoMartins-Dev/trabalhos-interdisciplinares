import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Botao from "../../../components/Botao";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { listarAgendamentosDoDoador } from "../../../services/agendamentoService";
import { obterImpactoDoDoador } from "../../../services/impactoService";
import { podeCancelarAgendamento } from "../../../utils/meusAgendamentos";
import { useAuth } from "../../auth/authContext";
import CaixaProximaDoacao from "../components/CaixaProximaDoacao";
import CancelarMeuAgendamentoDialog from "../components/CancelarMeuAgendamentoDialog";
import HistoricoAgendamentos from "../components/HistoricoAgendamentos";
import ImpactoDoacao from "../components/ImpactoDoacao";
import NivelDoador from "../components/NivelDoador";
import OrientacoesDia from "../components/OrientacoesDia";
import ProximoAgendamento from "../components/ProximoAgendamento";
import "./MeusAgendamentosPage.css";

/**
 * Meus agendamentos (Henrique, artefato 4 da Sprint 2). Só doador.
 * Rota: /agendamentos (item "Agendamentos" do menu).
 *
 * Numeração do wireframe da Sprint 2: 1 próximo agendamento · 2 Como chegar · 3 Cancelar
 * agendamento · 4 "No dia da doação" · 5 histórico.
 * Sprint 3 (artefato 4, depois da doação): impacto da última doação (ImpactoDoacao), próxima doação
 * (CaixaProximaDoacao) e nível com atalho para /conquistas (NivelDoador). Cada parte é um
 * componente em components/.
 *
 * A tela só lê pelas services (listarAgendamentosDoDoador e obterImpactoDoDoador) e só cancela
 * pela service (cancelarAgendamento): as regras do cancelamento (dono, situação, horário) são
 * conferidas lá.
 *
 * Depois de agendar (artefato 1), a pessoa chega aqui com `state.aviso = "agendado"`.
 */
export default function MeusAgendamentosPage() {
  const { usuario } = useAuth();
  const location = useLocation();

  // null = carregando · { proximo, historico } = carregado
  const [agendamentos, setAgendamentos] = useState(null);
  // Impacto, próxima doação e total de doações (null = ainda não chegou)
  const [resumo, setResumo] = useState(null);
  const [agora, setAgora] = useState(() => new Date());
  const [falhou, setFalhou] = useState(false);
  const [versao, setVersao] = useState(0);
  const [cancelando, setCancelando] = useState(null);
  const [aviso, setAviso] = useState(() =>
    location.state?.aviso === "agendado"
      ? {
          tipo: "sucesso",
          titulo: "Agendamento enviado.",
          texto: location.state.texto ?? "O hemocentro vai ligar para confirmar.",
        }
      : null
  );

  useEffect(() => {
    let ativo = true;
    Promise.all([
      listarAgendamentosDoDoador(usuario._id, usuario),
      obterImpactoDoDoador(usuario._id, usuario),
    ])
      .then(([lista, impacto]) => {
        if (!ativo) return;
        // O "agora" é renovado a cada carga: é ele que decide se o botão Cancelar ainda aparece
        setAgora(new Date());
        setAgendamentos(lista);
        setResumo(impacto);
      })
      .catch(() => ativo && setFalhou(true));

    return () => {
      ativo = false;
    };
  }, [usuario, versao]);

  const atualizar = () => setVersao((numero) => numero + 1);

  const tentarDeNovo = () => {
    setFalhou(false);
    setAgendamentos(null);
    atualizar();
  };

  const aoCancelar = () => {
    setCancelando(null);
    setAviso({
      tipo: "sucesso",
      titulo: "Agendamento cancelado.",
      texto: "O horário foi liberado para outros doadores. Você pode agendar de novo quando quiser.",
    });
    atualizar();
  };

  // A service recusou (ex.: o hemocentro já tinha cancelado): a janela mostra o motivo e a lista
  // é atualizada por trás, para mostrar a situação de agora
  const aoRecusar = () => atualizar();

  const proximo = agendamentos?.proximo ?? null;
  const ultimaDoacao = resumo?.ultimaDoacao ?? null;

  return (
    <div className="meus-agendamentos">
      <title>Meus agendamentos · VemDoar</title>
      <MenuNavegacao />

      <main className="meus-agendamentos__conteudo">
        <header>
          <h1 className="meus-agendamentos__titulo">Meus agendamentos</h1>
          <p className="meus-agendamentos__subtitulo">Seu próximo horário e o histórico das suas doações.</p>
        </header>

        {aviso && (
          <Mensagem tipo={aviso.tipo} titulo={aviso.titulo}>
            {aviso.texto}
          </Mensagem>
        )}

        {falhou && (
          <div className="meus-agendamentos__falha">
            <Mensagem tipo="erro" titulo="Não foi possível carregar os seus agendamentos.">
              Confira a conexão e tente de novo.
            </Mensagem>
            <Botao variante="secundario" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          </div>
        )}

        {!falhou && !agendamentos && (
          <p className="meus-agendamentos__estado" role="status">
            Carregando os seus agendamentos…
          </p>
        )}

        {agendamentos && (
          <div className="meus-agendamentos__grade">
            <div className="meus-agendamentos__coluna">
              {/* Quem já doou e não tem horário marcado vê o impacto no lugar do convite vazio */}
              {(proximo || !ultimaDoacao) && (
                <div className="meus-agendamentos__bloco meus-agendamentos__bloco--proximo">
                  <ProximoAgendamento
                    agendamento={proximo}
                    podeCancelar={proximo ? podeCancelarAgendamento(proximo, agora) : false}
                    onCancelar={() => setCancelando(proximo)}
                  />
                </div>
              )}
              {ultimaDoacao && (
                <div className="meus-agendamentos__bloco meus-agendamentos__bloco--impacto">
                  <ImpactoDoacao
                    ultimaDoacao={ultimaDoacao}
                    impacto={resumo.impacto}
                    totalDoacoes={resumo.totalDoacoes}
                    agora={agora}
                  />
                </div>
              )}
              <div className="meus-agendamentos__bloco meus-agendamentos__bloco--historico">
                <HistoricoAgendamentos agendamentos={agendamentos.historico} />
              </div>
            </div>

            <div className="meus-agendamentos__coluna">
              {proximo && (
                <div className="meus-agendamentos__bloco meus-agendamentos__bloco--orientacoes">
                  <OrientacoesDia />
                </div>
              )}
              {resumo && (
                <>
                  <div className="meus-agendamentos__bloco meus-agendamentos__bloco--proxima">
                    <CaixaProximaDoacao proximaDoacao={resumo.proximaDoacao} />
                  </div>
                  <div className="meus-agendamentos__bloco meus-agendamentos__bloco--nivel">
                    <NivelDoador totalDoacoes={resumo.totalDoacoes} />
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </main>

      <CancelarMeuAgendamentoDialog
        agendamento={cancelando}
        usuario={usuario}
        onFechar={() => setCancelando(null)}
        onCancelado={aoCancelar}
        onRecusado={aoRecusar}
      />
    </div>
  );
}
