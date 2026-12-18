import { useEffect, useState } from "react";
import Botao from "../../../components/Botao";
import MenuNavegacao from "../../../components/MenuNavegacao";
import Mensagem from "../../../components/Mensagem";
import { buscarHemocentroPorId } from "../../../services/hemocentroService";
import { useAuth } from "../../auth/authContext";
import AdicionarFuncionarioDialog from "../components/AdicionarFuncionarioDialog";
import DadosHemocentroForm from "../components/DadosHemocentroForm";
import ListaEquipe from "../components/ListaEquipe";
import RemoverFuncionarioDialog from "../components/RemoverFuncionarioDialog";
import "./EquipePage.css";

/**
 * Dados e equipe do hemocentro (João Pedro, artefato 7 da Sprint 3). Só hemocentro.
 * Rota: /hemocentro/equipe
 *
 * À esquerda, telefone, endereço e local de coleta (o doador vê nos detalhes da campanha);
 * à direita, a equipe. Sem enfermeiro na equipe, o hemocentro não consegue abrir horários.
 */
export default function EquipePage() {
  const { usuario } = useAuth();

  const [hemocentro, setHemocentro] = useState(null); // null = carregando
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [adicionando, setAdicionando] = useState(false);
  const [removendo, setRemovendo] = useState(null);
  const [avisoEquipe, setAvisoEquipe] = useState(null);

  useEffect(() => {
    let ativo = true;
    buscarHemocentroPorId(usuario._id)
      .then((encontrado) => {
        if (!ativo) return;
        if (!encontrado) return setFalhou(true);
        setHemocentro(encontrado);
      })
      .catch(() => ativo && setFalhou(true));
    return () => {
      ativo = false;
    };
  }, [usuario._id, tentativa]);

  const tentarDeNovo = () => {
    setHemocentro(null);
    setFalhou(false);
    setTentativa((n) => n + 1);
  };

  const trocarEquipe = (funcionarios) => setHemocentro((atual) => ({ ...atual, funcionarios }));

  const handleAdicionado = (funcionario, funcionarios) => {
    trocarEquipe(funcionarios);
    setAdicionando(false);
    setAvisoEquipe(`${funcionario.nome} entrou na equipe.`);
  };

  const handleRemovido = (funcionarios) => {
    setAvisoEquipe(`${removendo.nome} saiu da equipe.`);
    setRemovendo(null);
    trocarEquipe(funcionarios);
  };

  return (
    <div className="equipe">
      <title>Dados e equipe · VemDoar</title>
      <MenuNavegacao />

      <main className="equipe__conteudo">
        <header>
          <h1 className="equipe__titulo">Dados e equipe</h1>
          <p className="equipe__subtitulo">
            Mantenha o contato do hemocentro em dia e cadastre os enfermeiros que atendem os doadores.
          </p>
        </header>

        {falhou && (
          <Mensagem tipo="erro" titulo="Não conseguimos abrir os dados do hemocentro.">
            Confira a conexão e tente de novo.
            <Botao variante="link" onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
          </Mensagem>
        )}

        {!falhou && !hemocentro && (
          <p className="equipe__carregando" role="status">
            Carregando…
          </p>
        )}

        {hemocentro && (
          <div className="equipe__grade">
            <DadosHemocentroForm hemocentro={hemocentro} usuario={usuario} onSalvo={setHemocentro} />
            <ListaEquipe
              funcionarios={hemocentro.funcionarios ?? []}
              aviso={avisoEquipe}
              onAdicionar={() => {
                setAvisoEquipe(null);
                setAdicionando(true);
              }}
              onRemover={(funcionario) => {
                setAvisoEquipe(null);
                setRemovendo(funcionario);
              }}
            />
          </div>
        )}
      </main>

      <AdicionarFuncionarioDialog
        aberto={adicionando}
        usuario={usuario}
        onFechar={() => setAdicionando(false)}
        onAdicionado={handleAdicionado}
      />

      <RemoverFuncionarioDialog
        funcionario={removendo}
        usuario={usuario}
        onFechar={() => setRemovendo(null)}
        onRemovido={handleRemovido}
      />
    </div>
  );
}
