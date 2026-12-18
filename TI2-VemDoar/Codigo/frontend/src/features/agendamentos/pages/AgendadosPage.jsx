import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { ROTULO_RANK, STATUS_AGENDAMENTO } from "../../../constants/enums";
import { atualizarStatus, listarAgendadosDaCampanha } from "../../../services/agendadosService";
import { buscarCampanhaVisivel } from "../../../services/campanhaService";
import {
  contarPorStatus,
  diaInicial,
  diasDosAgendados,
  filtrarAgendados,
} from "../../../utils/agendados";
import { tituloDaCampanha } from "../../../utils/campanhas";
import { formatarDia } from "../../../utils/horarios";
import { useAuth } from "../../auth/authContext";
import CancelarAgendamentoDialog from "../components/CancelarAgendamentoDialog";
import ConcluirDoacaoDialog from "../components/ConcluirDoacaoDialog";
import ContadoresAgendados from "../components/ContadoresAgendados";
import FiltrosAgendados from "../components/FiltrosAgendados";
import TabelaAgendados from "../components/TabelaAgendados";
import "./AgendadosPage.css";

/**
 * Agendados da campanha (Gabriel Sousa Aguiar, artefato 3 da Sprint 2). Só hemocentro dono.
 * Rota: /campanhas/:id/agendados, a partir do painel "Lista de agendados" dos detalhes.
 *
 * Wireframe: 1 filtros (dia e situação) · 2 contadores · 3 tabela · 4 Confirmar · 5 Concluir
 * doação · 6 Cancelar. As janelas de concluir e de cancelar ficam em components/.
 *
 * Quem não é o hemocentro dono da campanha não chega aqui: a rota só deixa entrar hemocentro e
 * `buscarCampanhaVisivel` devolve null para a campanha de outro, então a tela mostra "não
 * encontrada", igual à tela de detalhes.
 */
