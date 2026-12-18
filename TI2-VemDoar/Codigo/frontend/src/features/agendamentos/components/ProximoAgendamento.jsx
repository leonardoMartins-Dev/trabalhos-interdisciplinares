import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import Mensagem from "../../../components/Mensagem";
import { linkComoChegar, rotuloDiaExtenso } from "../../../utils/meusAgendamentos";
import CarimboTipo from "../../campanhas/components/CarimboTipo";
import SeloSituacao from "./SeloSituacao";
import "./ProximoAgendamento.css";

/**
 * Caixa do próximo agendamento (wireframe 1 a 3 de Meus agendamentos).
 *   1 dia e horário em destaque, situação, campanha, hemocentro, local de coleta e endereço
 *   2 "Como chegar": abre a rota no Google Maps, como nos detalhes da campanha
 *   3 "Cancelar agendamento": pede confirmação; só aparece até o horário marcado
 * Sem agendamento em aberto, a caixa vira um convite para "Ver campanhas".
 *
 * - agendamento: o `proximo` de listarAgendamentosDoDoador (ou null)
 * - podeCancelar: regra de utils/meusAgendamentos.js, já calculada pela página
 * - onCancelar(): a página abre a janela de confirmação
 */
export default function ProximoAgendamento({ agendamento, podeCancelar, onCancelar }) {
  if (!agendamento) {
    return (
      <section className="proximo-agendamento proximo-agendamento--vazio" aria-labelledby="titulo-proximo">
        <h2 id="titulo-proximo" className="proximo-agendamento__rotulo">
          Próximo agendamento
        </h2>
        <p className="proximo-agendamento__vazio-titulo">Você não tem nenhum agendamento em aberto</p>
        <p className="proximo-agendamento__vazio-texto">
          Escolha uma campanha ativa e reserve o dia e o horário da sua doação.
        </p>
        <Link to="/campanhas" className="botao botao--primario">
          Ver campanhas
        </Link>
      </section>
    );
  }

  const { campanha, hemocentro } = agendamento;
  const local = [hemocentro?.nome, hemocentro?.localColeta].filter(Boolean).join(" · ");

  return (
    <section className="proximo-agendamento" aria-labelledby="titulo-proximo">
      <header className="proximo-agendamento__cabecalho">
        <h2 id="titulo-proximo" className="proximo-agendamento__rotulo">
          Próximo agendamento
        </h2>
        <SeloSituacao status={agendamento.status} />
      </header>

      <p className="proximo-agendamento__data">
        {rotuloDiaExtenso(agendamento.data)} · {agendamento.horario}
      </p>

      <div className="proximo-agendamento__campanha">
        {campanha && <CarimboTipo tipos={campanha.tiposSanguineosAceitos} tamanho="sm" />}
        <p className="proximo-agendamento__nome">{campanha?.nomeCampanha ?? "Campanha removida"}</p>
      </div>

      <address className="proximo-agendamento__local">
        <Icone nome="local" tamanho={18} />
        <span>
          {local || "Hemocentro não informado"}
          {hemocentro?.endereco && <span className="proximo-agendamento__endereco">{hemocentro.endereco}</span>}
        </span>
      </address>

      {!podeCancelar && (
        <Mensagem tipo="info" titulo="O horário deste agendamento já passou.">
          Se você não conseguiu ir, fale com o hemocentro para atualizar a situação.
        </Mensagem>
      )}

      <div className="proximo-agendamento__acoes">
        {hemocentro?.endereco && (
          <a
            className="botao botao--secundario"
            href={linkComoChegar(hemocentro.endereco)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icone nome="local" tamanho={18} />
            Como chegar
            <span className="sr-only"> (abre em uma nova aba)</span>
          </a>
        )}
        {podeCancelar && (
          <Botao variante="secundario" className="proximo-agendamento__cancelar" onClick={onCancelar}>
            <Icone nome="fechar" tamanho={18} />
            Cancelar agendamento
          </Botao>
        )}
      </div>
    </section>
  );
}
