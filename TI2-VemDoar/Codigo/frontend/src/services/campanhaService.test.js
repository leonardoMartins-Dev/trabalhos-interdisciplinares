import { beforeEach, describe, expect, it, vi } from "vitest";
import { COLECAO, PERFIL, TIPO_INTERACAO } from "../constants/enums";
import {
  atualizarCampanha,
  buscarCampanha,
  buscarCampanhaVisivel,
  cadastrarCampanha,
  excluirCampanha,
  interesseRegistradoHoje,
  listarAgendamentosDaCampanha,
  listarCampanhas,
  listarCampanhasVisiveis,
  registrarInteracao,
} from "./campanhaService";
import db from "./db";
import { ErroBanco } from "./db/erros";
import { resetar } from "./db/memoriaDb";

const HEMOCENTRO_DE_EXEMPLO = "65f1a2b3c4e5f6a7b8c9d002";
const DOADOR = { _id: "65f1a2b3c4e5f6a7b8c9d001", perfil: PERFIL.DOADOR };
const HEMOCENTRO = { _id: HEMOCENTRO_DE_EXEMPLO, perfil: PERFIL.HEMOCENTRO };
const OUTRO_HEMOCENTRO = { _id: "65f1a2b3c4e5f6a7b8c9d0ff", perfil: PERFIL.HEMOCENTRO };

beforeEach(() => resetar());

describe("listarCampanhasVisiveis", () => {
  it("doador vê só campanhas ativas, da mais urgente para a menos urgente", async () => {
    const lista = await listarCampanhasVisiveis(DOADOR);

    expect(lista.length).toBeGreaterThan(0);
    expect(lista.every((campanha) => campanha.status === "ATIVA")).toBe(true);
    expect(lista.map((campanha) => campanha.prioridade)).toEqual(
      [...lista.map((campanha) => campanha.prioridade)].sort(
        (a, b) => ["CRITICA", "ALTA", "MEDIA"].indexOf(a) - ["CRITICA", "ALTA", "MEDIA"].indexOf(b)
      )
    );
  });

  it("hemocentro vê todas as suas campanhas, inclusive agendada e encerrada", async () => {
    const lista = await listarCampanhasVisiveis(HEMOCENTRO);
    const status = new Set(lista.map((campanha) => campanha.status));

    expect(status).toEqual(new Set(["ATIVA", "AGENDADA", "ENCERRADA"]));
    expect(lista.every((campanha) => campanha.hemocentroId === HEMOCENTRO._id)).toBe(true);
    // ativas primeiro, encerradas por último
    expect(lista[0].status).toBe("ATIVA");
    expect(lista.at(-1).status).toBe("ENCERRADA");
  });

  it("hemocentro não vê campanha de outro hemocentro", async () => {
    expect(await listarCampanhasVisiveis(OUTRO_HEMOCENTRO)).toEqual([]);
  });

  it("sem login ou com perfil desconhecido não devolve nada", async () => {
    expect(await listarCampanhasVisiveis(null)).toEqual([]);
    expect(await listarCampanhasVisiveis({ _id: "x", perfil: "visitante" })).toEqual([]);
  });

  it("anexa o hemocentro sem dados de login", async () => {
    const [primeira] = await listarCampanhasVisiveis(DOADOR);

    expect(primeira.hemocentro).toEqual({
      _id: HEMOCENTRO_DE_EXEMPLO,
      nome: "Hemocentro Central de Belo Horizonte",
      endereco: "Alameda Ezequiel Dias, 321 - Santa Efigênia, Belo Horizonte - MG",
      telefone: "(31) 3212-3456",
      localColeta: "Bloco B - Sala de Coleta Principal",
    });
    expect(JSON.stringify(primeira)).not.toMatch(/senhaHash|cnpj|email/);
  });

  it("campanha de hemocentro que não existe mais vem com hemocentro null", async () => {
    await db.insertOne(COLECAO.CAMPANHAS, {
      hemocentroId: "65f1a2b3c4e5f6a7b8c9d0aa",
      dataInicio: new Date(Date.now() - 36e5).toISOString(),
      dataTermino: new Date(Date.now() + 36e5).toISOString(),
      tiposSanguineosAceitos: ["O_NEGATIVO"],
    });

    const lista = await listarCampanhasVisiveis(DOADOR);
    expect(lista.some((campanha) => campanha.hemocentro === null)).toBe(true);
  });

  it("não altera o que está no banco", async () => {
    const antes = await listarCampanhas();
    await listarCampanhasVisiveis(DOADOR);
    expect(await listarCampanhas()).toEqual(antes);
  });
});

