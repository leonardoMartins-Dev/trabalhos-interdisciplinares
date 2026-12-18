import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Botao from "../../../components/Botao";
import Dialogo from "../../../components/Dialogo";
import Mensagem from "../../../components/Mensagem";
import { CARGO_FUNCIONARIO } from "../../../constants/enums";
import { contarHorariosFuturos, removerFuncionario } from "../../../services/hemocentroService";

const plural = (quantidade, singular, varios) => `${quantidade} ${quantidade === 1 ? singular : varios}`;

/**
 * Confirmação de remover funcionário (artefato 7). Para enfermeiro, confere antes se ele tem
 * horários que ainda não aconteceram: se tiver, avisa quantos e não deixa remover.
 * A service confere de novo ao remover (a regra vale mesmo se a tela falhar).
 *
 * - funcionario: quem remover (null = fechado)
 * - onRemovido(funcionarios): saiu; a página atualiza a lista e fecha
 */
export default function RemoverFuncionarioDialog({ funcionario, usuario, onFechar, onRemovido }) {
  const [horarios, setHorarios] = useState(null); // { livres, reservados } | null
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState(null);

  const enfermeiro = funcionario?.cargo === CARGO_FUNCIONARIO.ENFERMEIRO;

  useEffect(() => {
    if (!funcionario || !enfermeiro) return undefined;
    let ativo = true;
    contarHorariosFuturos(usuario._id, funcionario.registro)
      .then((contagem) => ativo && setHorarios(contagem))
      // Se a conferência falhar, libera o botão: a service confere de novo ao remover
      .catch(() => ativo && setHorarios({ livres: 0, reservados: 0 }));
    return () => {
      ativo = false;
    };
  }, [funcionario, enfermeiro, usuario._id]);

  const fechar = () => {
    setErro(null);
    setHorarios(null);
    onFechar();
  };

  const confirmar = async () => {
    setEnviando(true);
    setErro(null);
    try {
      const r = await removerFuncionario(funcionario.registro, usuario);
      if (r.ok) {
        setHorarios(null);
        onRemovido(r.funcionarios);
      } else {
        setErro(r.erros.geral);
      }
    } catch {
      setErro("Confira a conexão e tente de novo.");
    } finally {
      setEnviando(false);
    }
  };

  const totalHorarios = horarios ? horarios.livres + horarios.reservados : 0;
  const bloqueado = enfermeiro && totalHorarios > 0;
  const conferindo = enfermeiro && !horarios;

  const descricaoHorarios = () => {
    const partes = [];
    if (horarios.livres > 0) partes.push(plural(horarios.livres, "horário livre", "horários livres"));
    if (horarios.reservados > 0) partes.push(plural(horarios.reservados, "horário reservado", "horários reservados"));
    return partes.join(" e ");
  };

  return (
    <Dialogo
      aberto={Boolean(funcionario)}
      titulo="Remover da equipe?"
      tamanho="sm"
      onFechar={fechar}
      travado={enviando}
    >
      {funcionario && (
        <>
          <div className="janela__conteudo">
            <p className="janela__texto">
              <strong>{funcionario.nome}</strong> ({funcionario.registro}) sai da equipe do hemocentro.
              {enfermeiro && " Depois disso, não dá para abrir horários com este enfermeiro."}
            </p>

            {bloqueado && (
              <Mensagem tipo="erro" titulo={`${funcionario.nome} tem ${descricaoHorarios()} nos próximos dias.`}>
                Remova os horários livres e cancele os agendamentos antes.{" "}
                <Link to="/hemocentro/horarios">Ir para Horários</Link>
              </Mensagem>
            )}

            {erro && !bloqueado && (
              <Mensagem tipo="erro" titulo="Não foi possível remover.">
                {erro}
              </Mensagem>
            )}
          </div>
          <footer className="janela__rodape">
            <Botao variante="secundario" onClick={fechar} disabled={enviando}>
              {bloqueado ? "Fechar" : "Manter na equipe"}
            </Botao>
            {!bloqueado && (
              <Botao variante="perigo" onClick={confirmar} carregando={enviando} disabled={conferindo}>
                {enviando ? "Removendo…" : conferindo ? "Conferindo horários…" : "Remover"}
              </Botao>
            )}
          </footer>
        </>
      )}
    </Dialogo>
  );
}
