import { beforeEach, describe, expect, it } from "vitest";
import { autenticar, limparTentativas } from "./authService";
import {
  adicionarFuncionario,
  atualizarDadosHemocentro,
  buscarHemocentroPorEmail,
  buscarHemocentroPorId,
  cadastrarHemocentro,
  contarHorariosFuturos,
  removerFuncionario,
  listarHemocentrosPublicos,
} from "./hemocentroService";
import db from "./db";
import { buscarConta, cadastrarConta, entrar, resetar } from "./db/memoriaDb";
import { CARGO_FUNCIONARIO, COLECAO, PERFIL, STATUS_AGENDAMENTO } from "../constants/enums";
import { diaDeHoje, diaParaIso, somarDias } from "../utils/horarios";
import { cnpjValido, validarCadastroHemocentro } from "../utils/validacoes";

const HEMOCENTRO = {
  nome: "  Hemocentro   Regional de BH ",
  cnpj: "12.ABC.345/01DE-35",
  email: "Contato@HemoBH.org ",
  endereco: "Rua Francisco Sales, 1111 - Centro",
  senha: "senhaforte",
  confirmarSenha: "senhaforte",
};

beforeEach(() => {
  resetar();
  limparTentativas();
});

describe("cnpjValido", () => {
  it("aceita CNPJ numérico e alfanumérico, com ou sem máscara", () => {
    expect(cnpjValido("11.222.333/0001-81")).toBe(true);
    expect(cnpjValido("11222333000181")).toBe(true);
    expect(cnpjValido("12.ABC.345/01DE-35")).toBe(true);
    expect(cnpjValido("12abc34501de35")).toBe(true);
  });

  it("recusa dígito verificador errado, tamanho errado e caracteres repetidos", () => {
    expect(cnpjValido("11.222.333/0001-82")).toBe(false);
    expect(cnpjValido("1122233300018")).toBe(false);
    expect(cnpjValido("00000000000000")).toBe(false);
    expect(cnpjValido("12ABC34501DE3X")).toBe(false);
  });
});

describe("validarCadastroHemocentro", () => {
  it("não acusa erro em formulário válido", () => {
    expect(validarCadastroHemocentro(HEMOCENTRO)).toEqual({});
  });

  it("acusa todos os campos vazios", () => {
    const erros = validarCadastroHemocentro({});
    expect(Object.keys(erros).sort()).toEqual(
      ["cnpj", "confirmarSenha", "email", "endereco", "nome", "senha"].sort()
    );
  });

  it("acusa senhas diferentes", () => {
    const erros = validarCadastroHemocentro({ ...HEMOCENTRO, confirmarSenha: "outrasenha" });
    expect(erros).toEqual({ confirmarSenha: expect.any(String) });
  });
});

describe("cadastrarHemocentro", () => {
  it("salva o documento no formato da coleção hemocentros", async () => {
    const resultado = await cadastrarHemocentro(HEMOCENTRO);
    expect(resultado.ok).toBe(true);

    const salvo = await buscarHemocentroPorEmail("contato@hemobh.org");
    expect(salvo).toMatchObject({
      nome: "Hemocentro Regional de BH",
      cnpj: "12ABC34501DE35",
      email: "contato@hemobh.org",
      endereco: "Rua Francisco Sales, 1111 - Centro",
      telefone: null,
      localColeta: null,
      funcionarios: [],
    });
    expect(salvo._id).toMatch(/^[0-9a-f]{24}$/);
    expect(salvo).not.toHaveProperty("senha");
    expect(salvo).not.toHaveProperty("confirmarSenha");
    expect(salvo).not.toHaveProperty("senhaHash");
    expect(await buscarConta("contato@hemobh.org")).not.toHaveProperty("senhaHash");
    expect((await entrar("contato@hemobh.org", "senhaforte")).ok).toBe(true);
    expect((await entrar("contato@hemobh.org", "errada")).ok).toBe(false);
  });

  it("nunca devolve o hash da senha para a tela", async () => {
    const { hemocentro } = await cadastrarHemocentro(HEMOCENTRO);
    expect(hemocentro).not.toHaveProperty("senhaHash");
    expect(await buscarHemocentroPorId(hemocentro._id)).not.toHaveProperty("senhaHash");
  });

  it("bloqueia e-mail e CNPJ já cadastrados", async () => {
    await cadastrarHemocentro(HEMOCENTRO);
    const repetido = await cadastrarHemocentro(HEMOCENTRO);
    expect(repetido.ok).toBe(false);
    expect(repetido.erros).toEqual({ email: expect.stringMatching(/já está cadastrado/) });
    const cnpjRepetido = await cadastrarHemocentro({ ...HEMOCENTRO, email: "outro@hemobh.org" });
    expect(cnpjRepetido.erros).toEqual({ cnpj: expect.stringMatching(/este CNPJ/) });
  });

  it("informa CNPJ quando o e-mail é novo e o CNPJ já está em uso", async () => {
    const resultado = await cadastrarConta(
      {
        email: "novo@hemobh.org",
        senha: "senhaforte",
        papel: "hemocentro",
        perfilId: "bbbbbbbbbbbbbbbbbbbbbbbb",
        cnpj: "11222333000181",
      },
      "hemocentros",
      { nome: "Novo hemocentro" }
    );
    expect(resultado).toEqual({ ok: false, campo: "cnpj" });
  });

  it("bloqueia o CNPJ do hemocentro de exemplo (seed)", async () => {
    const resultado = await cadastrarHemocentro({ ...HEMOCENTRO, cnpj: "11.222.333/0001-81" });
    expect(resultado.erros).toEqual({ cnpj: expect.stringMatching(/Já existe/) });
  });

  it("não salva nada se o formulário for inválido", async () => {
    const resultado = await cadastrarHemocentro({ ...HEMOCENTRO, cnpj: "11.222.333/0001-82" });
    expect(resultado.ok).toBe(false);
    expect(resultado.erros.cnpj).toBeDefined();
    expect(await buscarHemocentroPorEmail("contato@hemobh.org")).toBeNull();
  });
});