describe("buscarCampanhaVisivel", () => {
  const ID_ENCERRADA = "65f1a2b3c4e5f6a7b8c9d006";
  const ID_ATIVA = "65f1a2b3c4e5f6a7b8c9d003";

  it("devolve a campanha descrita, com o hemocentro", async () => {
    const campanha = await buscarCampanhaVisivel(ID_ATIVA, DOADOR);

    expect(campanha).toMatchObject({
      _id: ID_ATIVA,
      status: "ATIVA",
      prioridade: "CRITICA",
      tiposSanguineosAceitos: ["O_NEGATIVO"],
      hemocentro: { nome: "Hemocentro Central de Belo Horizonte" },
    });
    expect(campanha.prazo).toEqual({ rotulo: "Prazo", valor: "48 horas" });
  });

  it("doador abre até campanha encerrada (link compartilhado)", async () => {
    expect((await buscarCampanhaVisivel(ID_ENCERRADA, DOADOR)).status).toBe("ENCERRADA");
  });

  it("hemocentro abre as suas, mas não as de outro hemocentro", async () => {
    expect(await buscarCampanhaVisivel(ID_ATIVA, HEMOCENTRO)).not.toBeNull();
    expect(await buscarCampanhaVisivel(ID_ATIVA, OUTRO_HEMOCENTRO)).toBeNull();
  });

  it("id que não existe ou sem login dá null", async () => {
    expect(await buscarCampanhaVisivel("naoexiste", DOADOR)).toBeNull();
    expect(await buscarCampanhaVisivel(ID_ATIVA, null)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Cadastrar (Gabriel Mota), editar e excluir (Gabriel Aguiar)
// ---------------------------------------------------------------------------

const emHoras = (horas) => new Date(Date.now() + horas * 36e5).toISOString();

const FORM_VALIDO = {
  nomeCampanha: "  Estoque   de A−  baixo ",
  descricao: "  Precisamos de doadores A− para as cirurgias desta semana.  ",
  dataInicio: emHoras(-1),
  dataTermino: emHoras(30),
  // fora de ordem de propósito: a service guarda na ordem padrão
  tiposSanguineosAceitos: ["O_NEGATIVO", "A_NEGATIVO"],
};

describe("listarCampanhas", () => {
  it("devolve as campanhas como estão no banco, sem status calculado", async () => {
    const todas = await listarCampanhas();
    expect(todas.length).toBeGreaterThan(0);
    expect(todas.every((campanha) => campanha.status === undefined)).toBe(true);
  });

  it("filtra por igualdade", async () => {
    const doHemocentro = await listarCampanhas({ hemocentroId: HEMOCENTRO_DE_EXEMPLO });
    expect(doHemocentro.length).toBeGreaterThan(0);
    expect(doHemocentro.every((campanha) => campanha.hemocentroId === HEMOCENTRO_DE_EXEMPLO)).toBe(true);
  });
});

describe("cadastrarCampanha", () => {
  it("salva no formato da documentação, com o hemocentro de quem criou", async () => {
    const resultado = await cadastrarCampanha(FORM_VALIDO, HEMOCENTRO_DE_EXEMPLO);
    expect(resultado.ok).toBe(true);

    const salva = await buscarCampanha(resultado.campanha._id);
    expect(salva).toEqual({
      _id: resultado.campanha._id,
      hemocentroId: HEMOCENTRO_DE_EXEMPLO,
      nomeCampanha: "Estoque de A− baixo",
      descricao: "Precisamos de doadores A− para as cirurgias desta semana.",
      dataInicio: FORM_VALIDO.dataInicio,
      dataTermino: FORM_VALIDO.dataTermino,
      tiposSanguineosAceitos: ["A_NEGATIVO", "O_NEGATIVO"],
    });
  });

  it("devolve a campanha já descrita (status, prioridade, hemocentro)", async () => {
    const { campanha } = await cadastrarCampanha(FORM_VALIDO, HEMOCENTRO_DE_EXEMPLO);
    expect(campanha).toMatchObject({
      status: "ATIVA",
      prioridade: "CRITICA",
      hemocentro: { nome: "Hemocentro Central de Belo Horizonte" },
    });
  });

  it("aparece na hora para o doador e para o hemocentro dono", async () => {
    const { campanha } = await cadastrarCampanha(FORM_VALIDO, HEMOCENTRO_DE_EXEMPLO);
    expect((await listarCampanhasVisiveis(DOADOR)).map((c) => c._id)).toContain(campanha._id);
    expect((await listarCampanhasVisiveis(HEMOCENTRO)).map((c) => c._id)).toContain(campanha._id);
  });

  it("aceita o formato do campo datetime-local (\"2026-10-26T15:00\")", async () => {
    const amanha = new Date(Date.now() + 24 * 36e5);
    const local = (data) =>
      `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}T10:00`;
    const resultado = await cadastrarCampanha(
      { ...FORM_VALIDO, dataInicio: local(new Date()), dataTermino: local(amanha) },
      HEMOCENTRO_DE_EXEMPLO
    );
    expect(resultado.ok).toBe(true);
    expect(resultado.campanha.dataTermino).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\.000Z$/);
  });

  it("recusa formulário inválido sem salvar nada", async () => {
    const antes = await listarCampanhas();
    const resultado = await cadastrarCampanha(
      { ...FORM_VALIDO, nomeCampanha: "", tiposSanguineosAceitos: [] },
      HEMOCENTRO_DE_EXEMPLO
    );
    expect(resultado.ok).toBe(false);
    expect(Object.keys(resultado.erros).sort()).toEqual(["nomeCampanha", "tiposSanguineosAceitos"]);
    expect(await listarCampanhas()).toEqual(antes);
  });

  it("recusa término no passado (na criação)", async () => {
    const resultado = await cadastrarCampanha(
      { ...FORM_VALIDO, dataInicio: emHoras(-10), dataTermino: emHoras(-2) },
      HEMOCENTRO_DE_EXEMPLO
    );
    expect(resultado.erros).toEqual({ dataTermino: expect.any(String) });
  });

  it("recusa hemocentro que não existe", async () => {
    const resultado = await cadastrarCampanha(FORM_VALIDO, "naoexiste");
    expect(resultado).toEqual({ ok: false, erros: { geral: expect.any(String) } });
  });
});

describe("atualizarCampanha", () => {
  const ID_ATIVA = "65f1a2b3c4e5f6a7b8c9d003";

  it("o dono edita; _id e hemocentroId não mudam", async () => {
    const resultado = await atualizarCampanha(
      ID_ATIVA,
      { ...FORM_VALIDO, hemocentroId: OUTRO_HEMOCENTRO._id, _id: "outro" },
      HEMOCENTRO
    );
    expect(resultado.ok).toBe(true);

    const salva = await buscarCampanha(ID_ATIVA);
    expect(salva._id).toBe(ID_ATIVA);
    expect(salva.hemocentroId).toBe(HEMOCENTRO_DE_EXEMPLO);
    expect(salva.nomeCampanha).toBe("Estoque de A− baixo");
    expect(salva.tiposSanguineosAceitos).toEqual(["A_NEGATIVO", "O_NEGATIVO"]);
  });

  it("permite editar uma campanha encerrada (ex.: corrigir a descrição)", async () => {
    const encerrada = await buscarCampanha("65f1a2b3c4e5f6a7b8c9d006");
    const resultado = await atualizarCampanha(
      encerrada._id,
      { ...encerrada, descricao: "Descrição corrigida depois que a campanha terminou." },
      HEMOCENTRO
    );
    expect(resultado.ok).toBe(true);
    expect(resultado.campanha.status).toBe("ENCERRADA");
  });

  it("outro hemocentro e doador não editam", async () => {
    const antes = await buscarCampanha(ID_ATIVA);
    expect((await atualizarCampanha(ID_ATIVA, FORM_VALIDO, OUTRO_HEMOCENTRO)).ok).toBe(false);
    expect((await atualizarCampanha(ID_ATIVA, FORM_VALIDO, DOADOR)).ok).toBe(false);
    expect((await atualizarCampanha(ID_ATIVA, FORM_VALIDO, null)).ok).toBe(false);
    expect(await buscarCampanha(ID_ATIVA)).toEqual(antes);
  });

  it("valida como no cadastro", async () => {
    const resultado = await atualizarCampanha(
      ID_ATIVA,
      { ...FORM_VALIDO, dataTermino: FORM_VALIDO.dataInicio },
      HEMOCENTRO
    );
    expect(resultado.erros).toEqual({ dataTermino: expect.any(String) });
  });

  it("campanha que não existe dá erro geral", async () => {
    expect(await atualizarCampanha("naoexiste", FORM_VALIDO, HEMOCENTRO)).toEqual({
      ok: false,
      erros: { geral: expect.any(String) },
    });
  });
});

describe("excluirCampanha", () => {
  const ID_ATIVA = "65f1a2b3c4e5f6a7b8c9d003";

  it("o dono exclui e a campanha some para todo mundo", async () => {
    expect(await excluirCampanha(ID_ATIVA, HEMOCENTRO)).toEqual({ ok: true });
    expect(await buscarCampanha(ID_ATIVA)).toBeNull();
    expect(await buscarCampanhaVisivel(ID_ATIVA, DOADOR)).toBeNull();
    expect((await listarCampanhasVisiveis(DOADOR)).map((c) => c._id)).not.toContain(ID_ATIVA);
  });

  it("outro hemocentro e doador não excluem", async () => {
    expect((await excluirCampanha(ID_ATIVA, OUTRO_HEMOCENTRO)).ok).toBe(false);
    expect((await excluirCampanha(ID_ATIVA, DOADOR)).ok).toBe(false);
    expect(await buscarCampanha(ID_ATIVA)).not.toBeNull();
  });

  it("excluir duas vezes dá erro na segunda", async () => {
    await excluirCampanha(ID_ATIVA, HEMOCENTRO);
    expect((await excluirCampanha(ID_ATIVA, HEMOCENTRO)).ok).toBe(false);
  });
});

describe("listarAgendamentosDaCampanha", () => {
  it("devolve só os agendamentos da campanha (a coleção começa vazia)", async () => {
    expect(await listarAgendamentosDaCampanha("65f1a2b3c4e5f6a7b8c9d003")).toEqual([]);

    await db.insertOne(COLECAO.AGENDAMENTOS, { campanhaId: "65f1a2b3c4e5f6a7b8c9d003" });
    await db.insertOne(COLECAO.AGENDAMENTOS, { campanhaId: "outra" });
    expect(await listarAgendamentosDaCampanha("65f1a2b3c4e5f6a7b8c9d003")).toHaveLength(1);
  });

  it("junta nome e tipo sanguíneo, omite cancelados e ordena data e horário", async () => {
    await db.insertOne(COLECAO.AGENDAMENTOS, { campanhaId: "65f1a2b3c4e5f6a7b8c9d003", doadorId: DOADOR._id, data: "2026-10-29T00:00:00.000Z", horario: "10:00", status: "PENDENTE" });
    await db.insertOne(COLECAO.AGENDAMENTOS, { campanhaId: "65f1a2b3c4e5f6a7b8c9d003", doadorId: DOADOR._id, data: "2026-10-28T00:00:00.000Z", horario: "09:00", status: "CONFIRMADO" });
    await db.insertOne(COLECAO.AGENDAMENTOS, { campanhaId: "65f1a2b3c4e5f6a7b8c9d003", doadorId: DOADOR._id, data: "2026-10-27T00:00:00.000Z", horario: "08:00", status: "CANCELADO" });
    const lista = await listarAgendamentosDaCampanha("65f1a2b3c4e5f6a7b8c9d003");
    expect(lista).toHaveLength(2);
    expect(lista[0]).toMatchObject({ nomeDoador: "Carlos Eduardo Silva", tipoSanguineo: "O_POSITIVO", data: "2026-10-28T00:00:00.000Z", horario: "09:00" });
    expect(lista[0]).not.toHaveProperty("cpf");
  });
});

describe("registrarInteracao (Sprint 3, painel do hemocentro)", () => {
  const CAMPANHA = "65f1a2b3c4e5f6a7b8c9d003";
  const OUTRO_DOADOR = { _id: "65f1a2b3c4e5f6a7b8c9d010", perfil: PERFIL.DOADOR };
  // Meio-dia local: a soma de 24 h cai sempre no dia seguinte, em qualquer fuso
  const HOJE = new Date(2026, 10, 8, 12, 0);
  const AMANHA = new Date(2026, 10, 9, 12, 0);
  const interacoes = () => db.find(COLECAO.INTERACOES_CAMPANHA);

  it("grava a visualização do doador com o dia de hoje à meia-noite UTC", async () => {
    const resultado = await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, DOADOR, HOJE);

    expect(resultado).toMatchObject({ ok: true, registrada: true });
    expect(await interacoes()).toEqual([
      {
        _id: expect.any(String),
        campanhaId: CAMPANHA,
        doadorId: DOADOR._id,
        tipo: "VISUALIZACAO",
        dia: "2026-11-08T00:00:00.000Z",
      },
    ]);
  });

  it("abrir a campanha várias vezes no mesmo dia conta uma só", async () => {
    await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, DOADOR, HOJE);
    const repetida = await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, DOADOR, HOJE);

    expect(repetida).toEqual({ ok: true, registrada: false });
    expect(await interacoes()).toHaveLength(1);
  });

  it("no dia seguinte conta de novo", async () => {
    await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, DOADOR, HOJE);
    const novoDia = await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, DOADOR, AMANHA);

    expect(novoDia.registrada).toBe(true);
    expect((await interacoes()).map(({ dia }) => dia)).toEqual([
      "2026-11-08T00:00:00.000Z",
      "2026-11-09T00:00:00.000Z",
    ]);
  });

  it("visualização e interesse no mesmo dia são duas interações", async () => {
    await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, DOADOR, HOJE);
    const interesse = await registrarInteracao(CAMPANHA, TIPO_INTERACAO.INTERESSE, DOADOR, HOJE);

    expect(interesse.registrada).toBe(true);
    expect(await interacoes()).toHaveLength(2);
  });

  it("consulta se o interesse já foi registrado hoje, sem gravar uma nova interação", async () => {
    expect(await interesseRegistradoHoje(CAMPANHA, DOADOR, HOJE)).toBe(false);
    await registrarInteracao(CAMPANHA, TIPO_INTERACAO.INTERESSE, DOADOR, HOJE);

    expect(await interesseRegistradoHoje(CAMPANHA, DOADOR, HOJE)).toBe(true);
    expect(await interesseRegistradoHoje(CAMPANHA, DOADOR, AMANHA)).toBe(false);
    expect(await interesseRegistradoHoje(CAMPANHA, HEMOCENTRO, HOJE)).toBe(false);
    expect(await interacoes()).toHaveLength(1);
  });

  it("cada doador conta a sua", async () => {
    await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, DOADOR, HOJE);
    await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, OUTRO_DOADOR, HOJE);

    expect(await interacoes()).toHaveLength(2);
  });

  it("duas chamadas ao mesmo tempo (duplo clique, efeito duplicado) gravam uma só", async () => {
    const resultados = await Promise.all([
      registrarInteracao(CAMPANHA, TIPO_INTERACAO.INTERESSE, DOADOR, HOJE),
      registrarInteracao(CAMPANHA, TIPO_INTERACAO.INTERESSE, DOADOR, HOJE),
    ]);

    expect(resultados.filter(({ registrada }) => registrada)).toHaveLength(1);
    expect(await interacoes()).toHaveLength(1);
  });

  it("hemocentro, visitante e perfil desconhecido não geram interação", async () => {
    for (const usuario of [HEMOCENTRO, null, { _id: "x", perfil: "visitante" }]) {
      const resultado = await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, usuario, HOJE);
      expect(resultado).toMatchObject({ ok: false, motivo: "permissao" });
    }
    expect(await interacoes()).toEqual([]);
  });

  it("recusa tipo de interação que não existe", async () => {
    const resultado = await registrarInteracao(CAMPANHA, "CURTIDA", DOADOR, HOJE);

    expect(resultado).toMatchObject({ ok: false, motivo: "tipo" });
    expect(await interacoes()).toEqual([]);
  });

  it("recusa campanha que não existe", async () => {
    const resultado = await registrarInteracao("65f1a2b3c4e5f6a7b8c9d0ee", TIPO_INTERACAO.VISUALIZACAO, DOADOR, HOJE);

    expect(resultado).toMatchObject({ ok: false, motivo: "inexistente" });
    expect(await interacoes()).toEqual([]);
  });

  it("índice único do banco (409) conta como já registrada, não como erro", async () => {
    const espiao = vi
      .spyOn(db, "insertOne")
      .mockRejectedValueOnce(new ErroBanco("valor repetido", 409, "interacao_por_dia_unica"));

    const resultado = await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, DOADOR, HOJE);

    expect(resultado).toEqual({ ok: true, registrada: false });
    espiao.mockRestore();
  });

  it("outra falha do banco é repassada (a tela decide ignorar)", async () => {
    const espiao = vi.spyOn(db, "insertOne").mockRejectedValueOnce(new ErroBanco("fora do ar", 0));

    await expect(
      registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, DOADOR, HOJE)
    ).rejects.toThrow("fora do ar");
    espiao.mockRestore();

    // a chamada que falhou não deixa a interação "presa": a seguinte grava normalmente
    const depois = await registrarInteracao(CAMPANHA, TIPO_INTERACAO.VISUALIZACAO, DOADOR, HOJE);
    expect(depois.registrada).toBe(true);
  });
});
