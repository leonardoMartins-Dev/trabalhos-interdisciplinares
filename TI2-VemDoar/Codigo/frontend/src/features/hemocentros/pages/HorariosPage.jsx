import { useEffect, useState } from "react";
import MenuNavegacao from "../../../components/MenuNavegacao";
import { listarHorariosDoDia, resumirHorariosDoMes } from "../../../services/horarioService";
import { diaDeHoje, rotuloHorario, somarDias } from "../../../utils/horarios";
import { useAuth } from "../../auth/authContext";
import FormularioHorarios from "../components/FormularioHorarios";
import CalendarioHorarios from "../components/CalendarioHorarios";
import ListaHorariosDoDia from "../components/ListaHorariosDoDia";
import RemoverHorarioDialog from "../components/RemoverHorarioDialog";
import "./HorariosPage.css";

/**
 * Horários de atendimento (Gabriel Mota, artefato 2 da Sprint 2). Só hemocentro.
 * Rota: /hemocentro/horarios
 *
 * À esquerda, o formulário abre horários; à direita, o calendário e os horários do dia.
 */
export default function HorariosPage() {
  const { usuario } = useAuth();

  const [dia, setDia] = useState(() => diaDeHoje());
  const [horarios, setHorarios] = useState(null); // null = carregando
  const [falhou, setFalhou] = useState(false);
  const [versao, setVersao] = useState(0);
  const [mesExibido, setMesExibido] = useState(() => diaDeHoje().slice(0, 7));
  const [calendario, setCalendario] = useState(null);
  const [removendo, setRemovendo] = useState(null);
  const [aviso, setAviso] = useState(null);
  const chaveCalendario = `${usuario._id}/${mesExibido}/${versao}`;
  const calendarioAtual = calendario?.chave === chaveCalendario ? calendario : null;

  useEffect(() => {
    let ativo = true;
    listarHorariosDoDia(usuario._id, dia)
      .then((lista) => ativo && setHorarios(lista))
      .catch(() => ativo && setFalhou(true));
    return () => {
      ativo = false;
    };
  }, [usuario._id, dia, versao]);

  useEffect(() => {
    let ativo = true;
    const [ano, mes] = mesExibido.split("-").map(Number);
    resumirHorariosDoMes(usuario._id, ano, mes)
      .then((resumo) => ativo && setCalendario({ chave: chaveCalendario, resumo, falhou: false }))
      .catch(() => ativo && setCalendario({ chave: chaveCalendario, resumo: null, falhou: true }));
    return () => {
      ativo = false;
    };
  }, [usuario._id, mesExibido, chaveCalendario]);

  const atualizar = () => setVersao((n) => n + 1);

  // Volta ao "carregando" e, se o dia for outro, busca o novo dia
  const mostrarDia = (novoDia) => {
    setAviso(null);
    setMesExibido(novoDia.slice(0, 7));
    if (novoDia === dia) return;
    setHorarios(null);
    setFalhou(false);
    setDia(novoDia);
  };

  const trocarMes = (passo) => {
    setMesExibido((mesAtual) => {
      const data = new Date(`${mesAtual}-01T00:00:00.000Z`);
      data.setUTCMonth(data.getUTCMonth() + passo);
      return data.toISOString().slice(0, 7);
    });
  };

  const tentarDeNovo = () => {
    setHorarios(null);
    setFalhou(false);
    atualizar();
  };

  const handleAdicionados = (diaDosHorarios) => {
    mostrarDia(diaDosHorarios);
    atualizar();
  };

  const handleRemovido = () => {
    setAviso(`Horário ${rotuloHorario(removendo)} removido.`);
    setRemovendo(null);
    atualizar();
  };

  return (
    <div className="horarios">
      <title>Horários de atendimento · VemDoar</title>
      <MenuNavegacao />

      <main className="horarios__conteudo">
        <header>
          <h1 className="horarios__titulo">Horários de atendimento</h1>
          <p className="horarios__subtitulo">
            Abra os horários em que o hemocentro recebe doadores. Só aparecem para agendar os horários
            livres.
          </p>
        </header>

        <div className="horarios__grade">
          <FormularioHorarios
            usuario={usuario}
            onDiaEscolhido={mostrarDia}
            onAdicionados={handleAdicionados}
          />
          <div className="horarios__agenda">
            <CalendarioHorarios
              mesExibido={mesExibido}
              dia={dia}
              resumo={calendarioAtual?.resumo ?? null}
              falhou={calendarioAtual?.falhou ?? false}
              onSelecionarDia={mostrarDia}
              onTrocarMes={trocarMes}
              onTentarDeNovo={atualizar}
            />
            <ListaHorariosDoDia
              dia={dia}
              horarios={horarios}
              falhou={falhou}
              aviso={aviso}
              onTrocarDia={(passo) => mostrarDia(somarDias(dia, passo))}
              onTentarDeNovo={tentarDeNovo}
              onRemover={setRemovendo}
            />
          </div>
        </div>
      </main>

      <RemoverHorarioDialog
        horario={removendo}
        dia={dia}
        usuario={usuario}
        onFechar={() => setRemovendo(null)}
        onRemovido={handleRemovido}
        onRecusado={atualizar}
      />
    </div>
  );
}