describe("listarHemocentrosPublicos", () => {
  it("devolve somente os dados necessários para a busca do doador", async () => {
    const hemocentros = await listarHemocentrosPublicos();

    expect(hemocentros).toHaveLength(2);
    expect(hemocentros[0]).toMatchObject({
      _id: expect.any(String),
      nome: expect.any(String),
      endereco: expect.any(String),
      telefone: expect.any(String),
    });
    expect(hemocentros[0]).not.toHaveProperty("cnpj");
    expect(hemocentros[0]).not.toHaveProperty("email");
    expect(hemocentros[0]).not.toHaveProperty("senhaHash");
    expect(hemocentros[0]).not.toHaveProperty("funcionarios");
  });
});

describe("login do hemocentro", () => {
  it("entra com o hemocentro de exemplo", async () => {
    const resultado = await autenticar({
      email: "contato@hemocentrobh.org",
      senha: "hemocentro123",
      perfil: PERFIL.HEMOCENTRO,
    });
    expect(resultado).toEqual({
      ok: true,
      usuario: {
        _id: "65f1a2b3c4e5f6a7b8c9d002",
        nome: "Hemocentro Central de Belo Horizonte",
        email: "contato@hemocentrobh.org",
        perfil: PERFIL.HEMOCENTRO,
      },
    });
  });

  it("entra com um hemocentro recém-cadastrado", async () => {
    await cadastrarHemocentro(HEMOCENTRO);
    const resultado = await autenticar({
      email: "contato@hemobh.org",
      senha: "senhaforte",
      perfil: PERFIL.HEMOCENTRO,
    });
    expect(resultado.ok).toBe(true);
  });

  it("doador não entra pelo login de hemocentro", async () => {
    const resultado = await autenticar({
      email: "carlos.silva@email.com",
      senha: "doador123",
      perfil: PERFIL.HEMOCENTRO,
    });
    expect(resultado).toEqual({ ok: false, motivo: "credenciais" });
  });
});

// ---------------------------------------------------------------------------
// Dados e equipe (Sprint 3, artefato 7)
// ---------------------------------------------------------------------------
const ID_CENTRAL = "65f1a2b3c4e5f6a7b8c9d002";
const ID_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d008";
const CENTRAL = { _id: ID_CENTRAL, perfil: PERFIL.HEMOCENTRO };
const CONTAGEM = { _id: ID_CONTAGEM, perfil: PERFIL.HEMOCENTRO };
const DOADOR = { _id: "65f1a2b3c4e5f6a7b8c9d001", perfil: PERFIL.DOADOR };
const COREN_CENTRAL = "COREN-MG 123456";
const HOJE_FIXO = new Date(2026, 10, 15, 10, 0); // 15/11/2026, 10:00

const DADOS = {
  telefone: "31 32123456",
  endereco: "  Alameda Ezequiel Dias,   321 - Santa Efigênia ",
  localColeta: "Bloco C - Sala 2",
};

const NOVA_ENFERMEIRA = {
  nome: "  Paula   Andrade ",
  dataNascimento: "11/02/1994",
  registro: "coren-mg 778899",
  cargo: CARGO_FUNCIONARIO.ENFERMEIRO,
};

const abrirHorario = (dia, horaInicio, registro = COREN_CENTRAL, hemocentroId = ID_CENTRAL) =>
  db.insertOne(COLECAO.HORARIOS_DISPONIVEIS, {
    hemocentroId,
    enfermeiroRegistro: registro,
    data: diaParaIso(dia),
    horaInicio,
    horaTermino: "23:59",
  });

