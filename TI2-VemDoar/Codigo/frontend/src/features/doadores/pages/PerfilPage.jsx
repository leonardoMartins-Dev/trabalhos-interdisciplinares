import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Botao from "../../../components/Botao";
import Campo from "../../../components/Campo";
import Icone from "../../../components/Icone";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { ROTULO_RANK, ROTULO_SEXO, SEXO, TIPO_SANGUINEO, rotuloTipoSanguineo } from "../../../constants/enums";
import { atualizarPerfil, buscarDoadorPorId } from "../../../services/doadorService";
import { formatarCpf, formatarTelefone } from "../../../utils/mascaras";
import { validarPerfil } from "../../../utils/validacoes";
import { useAuth } from "../../auth/authContext";
import SeletorTipoSanguineo from "../components/SeletorTipoSanguineo";
import "./PerfilPage.css";

// Só nome, telefone, peso, sexo e tipo sanguíneo são editáveis (Sprint 2, artefato 6; sexo na Sprint 3)
const formularioDoDoador = (doador) => ({
  nome: doador.nome,
  telefone: doador.telefone ?? "",
  pesoMenor50kg: doador.pesoMenor50kg ?? null,
  sexo: doador.sexo ?? null,
  tipoSanguineo: doador.tipoSanguineo,
});

// "1998-03-21T00:00:00.000Z" → "21/03/1998" (em UTC, como a data é salva)
const dataParaTela = (iso) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "UTC" });

// O banco não guarda a data de cadastro: o início do _id (ObjectId) é o horário de criação
const anoDeCadastro = (id) => new Date(parseInt(id.slice(0, 8), 16) * 1000).getFullYear();

const OPCOES_PESO = [
  { valor: false, rotulo: "50 kg ou mais" },
  { valor: true, rotulo: "Menos de 50 kg" },
];

// Sexo é opcional (Sprint 3, artefato 4): só define o intervalo entre doações, 60 ou 90 dias
const OPCOES_SEXO = [
  { valor: SEXO.MASCULINO, rotulo: ROTULO_SEXO.MASCULINO },
  { valor: SEXO.FEMININO, rotulo: ROTULO_SEXO.FEMININO },
  { valor: null, rotulo: "Prefiro não informar" },
];

/**
 * Perfil do doador (Sprint 2, Igor). Rota /perfil, só doador.
 *
 * Numeração do wireframe: 1 resumo · 2 nome · 3 dados da conta (só leitura) · 4 telefone ·
 * 5 peso · 6 tipo sanguíneo · 7 Salvar alterações · 8 mensagem de resultado.
 */
