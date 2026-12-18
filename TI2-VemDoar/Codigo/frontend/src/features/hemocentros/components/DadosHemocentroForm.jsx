import { useMemo, useState } from "react";
import Botao from "../../../components/Botao";
import Campo from "../../../components/Campo";
import Mensagem from "../../../components/Mensagem";
import { atualizarDadosHemocentro } from "../../../services/hemocentroService";
import { formatarCnpj, formatarTelefone } from "../../../utils/mascaras";
import { validarCampoDadosHemocentro, validarDadosHemocentro } from "../../../utils/validacoes";

const formularioDoHemocentro = (hemocentro) => ({
  telefone: hemocentro.telefone ?? "",
  endereco: hemocentro.endereco ?? "",
  localColeta: hemocentro.localColeta ?? "",
});

/**
 * Dados do hemocentro (artefato 7): telefone, endereço e local de coleta são editáveis;
 * CNPJ e e-mail aparecem só para leitura. "Salvar alterações" só habilita quando algo mudou.
 *
 * - hemocentro: o cadastro como está salvo
 * - onSalvo(hemocentro): salvou; a página guarda a versão nova
 */
export default function DadosHemocentroForm({ hemocentro, usuario, onSalvo }) {
  const [form, setForm] = useState(() => formularioDoHemocentro(hemocentro));
  const [erros, setErros] = useState({});
  const [resultado, setResultado] = useState(null); // { tipo, texto }
  const [salvando, setSalvando] = useState(false);

  const mudou = useMemo(() => {
    const salvo = formularioDoHemocentro(hemocentro);
    return Object.keys(salvo).some((campo) => salvo[campo] !== form[campo]);
  }, [hemocentro, form]);

  const alterar = (campo, valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
    setResultado(null);
  };

  // Mostra o erro do campo quando a pessoa sai dele (só se já tiver escrito algo)
  const conferir = (campo) => {
    if (!form[campo]) return;
    setErros((atual) => ({ ...atual, [campo]: validarCampoDadosHemocentro(campo, form) ?? undefined }));
  };

  const salvar = async (evento) => {
    evento.preventDefault();

    const errosLocais = validarDadosHemocentro(form);
    if (Object.keys(errosLocais).length > 0) return setErros(errosLocais);

    setSalvando(true);
    try {
      const r = await atualizarDadosHemocentro(form, usuario);
      if (r.ok) {
        onSalvo(r.hemocentro);
        setForm(formularioDoHemocentro(r.hemocentro));
        setErros({});
        setResultado({ tipo: "sucesso", texto: "Dados atualizados. O doador já vê as informações novas." });
      } else if (r.erros.geral) {
        setResultado({ tipo: "erro", texto: r.erros.geral });
      } else {
        setErros(r.erros);
      }
    } catch {
      setResultado({ tipo: "erro", texto: "Não conseguimos salvar agora. Confira a conexão e tente de novo." });
    } finally {
      setSalvando(false);
    }
  };

  return (
    <form className="equipe__cartao" onSubmit={salvar} noValidate aria-labelledby="equipe-dados-titulo">
      <h2 id="equipe-dados-titulo" className="equipe__titulo-cartao">
        Dados do hemocentro
      </h2>

      {resultado && <Mensagem tipo={resultado.tipo} titulo={resultado.texto} />}

      {/* 1. Telefone */}
      <Campo
        label="Telefone"
        name="telefone"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="(31) 3212-3456"
        value={form.telefone}
        onChange={(e) => alterar("telefone", formatarTelefone(e.target.value))}
        onBlur={() => conferir("telefone")}
        erro={erros.telefone}
        dica="Aparece para o doador nos detalhes da campanha."
      />

      {/* 2. Endereço */}
      <Campo
        label="Endereço"
        name="endereco"
        autoComplete="street-address"
        placeholder="Rua, número, bairro, cidade - UF"
        value={form.endereco}
        onChange={(e) => alterar("endereco", e.target.value)}
        onBlur={() => conferir("endereco")}
        erro={erros.endereco}
      />

      {/* 3. Local de coleta */}
      <Campo
        label="Local de coleta"
        name="localColeta"
        placeholder="Térreo - Sala de Coleta"
        value={form.localColeta}
        onChange={(e) => alterar("localColeta", e.target.value)}
        onBlur={() => conferir("localColeta")}
        erro={erros.localColeta}
        dica="Onde o doador deve ir quando chegar ao hemocentro."
      />

      {/* 4. Dados da conta (só leitura) */}
      <div className="equipe__conta">
        <h3 className="equipe__subtitulo-cartao">Dados da conta</h3>
        <dl className="equipe__conta-dados">
          <div>
            <dt>CNPJ</dt>
            <dd>{formatarCnpj(hemocentro.cnpj)}</dd>
          </div>
          <div>
            <dt>E-mail (login)</dt>
            <dd>{hemocentro.email}</dd>
          </div>
        </dl>
        <p className="campo__dica">Estes dados não podem ser alterados por aqui.</p>
      </div>

      {/* 5. Salvar */}
      <footer className="equipe__rodape">
        <Botao type="submit" disabled={!mudou} carregando={salvando}>
          {salvando ? "Salvando…" : "Salvar alterações"}
        </Botao>
      </footer>
    </form>
  );
}