const reservar = (horario, status = STATUS_AGENDAMENTO.PENDENTE) =>
  db.insertOne(COLECAO.AGENDAMENTOS, {
    doadorId: DOADOR._id,
    campanhaId: "65f1a2b3c4e5f6a7b8c9d003",
    horarioDisponivelId: horario._id,
    data: horario.data,
    horario: horario.horaInicio,
    status,
  });

describe("atualizarDadosHemocentro", () => {
  it("salva telefone com máscara e textos sem espaços extras", async () => {
    const resultado = await atualizarDadosHemocentro(DADOS, CENTRAL);

    expect(resultado.ok).toBe(true);
    expect(resultado.hemocentro).toMatchObject({
      telefone: "(31) 3212-3456",
      endereco: "Alameda Ezequiel Dias, 321 - Santa Efigênia",
      localColeta: "Bloco C - Sala 2",
    });
    expect(resultado.hemocentro).not.toHaveProperty("senhaHash");
  });

  it("grava só os campos que mudaram", async () => {
    const atual = await buscarHemocentroPorId(ID_CENTRAL);
    const resultado = await atualizarDadosHemocentro(
      { telefone: atual.telefone, endereco: atual.endereco, localColeta: "Bloco C - Sala 2" },
      CENTRAL
    );
    expect(resultado.alterados).toEqual(["localColeta"]);
  });

  it("sem mudança, não grava nada", async () => {
    const atual = await buscarHemocentroPorId(ID_CENTRAL);
    const resultado = await atualizarDadosHemocentro(atual, CENTRAL);
    expect(resultado).toMatchObject({ ok: true, alterados: [] });
  });

  it("não mexe em CNPJ, e-mail nem nome, mesmo se vierem no formulário", async () => {
    const antes = await buscarHemocentroPorId(ID_CENTRAL);
    await atualizarDadosHemocentro({ ...DADOS, cnpj: "00000000000000", email: "x@x.com", nome: "Outro" }, CENTRAL);
    const depois = await buscarHemocentroPorId(ID_CENTRAL);
    expect(depois).toMatchObject({ cnpj: antes.cnpj, email: antes.email, nome: antes.nome });
  });

  it("devolve os erros e não salva dados inválidos", async () => {
    const resultado = await atualizarDadosHemocentro({ ...DADOS, telefone: "1234" }, CENTRAL);
    expect(resultado).toEqual({ ok: false, erros: { telefone: expect.any(String) } });
    expect((await buscarHemocentroPorId(ID_CENTRAL)).telefone).toBe("(31) 3212-3456");
  });

  it("doador ou visitante não altera hemocentro", async () => {
    expect((await atualizarDadosHemocentro(DADOS, DOADOR)).ok).toBe(false);
    expect((await atualizarDadosHemocentro(DADOS, null)).ok).toBe(false);
  });

  it("cada hemocentro só altera o próprio cadastro", async () => {
    await atualizarDadosHemocentro(DADOS, CONTAGEM);
    expect((await buscarHemocentroPorId(ID_CENTRAL)).localColeta).toBe("Bloco B - Sala de Coleta Principal");
    expect((await buscarHemocentroPorId(ID_CONTAGEM)).localColeta).toBe("Bloco C - Sala 2");
  });
});

describe("adicionarFuncionario", () => {
  it("adiciona no formato da coleção, com registro normalizado e data em ISO", async () => {
    const resultado = await adicionarFuncionario(NOVA_ENFERMEIRA, CENTRAL, HOJE_FIXO);

    expect(resultado.ok).toBe(true);
    expect(resultado.funcionario).toEqual({
      nome: "Paula Andrade",
      dataNascimento: "1994-02-11T00:00:00.000Z",
      registro: "COREN-MG 778899",
      cargo: CARGO_FUNCIONARIO.ENFERMEIRO,
    });
    expect(resultado.funcionarios).toHaveLength(2);
  });

  it("recusa registro que já existe no mesmo hemocentro", async () => {
    const resultado = await adicionarFuncionario({ ...NOVA_ENFERMEIRA, registro: COREN_CENTRAL }, CENTRAL, HOJE_FIXO);
    expect(resultado.erros.registro).toMatch(/Já existe/);
  });

  it("o mesmo registro pode existir em outro hemocentro", async () => {
    const resultado = await adicionarFuncionario({ ...NOVA_ENFERMEIRA, registro: COREN_CENTRAL }, CONTAGEM, HOJE_FIXO);
    expect(resultado.ok).toBe(true);
  });

  it("doador não adiciona funcionário", async () => {
    expect((await adicionarFuncionario(NOVA_ENFERMEIRA, DOADOR, HOJE_FIXO)).ok).toBe(false);
  });

  it("hemocentro recém-cadastrado adiciona enfermeiro e já pode abrir horários", async () => {
    const { hemocentro } = await cadastrarHemocentro(HEMOCENTRO);
    const usuario = { _id: hemocentro._id, perfil: PERFIL.HEMOCENTRO };

    const resultado = await adicionarFuncionario(NOVA_ENFERMEIRA, usuario, HOJE_FIXO);
    expect(resultado.ok).toBe(true);

    const { listarEnfermeiros } = await import("./horarioService");
    expect(await listarEnfermeiros(hemocentro._id)).toEqual([
      { nome: "Paula Andrade", registro: "COREN-MG 778899" },
    ]);
  });
});

