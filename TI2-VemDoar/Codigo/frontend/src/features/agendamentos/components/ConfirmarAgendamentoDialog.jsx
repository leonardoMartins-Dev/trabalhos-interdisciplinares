import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Botao from "../../../components/Botao";
import Dialogo from "../../../components/Dialogo";
import Mensagem from "../../../components/Mensagem";
import { rotuloTipoSanguineo } from "../../../constants/enums";
import { buscarDoadorPorId } from "../../../services/doadorService";
import { formatarCpf } from "../../../utils/mascaras";
import { formatarDia } from "../../../utils/horarios";

// dataNascimento é meia-noite UTC: no fuso do Brasil, sem timeZone, cairia no dia anterior
const dataNascimentoBR = (iso) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "UTC" });

/** Confirmação do agendamento. Props: dados do horário, usuario e callbacks da janela. */
export default function ConfirmarAgendamentoDialog({
  aberto,
  usuario,
  dia,
  horario,
  local,
  onFechar,
  onConfirmar,
  carregando,
  erro,
}) {
  const { pathname, search } = useLocation();
  const [doador, setDoador] = useState(null);
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  // Com a escolha na URL, o Perfil consegue trazer a pessoa de volta para este mesmo dia e horário
  const irAoPerfil = { to: "/perfil", state: { voltarPara: pathname + search } };

  useEffect(() => {
    let ativo = true;
    if (aberto) {
      buscarDoadorPorId(usuario._id)
        .then((resultado) => ativo && setDoador(resultado))
        .catch(() => ativo && setFalhou(true));
    }

    return () => {
      ativo = false;
    };
  }, [aberto, usuario._id, tentativa]);

  const tentarDeNovo = () => {
    setFalhou(false);
    setDoador(null);
    setTentativa((n) => n + 1);
  };

  return (
    <Dialogo
      aberto={aberto}
      titulo="Confirme o seu agendamento"
      tamanho="md"
      onFechar={onFechar}
      travado={carregando}
    >
      <div className="janela__conteudo">
        <dl className="confirmar-agendamento__resumo">
          <div>
            <dt>Dia</dt>
            <dd>{formatarDia(dia)}</dd>
          </div>
          <div>
            <dt>Horário</dt>
            <dd>{horario}</dd>
          </div>
          <div>
            <dt>Local</dt>
            <dd>{local}</dd>
          </div>
        </dl>
        <p className="janela__texto">Confira os dados que vamos enviar ao hemocentro:</p>
        {doador ? (
          <dl className="confirmar-agendamento__dados">
            <div>
              <dt>Nome completo</dt>
              <dd>{doador.nome}</dd>
            </div>
            <div>
              <dt>Data de nascimento</dt>
              <dd>{dataNascimentoBR(doador.dataNascimento)}</dd>
            </div>
            <div>
              <dt>CPF</dt>
              <dd>{formatarCpf(doador.cpf)}</dd>
            </div>
            <div>
              <dt>Tipo sanguíneo</dt>
              <dd>{rotuloTipoSanguineo(doador.tipoSanguineo)}</dd>
            </div>
            <div>
              <dt>Telefone</dt>
              <dd>{doador.telefone ?? "Não informado"}</dd>
            </div>
            <div>
              <dt>E-mail</dt>
              <dd>{doador.email}</dd>
            </div>
          </dl>
        ) : falhou ? (
          <Mensagem tipo="erro" titulo="Não foi possível carregar os seus dados.">
            Confira a conexão e tente de novo.
            <Botao variante="link" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          </Mensagem>
        ) : (
          <p role="status">Carregando os seus dados…</p>
        )}
        <Link {...irAoPerfil} className="confirmar-agendamento__perfil">
          Algum dado errado? Corrija no Perfil
        </Link>
        {erro && (
          <Mensagem tipo="erro" titulo="Não foi possível confirmar.">
            {erro.motivo === "telefone" ? (
              <>
                {erro.texto} <Link {...irAoPerfil}>Cadastre seu telefone no Perfil</Link>.
              </>
            ) : (
              erro.texto
            )}
          </Mensagem>
        )}
      </div>
      <footer className="janela__rodape">
        <Botao variante="secundario" onClick={onFechar} disabled={carregando}>
          Voltar
        </Botao>
        <Botao onClick={onConfirmar} carregando={carregando} disabled={!doador}>
          {carregando ? "Salvando…" : "Confirmar agendamento"}
        </Botao>
      </footer>
    </Dialogo>
  );
}
