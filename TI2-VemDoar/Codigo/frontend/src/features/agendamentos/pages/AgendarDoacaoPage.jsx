import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import {
  agendarDoacao,
  listarDiasDisponiveis,
  listarHorariosLivres,
} from "../../../services/agendamentoService";
import { TIPO_INTERACAO } from "../../../constants/enums";
import { buscarCampanhaVisivel, registrarInteracao } from "../../../services/campanhaService";
import { formatarDia } from "../../../utils/horarios";
import { rotuloDiaAgendamento } from "../../../utils/agendamentos";
import { STATUS_CAMPANHA, tituloDaCampanha } from "../../../utils/campanhas";
import { useAuth } from "../../auth/authContext";
import CarimboTipo from "../../campanhas/components/CarimboTipo";
import SeloPrioridade from "../../campanhas/components/SeloPrioridade";
import ConfirmarAgendamentoDialog from "../components/ConfirmarAgendamentoDialog";
import SeletorDia from "../components/SeletorDia";
import SeletorHorario from "../components/SeletorHorario";
import "./AgendarDoacaoPage.css";

/**
 * Agendar doação (Leonardo Martins Macedo, artefato 1 da Sprint 2).
 * Rota: /campanhas/:id/agendar
 * Wireframe: 1 resumo · 2 dia · 3 horário · 4 continuar · 5 voltar · 6 antes de agendar.
 */