export default function AgendadosPage() {
  const { id } = useParams();
  const { usuario } = useAuth();

  // undefined = carregando · null = não existe (ou não é deste hemocentro) · objeto = campanha
  const [campanha, setCampanha] = useState(undefined);
  const [agendados, setAgendados] = useState(null); // null = carregando
  const [falhou, setFalhou] = useState(false);
  const [versao, setVersao] = useState(0);

  const [dia, setDia] = useState("");
  const [situacao, setSituacao] = useState(""); // "" = Todos
  const [ocupado, setOcupado] = useState(null); // _id do agendamento que está sendo confirmado
  const [concluindo, setConcluindo] = useState(null);
  const [cancelando, setCancelando] = useState(null);
  const [aviso, setAviso] = useState(null); // { tipo, titulo, texto }

  useEffect(() => {
    let ativo = true;
    Promise.all([buscarCampanhaVisivel(id, usuario), listarAgendadosDaCampanha(id, usuario)])
      .then(([encontrada, lista]) => {
        if (!ativo) return;
        setCampanha(encontrada);
        setAgendados(lista);
        // Mantém o dia que a pessoa escolheu; se ele não existe mais (ou é a 1ª carga), abre no de hoje
        setDia((atual) => {
          const dias = diasDosAgendados(lista);
          return dias.includes(atual) ? atual : diaInicial(dias);
        });
      })
      .catch(() => ativo && setFalhou(true));

    return () => {
      ativo = false;
    };
  }, [id, usuario, versao]);

  const atualizar = () => setVersao((numero) => numero + 1);

  const tentarDeNovo = () => {
    setFalhou(false);
    setCampanha(undefined);
    setAgendados(null);
    atualizar();
  };

  const dias = agendados ? diasDosAgendados(agendados) : [];
  const contagem = contarPorStatus(agendados ?? []);
  const doDia = filtrarAgendados(agendados ?? [], { dia, status: situacao });

  const confirmar = async (agendado) => {
    setOcupado(agendado._id);
    setAviso(null);
    try {
      const resultado = await atualizarStatus(agendado._id, STATUS_AGENDAMENTO.CONFIRMADO, usuario);
      if (resultado.ok) {
        setAviso({
          tipo: "sucesso",
          titulo: "Agendamento confirmado.",
          texto: `${agendado.nomeDoador} está confirmado para as ${agendado.horario}.`,
        });
      } else {
        setAviso({ tipo: "erro", titulo: "Não foi possível confirmar.", texto: resultado.erros.geral });
      }
    } catch (falha) {
      console.error("Erro inesperado ao confirmar o agendamento:", falha);
      setAviso({ tipo: "erro", titulo: "Não foi possível confirmar.", texto: "Confira a conexão e tente de novo." });
    }
    setOcupado(null);
    atualizar();
  };

  const aoConcluir = ({ doador }) => {
    setAviso({
      tipo: "sucesso",
      titulo: "Doação concluída.",
      texto: `${doador.nome} agora tem ${doador.qtdDoacoes} ${
        doador.qtdDoacoes === 1 ? "doação" : "doações"
      } e é ${ROTULO_RANK[doador.rank] ?? doador.rank}.`,
    });
    setConcluindo(null);
    atualizar();
  };

  const aoCancelar = () => {
    setAviso({
      tipo: "sucesso",
      titulo: "Agendamento cancelado.",
      texto: `O horário das ${cancelando.horario} voltou a ficar livre.`,
    });
    setCancelando(null);
    atualizar();
  };

  const titulo = campanha ? tituloDaCampanha(campanha) : "Campanha";
  const subtitulo = campanha
    ? [titulo, campanha.hemocentro?.nome].filter(Boolean).join(" · ")
    : "";
  const carregando = !falhou && (campanha === undefined || agendados === null);

  return (
    <div className="agendados-pagina">
      <title>{`Agendados · ${titulo} · VemDoar`}</title>
      <MenuNavegacao />

      <main className="agendados-pagina__conteudo">
        <Link to={`/campanhas/${id}`} className="agendados-pagina__voltar">
          <Icone nome="voltar" tamanho={18} />
          Voltar para a campanha
        </Link>

        <header>
          <h1 className="agendados-pagina__titulo">Agendados</h1>
          {subtitulo && <p className="agendados-pagina__subtitulo">{subtitulo}</p>}
        </header>

        {falhou && (
          <Mensagem tipo="erro" titulo="Não foi possível carregar os agendados.">
            <Botao variante="link" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          </Mensagem>
        )}

        {carregando && (
          <p role="status" className="agendados-pagina__estado">
            Carregando agendados…
          </p>
        )}

        {campanha === null && !falhou && (
          <section className="agendados-pagina__cartao">
            <h2>Campanha não encontrada</h2>
            <p>O link pode estar errado, ou a campanha não é do seu hemocentro.</p>
          </section>
        )}

        {campanha && agendados && (
          <>
            <ContadoresAgendados contagem={contagem} />

            {aviso && (
              <Mensagem tipo={aviso.tipo} titulo={aviso.titulo}>
                {aviso.texto}
              </Mensagem>
            )}

            {agendados.length === 0 ? (
              <section className="agendados-pagina__cartao">
                <p>
                  Ninguém agendou ainda. Quando um doador marcar horário pelo VemDoar, ele aparece
                  aqui para você confirmar.
                </p>
              </section>
            ) : (
              <section className="agendados-pagina__cartao" aria-labelledby="titulo-agendados-dia">
                <FiltrosAgendados
                  dias={dias}
                  dia={dia}
                  onDia={setDia}
                  situacao={situacao}
                  onSituacao={setSituacao}
                />
                <h2 id="titulo-agendados-dia" className="agendados-pagina__dia">
                  {dia ? formatarDia(dia) : "Agendados"}
                </h2>
                <TabelaAgendados
                  agendados={doDia}
                  ocupado={ocupado}
                  onConfirmar={confirmar}
                  onConcluir={setConcluindo}
                  onCancelar={setCancelando}
                />
              </section>
            )}
          </>
        )}
      </main>

      <ConcluirDoacaoDialog
        agendado={concluindo}
        usuario={usuario}
        onFechar={() => setConcluindo(null)}
        onConcluida={aoConcluir}
        onRecusado={atualizar}
      />
      <CancelarAgendamentoDialog
        agendado={cancelando}
        usuario={usuario}
        onFechar={() => setCancelando(null)}
        onCancelado={aoCancelar}
        onRecusado={atualizar}
      />
    </div>
  );
}
