import { useState } from "react";
import Botao from "../../../components/Botao";
import Campo from "../../../components/Campo";
import Dialogo from "../../../components/Dialogo";
import Mensagem from "../../../components/Mensagem";
import { CARGO_FUNCIONARIO, ROTULO_CARGO } from "../../../constants/enums";
import { adicionarFuncionario } from "../../../services/hemocentroService";
import { formatarData } from "../../../utils/mascaras";

const VAZIO = { nome: "", dataNascimento: "", registro: "", cargo: CARGO_FUNCIONARIO.ENFERMEIRO };

/**
 * Janela "Adicionar funcionário" (artefato 7): nome, data de nascimento, registro e cargo.
 * As regras (COREN para enfermeiro, registro sem repetir, maior de idade) ficam na service.
 *
 * - onAdicionado(funcionario, funcionarios): salvou; a página atualiza a lista e fecha
 */
export default function AdicionarFuncionarioDialog({ aberto, usuario, onFechar, onAdicionado }) {
  const [form, setForm] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);

  const fechar = () => {
    setForm(VAZIO);
    setErros({});
    onFechar();
  };

  const alterar = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined, geral: undefined }));
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    try {
      const r = await adicionarFuncionario(form, usuario);
      if (r.ok) {
        setForm(VAZIO);
        setErros({});
        onAdicionado(r.funcionario, r.funcionarios);
      } else {
        setErros(r.erros);
      }
    } catch {
      setErros({ geral: "Não conseguimos salvar agora. Confira a conexão e tente de novo." });
    } finally {
      setEnviando(false);
    }
  };

  const enfermeiro = form.cargo === CARGO_FUNCIONARIO.ENFERMEIRO;

  return (
    <Dialogo aberto={aberto} titulo="Adicionar funcionário" onFechar={fechar} travado={enviando}>
      <form className="janela__form" onSubmit={enviar} noValidate>
        <div className="janela__conteudo">
          {erros.geral && <Mensagem tipo="erro" titulo={erros.geral} />}

          <Campo
            label="Nome completo"
            name="nome"
            autoComplete="off"
            value={form.nome}
            onChange={(e) => alterar("nome", e.target.value)}
            erro={erros.nome}
          />

          <div className="equipe__par">
            <Campo
              label="Data de nascimento"
              name="dataNascimento"
              inputMode="numeric"
              placeholder="DD/MM/AAAA"
              value={form.dataNascimento}
              onChange={(e) => alterar("dataNascimento", formatarData(e.target.value))}
              erro={erros.dataNascimento}
            />

            <Campo
              selecao
              label="Cargo"
              name="cargo"
              value={form.cargo}
              onChange={(e) => alterar("cargo", e.target.value)}
              erro={erros.cargo}
            >
              {Object.values(CARGO_FUNCIONARIO).map((cargo) => (
                <option key={cargo} value={cargo}>
                  {ROTULO_CARGO[cargo]}
                </option>
              ))}
            </Campo>
          </div>

          <Campo
            label={enfermeiro ? "Registro (COREN)" : "Registro ou matrícula"}
            name="registro"
            autoComplete="off"
            placeholder={enfermeiro ? "COREN-MG 123456" : "MAT-2026"}
            value={form.registro}
            onChange={(e) => alterar("registro", e.target.value)}
            erro={erros.registro}
            dica={enfermeiro ? "Só enfermeiros podem ser escolhidos ao abrir horários." : undefined}
          />
        </div>

        <footer className="janela__rodape">
          <Botao variante="secundario" onClick={fechar} disabled={enviando}>
            Cancelar
          </Botao>
          <Botao type="submit" carregando={enviando}>
            {enviando ? "Adicionando…" : "Adicionar"}
          </Botao>
        </footer>
      </form>
    </Dialogo>
  );
}