export default function AgendarDoacaoPage() {
  const { id } = useParams();
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const [campanha, setCampanha] = useState(undefined);
  const [dias, setDias] = useState(null);
  const [resultadoHorarios, setResultadoHorarios] = useState(null);
  const [falha, setFalha] = useState(false);
  const [versao, setVersao] = useState(0);
  const [confirmando, setConfirmando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState(null);

  // A escolha mora na URL. Dia ou horário que não estiver mais disponível é ignorado aqui.
  const diaDaUrl = parametros.get("dia") ?? "";
  const horarioId = parametros.get("horario") ?? "";
  const diaSelecionado = dias?.find((item) => item.dia === diaDaUrl && !item.lotado);
  const dia = diaSelecionado?.dia ?? "";
  const horarios = resultadoHorarios?.dia === dia ? resultadoHorarios.lista : null;
  const horarioSelecionado = horarios?.find(
    (horario) => horario._id === horarioId && horario.livre
  );

  const selecionar = (proximoDia, proximoHorario = "") => {
    const proximo = new URLSearchParams({ dia: proximoDia });
    if (proximoHorario) proximo.set("horario", proximoHorario);
    setErro(null);
    setParametros(proximo, { replace: true });
  };

  useEffect(() => {
    let ativo = true;
    Promise.all([buscarCampanhaVisivel(id, usuario), listarDiasDisponiveis(id)])
      .then(([resultado, disponiveis]) => {
        if (!ativo) return;
        setCampanha(resultado);
        setDias(resultado?.status === STATUS_CAMPANHA.ATIVA ? disponiveis : []);
      })
      .catch(() => ativo && setFalha(true));

    return () => {
      ativo = false;
    };
  }, [id, usuario, versao]);

  // Painel do hemocentro (Gabriel Sousa Aguiar): abrir a tela de agendar conta o interesse do
  // doador na campanha, uma vez por dia. Roda sem esperar e sem mostrar nada.
  const campanhaAbertaId = campanha?._id;
  useEffect(() => {
    if (!campanhaAbertaId) return;
    registrarInteracao(campanhaAbertaId, TIPO_INTERACAO.INTERESSE, usuario).catch(() => {});
  }, [campanhaAbertaId, usuario]);

  useEffect(() => {
    if (!campanha || !dia) return;

    let ativo = true;
    listarHorariosLivres(id, dia)
      .then((lista) => ativo && setResultadoHorarios({ dia, lista }))
      .catch(() => ativo && setFalha(true));

    return () => {
      ativo = false;
    };
  }, [id, campanha, dia, versao]);

  const recarregar = () => setVersao((atual) => atual + 1);

  const tentarDeNovo = () => {
    setFalha(false);
    setDias(null);
    setResultadoHorarios(null);
    recarregar();
  };

  const local = [campanha?.hemocentro?.nome, campanha?.hemocentro?.localColeta]
    .filter(Boolean)
    .join(" · ") || "Local não informado";
  const escolha = horarioSelecionado ? rotuloDiaAgendamento(dia) : null;

  const confirmar = async () => {
    if (!horarioSelecionado) return;

    setSalvando(true);
    setErro(null);
    try {
      const resultado = await agendarDoacao(
        { campanhaId: id, horarioDisponivelId: horarioId },
        usuario
      );
      setSalvando(false);

      if (!resultado.ok) {
        // Alguém reservou antes: volta para a tela, com os horários atualizados
        if (resultado.motivo === "horario") {
          setConfirmando(false);
          selecionar(dia);
          recarregar();
        }
        setErro({ motivo: resultado.motivo, texto: resultado.erros.geral });
        return;
      }

      const texto =
        `Para ${formatarDia(dia)} às ${horarioSelecionado.horaInicio}. ` +
        "O hemocentro vai ligar para confirmar.";
      setConfirmando(false);
      // Meus agendamentos (artefato 4) mostra o aviso "Agendamento enviado" e o novo agendamento
      navigate("/agendamentos", {
        replace: true,
        state: { aviso: "agendado", texto },
      });
    } catch (falhaInesperada) {
      console.error("Erro inesperado ao agendar a doação:", falhaInesperada);
      setSalvando(false);
      setErro({ texto: "Confira a conexão e tente de novo." });
    }
  };

  return (
    <div className="agendar-doacao">
      <title>Agendar doação · VemDoar</title>
      <MenuNavegacao />

      <main className="agendar-doacao__conteudo">
        <Link to={`/campanhas/${id}`} className="agendar-doacao__voltar">
          <Icone nome="voltar" tamanho={18} />
          Voltar para a campanha
        </Link>

        <header>
          <h1 className="agendar-doacao__titulo">Agendar doação</h1>
          <p className="agendar-doacao__subtitulo">
            Escolha o dia e o horário. O hemocentro recebe o seu agendamento na hora.
          </p>
        </header>

        {falha && (
          <Mensagem tipo="erro" titulo="Não foi possível carregar os horários.">
            <Botao variante="link" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          </Mensagem>
        )}

        {!falha && campanha === undefined && (
          <p role="status">Carregando campanha e horários…</p>
        )}

        {campanha === null && (
          <section className="agendar-doacao__cartao">
            <h2>Campanha não encontrada</h2>
            <p>O link pode estar errado, ou a campanha foi removida.</p>
          </section>
        )}

        {campanha && campanha.status !== STATUS_CAMPANHA.ATIVA && (
          <section className="agendar-doacao__cartao">
            <h2>Esta campanha não está recebendo agendamentos.</h2>
          </section>
        )}

        {campanha?.status === STATUS_CAMPANHA.ATIVA && dias === null && !falha && (
          <p role="status">Carregando dias e horários disponíveis…</p>
        )}

        {campanha?.status === STATUS_CAMPANHA.ATIVA && dias?.length === 0 && !falha && (
          <section className="agendar-doacao__cartao">
            <p>O hemocentro ainda não abriu horários para esta campanha. Volte em breve.</p>
          </section>
        )}

        {campanha?.status === STATUS_CAMPANHA.ATIVA && dias?.length > 0 && (
          <div className="agendar-doacao__grade">
            <section className="agendar-doacao__cartao">
              <div className="agendar-doacao__resumo">
                <CarimboTipo tipos={campanha.tiposSanguineosAceitos} />
                <div>
                  <h2>{tituloDaCampanha(campanha)}</h2>
                  <p>{local}</p>
                </div>
                <SeloPrioridade prioridade={campanha.prioridade} status={campanha.status} />
              </div>

              <SeletorDia dias={dias} selecionado={dia} onChange={(novoDia) => selecionar(novoDia)} />

              {horarios && (
                <>
                  <SeletorHorario
                    horarios={horarios}
                    selecionado={horarioSelecionado?._id ?? ""}
                    diaRotulo={formatarDia(dia)}
                    onChange={(novoHorario) => selecionar(dia, novoHorario)}
                  />
                  <p className="agendar-doacao__nota">
                    Horário riscado já está reservado por outro doador.
                  </p>
                </>
              )}

              {erro && !confirmando && <Mensagem tipo="erro">{erro.texto}</Mensagem>}

              <footer className="agendar-doacao__acoes">
                <Botao variante="secundario" onClick={() => navigate(`/campanhas/${id}`)}>
                  Voltar
                </Botao>
                <Botao
                  disabled={!horarioSelecionado}
                  onClick={() => {
                    setErro(null);
                    setConfirmando(true);
                  }}
                >
                  {escolha
                    ? `Continuar · ${escolha.semana.toLowerCase()} ${escolha.data}, ${horarioSelecionado.horaInicio}`
                    : "Continuar"}
                </Botao>
              </footer>
            </section>

            <aside className="agendar-doacao__antes">
              <h2>Antes de agendar</h2>
              <p>
                Faça a pré-triagem: em 2 minutos você descobre se há algum impedimento
                para doar hoje.
              </p>
              <Link to="/pre-triagem" className="botao botao--secundario botao--largura-total">
                Fazer pré-triagem
              </Link>
              <ul>
                <li>Leve um documento oficial com foto</li>
                <li>Durma pelo menos 6 horas antes</li>
                <li>Não vá em jejum</li>
              </ul>
            </aside>
          </div>
        )}
      </main>

      {campanha && horarioSelecionado && (
        <ConfirmarAgendamentoDialog
          aberto={confirmando}
          usuario={usuario}
          dia={dia}
          horario={horarioSelecionado.horaInicio}
          local={local}
          onFechar={() => setConfirmando(false)}
          onConfirmar={confirmar}
          carregando={salvando}
          erro={erro}
        />
      )}
    </div>
  );
}