describe("removerFuncionario", () => {
  const AMANHA = somarDias(diaDeHoje(HOJE_FIXO), 1);
  const ONTEM = somarDias(diaDeHoje(HOJE_FIXO), -1);
  const HOJE_DIA = diaDeHoje(HOJE_FIXO);

  it("remove enfermeiro sem horários futuros", async () => {
    await abrirHorario(ONTEM, "09:00");
    await abrirHorario(HOJE_DIA, "08:00"); // já passou às 10:00

    const resultado = await removerFuncionario(COREN_CENTRAL, CENTRAL, HOJE_FIXO);
    expect(resultado).toEqual({ ok: true, funcionarios: [] });
  });

  it("não remove enfermeiro com horários livres no futuro e diz quantos são", async () => {
    await abrirHorario(AMANHA, "09:00");
    await abrirHorario(AMANHA, "09:30");
    await abrirHorario(HOJE_DIA, "15:00");

    const resultado = await removerFuncionario(COREN_CENTRAL, CENTRAL, HOJE_FIXO);
    expect(resultado.ok).toBe(false);
    expect(resultado.erros.geral).toMatch(/3 horários livres/);
    expect((await buscarHemocentroPorId(ID_CENTRAL)).funcionarios).toHaveLength(1);
  });

  it("conta separado os horários reservados", async () => {
    const horario = await abrirHorario(AMANHA, "09:00");
    await abrirHorario(AMANHA, "09:30");
    await reservar(horario);

    expect(await contarHorariosFuturos(ID_CENTRAL, COREN_CENTRAL, HOJE_FIXO)).toEqual({ livres: 1, reservados: 1 });
    const resultado = await removerFuncionario(COREN_CENTRAL, CENTRAL, HOJE_FIXO);
    expect(resultado.erros.geral).toMatch(/1 horário livre e 1 horário reservado/);
  });

  it("agendamento cancelado não conta como reserva", async () => {
    const horario = await abrirHorario(AMANHA, "09:00");
    await reservar(horario, STATUS_AGENDAMENTO.CANCELADO);
    expect(await contarHorariosFuturos(ID_CENTRAL, COREN_CENTRAL, HOJE_FIXO)).toEqual({ livres: 1, reservados: 0 });
  });

  it("funcionário que não é enfermeiro sai mesmo com horários de outros", async () => {
    await adicionarFuncionario(
      { ...NOVA_ENFERMEIRA, cargo: CARGO_FUNCIONARIO.FUNCIONARIO, registro: "MAT-2026" },
      CENTRAL,
      HOJE_FIXO
    );
    await abrirHorario(AMANHA, "09:00");

    const resultado = await removerFuncionario("mat-2026", CENTRAL, HOJE_FIXO);
    expect(resultado.ok).toBe(true);
    expect(resultado.funcionarios.map(({ registro }) => registro)).toEqual([COREN_CENTRAL]);
  });

  it("horário de outro hemocentro com o mesmo COREN não bloqueia", async () => {
    await abrirHorario(AMANHA, "09:00", COREN_CENTRAL, ID_CONTAGEM);
    expect((await removerFuncionario(COREN_CENTRAL, CENTRAL, HOJE_FIXO)).ok).toBe(true);
  });

  it("avisa quando o funcionário não existe", async () => {
    const resultado = await removerFuncionario("COREN-MG 000000", CENTRAL, HOJE_FIXO);
    expect(resultado.erros.geral).toMatch(/não está mais na equipe/);
  });

  it("um hemocentro não remove funcionário de outro", async () => {
    const resultado = await removerFuncionario(COREN_CENTRAL, CONTAGEM, HOJE_FIXO);
    expect(resultado.ok).toBe(false);
    expect((await buscarHemocentroPorId(ID_CENTRAL)).funcionarios).toHaveLength(1);
  });

  it("doador não remove funcionário", async () => {
    expect((await removerFuncionario(COREN_CENTRAL, DOADOR, HOJE_FIXO)).ok).toBe(false);
  });
});