export default function PerfilPage() {
  const { usuario, atualizarUsuario } = useAuth();
  // Quem veio da confirmação do agendamento volta para o mesmo dia e horário
  const voltarPara = useLocation().state?.voltarPara;

  const [doador, setDoador] = useState(null); // null = carregando
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [form, setForm] = useState(null);
  const [erros, setErros] = useState({});
  const [resultado, setResultado] = useState(null); // { tipo: "sucesso" | "erro", texto }
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;
    buscarDoadorPorId(usuario._id)
      .then((encontrado) => {
        if (!ativo) return;
        if (!encontrado) return setFalhou(true);
        setDoador(encontrado);
        setForm(formularioDoDoador(encontrado));
      })
      .catch(() => ativo && setFalhou(true));
    return () => {
      ativo = false;
    };
  }, [usuario._id, tentativa]);

  const tentarDeNovo = () => {
    setDoador(null);
    setForm(null);
    setFalhou(false);
    setTentativa((n) => n + 1);
  };

  // "Salvar alterações" só habilita quando algo mudou
  const mudou = useMemo(() => {
    if (!doador || !form) return false;
    const salvo = formularioDoDoador(doador);
    return Object.keys(salvo).some((campo) => salvo[campo] !== form[campo]);
  }, [doador, form]);

  const alterar = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
    setResultado(null);
  };

  const salvar = async (evento) => {
    evento.preventDefault();

    const errosLocais = validarPerfil(form, doador);
    if (Object.keys(errosLocais).length > 0) return setErros(errosLocais);

    setSalvando(true);
    try {
      const r = await atualizarPerfil(usuario._id, form, usuario);
      if (r.ok) {
        setDoador(r.doador);
        setForm(formularioDoDoador(r.doador));
        setErros({});
        setResultado({ tipo: "sucesso", texto: "Perfil atualizado." });
        if (r.alterados.includes("nome")) atualizarUsuario({ nome: r.doador.nome });
      } else if (r.erros) {
        setErros(r.erros);
      } else {
        setResultado({
          tipo: "erro",
          texto: "Não foi possível salvar o seu perfil. Entre de novo e tente outra vez.",
        });
      }
    } catch {
      setResultado({
        tipo: "erro",
        texto: "Não conseguimos salvar agora. Confira a conexão e tente de novo.",
      });
    } finally {
      setSalvando(false);
    }
  };

  const tipoEditavel = doador?.tipoSanguineo === TIPO_SANGUINEO.DESCONHECIDO;

  return (
    <div className="perfil-pagina">
      <title>Meu perfil · VemDoar</title>
      <MenuNavegacao />

      <main className="perfil-pagina__conteudo">
        {voltarPara && (
          <Link to={voltarPara} className="perfil-pagina__voltar">
            <Icone nome="voltar" tamanho={18} />
            Voltar para o agendamento
          </Link>
        )}

        <header>
          <h1 className="perfil-pagina__titulo">Meu perfil</h1>
          <p className="perfil-pagina__subtitulo">
            Mantenha seus dados atualizados: o hemocentro usa o telefone para confirmar o seu horário.
          </p>
        </header>

        {falhou && (
          <Mensagem tipo="erro" titulo="Não conseguimos abrir o seu perfil.">
            Confira a conexão e tente de novo.
            <Botao variante="link" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          </Mensagem>
        )}

        {!falhou && !doador && (
          <p className="perfil-pagina__carregando" role="status">
            Carregando seu perfil…
          </p>
        )}

        {doador && form && (
          <div className="perfil-pagina__grade">
            {/* 1. Resumo */}
            <section className="perfil-resumo" aria-label="Resumo do doador">
              <span className="perfil-resumo__avatar" aria-hidden="true">
                {doador.nome.trim().charAt(0).toUpperCase()}
              </span>
              <h2 className="perfil-resumo__nome">{doador.nome}</h2>
              <p className="perfil-resumo__desde">Doador desde {anoDeCadastro(doador._id)}</p>
              <dl className="perfil-resumo__dados">
                <div>
                  <dt>Nível</dt>
                  <dd>{ROTULO_RANK[doador.rank] ?? doador.rank}</dd>
                </div>
                <div>
                  <dt>Doações</dt>
                  <dd>{doador.qtdDoacoes}</dd>
                </div>
                <div>
                  <dt>Tipo</dt>
                  <dd>{rotuloTipoSanguineo(doador.tipoSanguineo) ?? "—"}</dd>
                </div>
              </dl>
            </section>

            <form className="perfil-form" onSubmit={salvar} noValidate>
              {/* 8. Mensagem de resultado */}
              {resultado && <Mensagem tipo={resultado.tipo} titulo={resultado.texto} />}

              <h2 className="perfil-form__secao">Dados pessoais</h2>

              <div className="perfil-form__grade">
                {/* 2. Nome */}
                <Campo
                  label="Nome completo"
                  name="nome"
                  autoComplete="name"
                  value={form.nome}
                  onChange={(e) => alterar("nome", e.target.value)}
                  erro={erros.nome}
                />

                {/* 4. Telefone */}
                <Campo
                  label="Telefone"
                  name="telefone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="(31) 98765-4321"
                  value={form.telefone}
                  onChange={(e) => alterar("telefone", formatarTelefone(e.target.value))}
                  erro={erros.telefone}
                  dica={
                    doador.telefone
                      ? undefined
                      : "Obrigatório para agendar: o hemocentro liga para confirmar."
                  }
                />
              </div>

              {/* 5. Peso */}
              <fieldset className="perfil-peso" aria-describedby="perfil-peso-ajuda">
                <legend className="campo__rotulo">Peso</legend>
                <div className="perfil-peso__opcoes">
                  {OPCOES_PESO.map((opcao) => (
                    <label key={String(opcao.valor)} className="perfil-peso__opcao">
                      <input
                        type="radio"
                        name="pesoMenor50kg"
                        className="perfil-peso__radio"
                        checked={form.pesoMenor50kg === opcao.valor}
                        onChange={() => alterar("pesoMenor50kg", opcao.valor)}
                      />
                      <span className="perfil-peso__face">{opcao.rotulo}</span>
                    </label>
                  ))}
                </div>
                <p
                  id="perfil-peso-ajuda"
                  className={erros.pesoMenor50kg ? "campo__erro" : "campo__dica"}
                >
                  {erros.pesoMenor50kg ??
                    "O mínimo para doar é 50 kg. Guardamos só esta resposta, não o peso exato."}
                </p>
              </fieldset>

              {/* Sexo (Sprint 3): opcional, usado só no intervalo entre doações */}
              <fieldset className="perfil-peso" aria-describedby="perfil-sexo-ajuda">
                <legend className="campo__rotulo">Sexo</legend>
                <div className="perfil-peso__opcoes">
                  {OPCOES_SEXO.map((opcao) => (
                    <label key={String(opcao.valor)} className="perfil-peso__opcao">
                      <input
                        type="radio"
                        name="sexo"
                        className="perfil-peso__radio"
                        checked={form.sexo === opcao.valor}
                        onChange={() => alterar("sexo", opcao.valor)}
                      />
                      <span className="perfil-peso__face">{opcao.rotulo}</span>
                    </label>
                  ))}
                </div>
                <p id="perfil-sexo-ajuda" className={erros.sexo ? "campo__erro" : "campo__dica"}>
                  {erros.sexo ??
                    "Usamos só para calcular quando você pode doar de novo: 60 dias para homens e 90 para mulheres. Sem resposta, vale 90 dias."}
                </p>
              </fieldset>

              {/* 6. Tipo sanguíneo: só muda se ainda for "Não sei" */}
              {tipoEditavel ? (
                <SeletorTipoSanguineo
                  name="tipoSanguineo"
                  valor={form.tipoSanguineo}
                  onChange={(e) => alterar("tipoSanguineo", e.target.value)}
                  erro={erros.tipoSanguineo}
                />
              ) : (
                <div className="perfil-tipo">
                  <span className="campo__rotulo">Tipo sanguíneo</span>
                  <p className="perfil-tipo__valor">
                    <strong>{rotuloTipoSanguineo(doador.tipoSanguineo)}</strong>
                    <span>Já informado. Para trocar, fale com o hemocentro.</span>
                  </p>
                </div>
              )}

              {/* 3. Dados da conta (só leitura) */}
              <h2 className="perfil-form__secao">Dados da conta</h2>
              <dl className="perfil-conta">
                <div>
                  <dt>E-mail (login)</dt>
                  <dd>{doador.email}</dd>
                </div>
                <div>
                  <dt>CPF</dt>
                  <dd>{formatarCpf(doador.cpf)}</dd>
                </div>
                <div>
                  <dt>Data de nascimento</dt>
                  <dd>{dataParaTela(doador.dataNascimento)}</dd>
                </div>
              </dl>
              <p className="campo__dica">Estes dados não podem ser alterados por aqui.</p>

              {/* 7. Salvar */}
              <div className="perfil-form__rodape">
                <Botao type="submit" disabled={!mudou} carregando={salvando}>
                  Salvar alterações
                </Botao>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
