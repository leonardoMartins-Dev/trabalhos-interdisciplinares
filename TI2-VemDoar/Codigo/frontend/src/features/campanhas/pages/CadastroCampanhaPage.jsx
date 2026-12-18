import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Botao from "../../../components/Botao";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { cadastrarCampanha } from "../../../services/campanhaService";
import { buscarHemocentroPorId } from "../../../services/hemocentroService";
import { descreverCampanha, STATUS_CAMPANHA } from "../../../utils/campanhas";
import { dataHoraLocalParaIso, isoParaDataHoraLocal } from "../../../utils/mascaras";
import { useAuth } from "../../auth/authContext";
import CamposCampanha from "../components/CamposCampanha";
import CartaoCampanha from "../components/CartaoCampanha";
import useFormularioCampanha, { FORM_CAMPANHA_VAZIO } from "../useFormularioCampanha";
import "./CadastroCampanhaPage.css";

const MS_POR_HORA = 36e5;
const UM_MINUTO_MS = 60_000;

// A campanha costuma começar já: o início vem preenchido com o horário de agora
const formularioInicial = () => ({
  ...FORM_CAMPANHA_VAZIO,
  dataInicio: isoParaDataHoraLocal(new Date().toISOString()),
});

/**
 * Cadastrar Campanha (Gabriel Mota). Só hemocentro (a rota usa perfis={[PERFIL.HEMOCENTRO]}).
 * Rota: /campanhas/nova
 *
 * Layout do molde de telas do Igor (preview/telas.html, "Hemocentro · Criar campanha").
 * Ao lado do formulário, a prévia do card se monta enquanto o hemocentro digita: é exatamente o
 * card que os doadores vão ver na lista (o mesmo CartaoCampanha da tela do Henrique).
 */
export default function CadastroCampanhaPage() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const { formRef, form, erros, alterar, handleChange, handleBlur, validarTudo, mostrarErros } =
    useFormularioCampanha(formularioInicial, { criando: true });

  const [hemocentro, setHemocentro] = useState(null);
  const [falhaHemocentro, setFalhaHemocentro] = useState(false);
  const [tentativaHemocentro, setTentativaHemocentro] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [falhaInesperada, setFalhaInesperada] = useState(false);
  // Relógio da prévia: o prazo e a prioridade mudam com o tempo, mesmo sem digitar nada
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    const relogio = setInterval(() => setAgora(new Date()), UM_MINUTO_MS);
    return () => clearInterval(relogio);
  }, []);

  // O local de coleta não é digitado: vem do cadastro do hemocentro logado
  useEffect(() => {
    let ativo = true;
    buscarHemocentroPorId(usuario._id)
      .then((encontrado) => ativo && setHemocentro(encontrado))
      .catch(() => ativo && setFalhaHemocentro(true));
    return () => {
      ativo = false;
    };
  }, [usuario._id, tentativaHemocentro]);

  const tentarCarregarHemocentro = () => {
    setHemocentro(null);
    setFalhaHemocentro(false);
    setTentativaHemocentro((n) => n + 1);
  };

  const previa = useMemo(() => {
    const dataInicio = dataHoraLocalParaIso(form.dataInicio) ?? agora.toISOString();
    const dataTermino = dataHoraLocalParaIso(form.dataTermino);
    const descrita = descreverCampanha(
      {
        nomeCampanha: form.nomeCampanha,
        tiposSanguineosAceitos: form.tiposSanguineosAceitos,
        dataInicio,
        dataTermino: dataTermino ?? new Date(agora.getTime() + 365 * 24 * MS_POR_HORA).toISOString(),
      },
      agora
    );
    // Sem término ainda, uma campanha ativa não tem prazo nem prioridade para mostrar
    const semPrazo = !dataTermino && descrita.status === STATUS_CAMPANHA.ATIVA;
    return {
      ...descrita,
      ...(semPrazo && { prioridade: null, prazo: { rotulo: "Prazo", valor: "—" } }),
      hemocentro,
    };
  }, [form.nomeCampanha, form.tiposSanguineosAceitos, form.dataInicio, form.dataTermino, hemocentro, agora]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (enviando || !validarTudo()) return;

    setEnviando(true);
    setFalhaInesperada(false);
    try {
      const resultado = await cadastrarCampanha(form, usuario._id);
      if (resultado.ok) {
        navigate(`/campanhas/${resultado.campanha._id}`, { state: { aviso: "criada" } });
        return;
      }
      mostrarErros(resultado.erros);
    } catch (erro) {
      console.error("Erro inesperado ao criar a campanha:", erro);
      setFalhaInesperada(true);
    }
    setEnviando(false);
  };

  return (
    <div className="criar-campanha">
      <title>Criar campanha · VemDoar</title>
      <MenuNavegacao />

      <main className="criar-campanha__conteudo">
        <Link to="/campanhas" className="criar-campanha__voltar">
          <Icone nome="voltar" tamanho={18} />
          Voltar para campanhas
        </Link>

        <header className="criar-campanha__cabecalho">
          <h1 className="criar-campanha__titulo">Criar campanha de doação</h1>
          <p className="criar-campanha__subtitulo">
            Diga quais tipos sanguíneos faltam e até quando. A campanha aparece para os doadores
            assim que começar.
          </p>
        </header>

        <div className="criar-campanha__grade">
          <form ref={formRef} className="criar-campanha__formulario" onSubmit={handleSubmit} noValidate>
            {erros.geral && (
              <Mensagem tipo="erro" titulo="Não foi possível criar a campanha.">
                {erros.geral}
              </Mensagem>
            )}
            {falhaInesperada && (
              <Mensagem tipo="erro" titulo="Não foi possível criar a campanha.">
                Confira a conexão e tente de novo. O que você digitou continua aqui.
              </Mensagem>
            )}

            <CamposCampanha
              form={form}
              erros={erros}
              alterar={alterar}
              handleChange={handleChange}
              handleBlur={handleBlur}
            />

            <section className="criar-campanha__local" aria-labelledby="titulo-local">
              <h2 id="titulo-local" className="campo__rotulo">
                Local de coleta
              </h2>
              {hemocentro ? (
                <p className="criar-campanha__local-texto">
                  <Icone nome="local" tamanho={18} />
                  <span>
                    <strong>{hemocentro.nome}</strong>
                    {hemocentro.localColeta && <span>{hemocentro.localColeta}</span>}
                    <span>{hemocentro.endereco}</span>
                  </span>
                </p>
              ) : falhaHemocentro ? (
                <Mensagem tipo="erro" titulo="Não foi possível carregar o endereço do hemocentro.">
                  Confira a conexão e tente de novo.
                  <Botao variante="link" onClick={tentarCarregarHemocentro}>
                    Tentar de novo
                  </Botao>
                </Mensagem>
              ) : (
                <p className="criar-campanha__local-texto" role="status">
                  Carregando o endereço do hemocentro…
                </p>
              )}
              <p className="campo__dica">Vem do cadastro do hemocentro. A doação acontece neste endereço.</p>
            </section>

            <footer className="criar-campanha__rodape">
              <Link to="/campanhas" className="botao botao--secundario">
                Cancelar
              </Link>
              <Botao type="submit" carregando={enviando}>
                {enviando ? "Criando campanha…" : "Criar campanha"}
              </Botao>
            </footer>
          </form>

          <aside className="criar-campanha__lateral" aria-labelledby="titulo-previa">
            <h2 id="titulo-previa" className="criar-campanha__previa-titulo">
              Prévia
            </h2>
            <p className="criar-campanha__previa-texto">Assim o card aparece na lista dos doadores.</p>
            <ul className="criar-campanha__previa" aria-live="polite">
              <CartaoCampanha campanha={previa} />
            </ul>
          </aside>
        </div>
      </main>
    </div>
  );
}
