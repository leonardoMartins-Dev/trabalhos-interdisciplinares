import { describe, expect, it } from "vitest";
import {
  avisoIdade,
  calcularIdade,
  cpfValido,
  lerDataBR,
  nomeCompletoValido,
  validarCadastroDoador,
  validarCampanha,
  telefoneValido,
  validarLogin,
  validarPerfil,
  normalizarRegistro,
  validarDadosHemocentro,
  validarFuncionario,
} from "./validacoes";

const HOJE = new Date(2026, 9, 19); // 19/10/2026

const FORM_VALIDO = {
  nome: "Maria da Silva",
  cpf: "123.456.789-09",
  email: "maria@email.com",
  dataNascimento: "21/03/1998",
  tipoSanguineo: "O_NEGATIVO",
  senha: "senhaforte",
  confirmarSenha: "senhaforte",
};

describe("cpfValido", () => {
  it("aceita CPF válido com ou sem máscara", () => {
    expect(cpfValido("529.982.247-25")).toBe(true);
    expect(cpfValido("12345678909")).toBe(true);
  });

  it("recusa dígito verificador errado, tamanho errado e números repetidos", () => {
    expect(cpfValido("529.982.247-26")).toBe(false);
    expect(cpfValido("1234567890")).toBe(false);
    expect(cpfValido("111.111.111-11")).toBe(false);
  });
});

describe("datas e idade", () => {
  it("lê DD/MM/AAAA como meia-noite UTC", () => {
    expect(lerDataBR("21/03/1998").toISOString()).toBe("1998-03-21T00:00:00.000Z");
  });

  it("recusa datas que não existem", () => {
    expect(lerDataBR("31/02/2000")).toBeNull();
    expect(lerDataBR("2000-02-10")).toBeNull();
  });

  it("calcula a idade considerando se já fez aniversário no ano", () => {
    expect(calcularIdade(lerDataBR("19/10/2010"), HOJE)).toBe(16);
    expect(calcularIdade(lerDataBR("20/10/2010"), HOJE)).toBe(15);
  });

  it("avisa sobre autorização do responsável só para 16 e 17 anos", () => {
    expect(avisoIdade("19/10/2009", HOJE)).toMatch(/autorização/);
    expect(avisoIdade("19/10/2008", HOJE)).toBeNull();
  });
});

describe("validarCadastroDoador", () => {
  it("não retorna erros para um formulário correto", () => {
    expect(validarCadastroDoador(FORM_VALIDO, HOJE)).toEqual({});
  });

  it("aponta todos os campos vazios", () => {
    const erros = validarCadastroDoador({}, HOJE);
    expect(Object.keys(erros)).toEqual([
      "nome",
      "cpf",
      "email",
      "dataNascimento",
      "tipoSanguineo",
      "senha",
      "confirmarSenha",
    ]);
  });

  it("exige nome e sobrenome", () => {
    expect(nomeCompletoValido("Maria")).toBe(false);
    expect(nomeCompletoValido("  Maria   da  Silva ")).toBe(true);
  });

  it("aceita só idades de 16 a 69 anos", () => {
    const comData = (dataNascimento) =>
      validarCadastroDoador({ ...FORM_VALIDO, dataNascimento }, HOJE).dataNascimento;

    expect(comData("20/10/2010")).toMatch(/16 anos/); // 15 anos
    expect(comData("19/10/2010")).toBeUndefined(); // 16 anos
    expect(comData("20/10/1956")).toBeUndefined(); // 69 anos
    expect(comData("19/10/1956")).toMatch(/16 a 69/); // 70 anos
  });

  it("exige senha de 8 caracteres e confirmação igual", () => {
    const erros = validarCadastroDoador(
      { ...FORM_VALIDO, senha: "curta", confirmarSenha: "outra" },
      HOJE
    );
    expect(erros.senha).toMatch(/8 caracteres/);
    expect(erros.confirmarSenha).toMatch(/não são iguais/);
  });
});

describe("validarLogin", () => {
  it("pede e-mail válido e senha", () => {
    expect(validarLogin({ email: "", senha: "" })).toEqual({
      email: "Informe seu e-mail.",
      senha: "Informe sua senha.",
    });
    expect(validarLogin({ email: "maria@", senha: "x" }).email).toMatch(/válido/);
  });
});

describe("validarCampanha", () => {
  const AGORA = new Date("2026-10-25T12:00:00.000Z");
  const CAMPANHA_VALIDA = {
    nomeCampanha: "Estoque de O− em nível crítico",
    tiposSanguineosAceitos: ["O_NEGATIVO"],
    dataInicio: "2026-10-25T09:00:00.000Z",
    dataTermino: "2026-10-28T18:00:00.000Z",
    descricao: "Precisamos de doadores O− para as emergências desta semana.",
  };

  it("não acusa erro em campanha válida", () => {
    expect(validarCampanha(CAMPANHA_VALIDA, { agora: AGORA, criando: true })).toEqual({});
  });

  it("acusa todos os campos vazios", () => {
    expect(Object.keys(validarCampanha({ tiposSanguineosAceitos: [] })).sort()).toEqual(
      ["dataInicio", "dataTermino", "descricao", "nomeCampanha", "tiposSanguineosAceitos"].sort()
    );
  });

  it("nome e descrição curtos ou longos demais", () => {
    expect(validarCampanha({ ...CAMPANHA_VALIDA, nomeCampanha: " O−  " }).nomeCampanha).toBeDefined();
    expect(validarCampanha({ ...CAMPANHA_VALIDA, nomeCampanha: "x".repeat(91) }).nomeCampanha).toBeDefined();
    expect(validarCampanha({ ...CAMPANHA_VALIDA, descricao: "Venham doar" }).descricao).toBeDefined();
    expect(validarCampanha({ ...CAMPANHA_VALIDA, descricao: "x".repeat(801) }).descricao).toBeDefined();
  });

  it("tipos: pelo menos um, e “Não sei” não vale", () => {
    expect(validarCampanha({ ...CAMPANHA_VALIDA, tiposSanguineosAceitos: [] }).tiposSanguineosAceitos).toBeDefined();
    expect(
      validarCampanha({ ...CAMPANHA_VALIDA, tiposSanguineosAceitos: ["DESCONHECIDO"] }).tiposSanguineosAceitos
    ).toBeDefined();
  });

  it("término precisa ser depois do início", () => {
    const erros = validarCampanha({ ...CAMPANHA_VALIDA, dataTermino: CAMPANHA_VALIDA.dataInicio });
    expect(erros).toEqual({ dataTermino: "O término precisa ser depois do início." });
  });

  it("término no passado: barra na criação, deixa na edição", () => {
    const passada = { ...CAMPANHA_VALIDA, dataInicio: "2026-10-01T09:00:00.000Z", dataTermino: "2026-10-05T18:00:00.000Z" };
    expect(validarCampanha(passada, { agora: AGORA, criando: true }).dataTermino).toBeDefined();
    expect(validarCampanha(passada, { agora: AGORA, criando: false })).toEqual({});
  });

  it("data inválida", () => {
    expect(validarCampanha({ ...CAMPANHA_VALIDA, dataInicio: "ontem" }).dataInicio).toBeDefined();
  });
});

describe("telefoneValido", () => {
  it("aceita celular e fixo com DDD", () => {
    expect(telefoneValido("(31) 98765-4321")).toBe(true);
    expect(telefoneValido("(31) 3212-3456")).toBe(true);
  });

  it("recusa sem DDD, DDD inexistente e celular sem o 9", () => {
    expect(telefoneValido("98765-4321")).toBe(false);
    expect(telefoneValido("(01) 98765-4321")).toBe(false);
    expect(telefoneValido("(31) 88765-4321")).toBe(false);
    expect(telefoneValido("")).toBe(false);
  });
});

describe("validarPerfil", () => {
  const atual = { nome: "Maria Souza", telefone: null, tipoSanguineo: "DESCONHECIDO" };
  const dados = { nome: "Maria Souza", telefone: "(31) 98765-4321", pesoMenor50kg: false, tipoSanguineo: "DESCONHECIDO" };

  it("aceita um perfil completo", () => {
    expect(validarPerfil(dados, atual)).toEqual({});
  });

  it("exige nome e sobrenome", () => {
    expect(validarPerfil({ ...dados, nome: "Maria" }, atual)).toHaveProperty("nome");
  });

  it("telefone vazio é aceito só para quem ainda não tem telefone", () => {
    expect(validarPerfil({ ...dados, telefone: "" }, atual)).toEqual({});
    expect(validarPerfil({ ...dados, telefone: "" }, { ...atual, telefone: "(31) 98765-4321" })).toHaveProperty("telefone");
  });

  it("recusa telefone sem DDD", () => {
    expect(validarPerfil({ ...dados, telefone: "98765-4321" }, atual)).toHaveProperty("telefone");
  });

  it("sexo é opcional: aceita as duas opções, vazio e null; recusa outro valor", () => {
    expect(validarPerfil({ ...dados, sexo: "MASCULINO" }, atual)).toEqual({});
    expect(validarPerfil({ ...dados, sexo: "FEMININO" }, atual)).toEqual({});
    expect(validarPerfil({ ...dados, sexo: null }, atual)).toEqual({});
    expect(validarPerfil({ ...dados, sexo: undefined }, atual)).toEqual({});
    expect(validarPerfil({ ...dados, sexo: "OUTRO" }, atual)).toHaveProperty("sexo");
  });

  it("peso precisa ser verdadeiro, falso ou vazio", () => {
    expect(validarPerfil({ ...dados, pesoMenor50kg: null }, atual)).toEqual({});
    expect(validarPerfil({ ...dados, pesoMenor50kg: "sim" }, atual)).toHaveProperty("pesoMenor50kg");
  });

  it("tipo sanguíneo só muda se ainda for DESCONHECIDO", () => {
    expect(validarPerfil({ ...dados, tipoSanguineo: "O_NEGATIVO" }, atual)).toEqual({});
    expect(validarPerfil({ ...dados, tipoSanguineo: "XX" }, atual)).toHaveProperty("tipoSanguineo");
    const definido = { ...atual, tipoSanguineo: "O_NEGATIVO" };
    expect(validarPerfil({ ...dados, tipoSanguineo: "A_POSITIVO" }, definido)).toHaveProperty("tipoSanguineo");
    expect(validarPerfil({ ...dados, tipoSanguineo: "O_NEGATIVO" }, definido)).toEqual({});
  });
});

describe("validarDadosHemocentro", () => {
  const DADOS = {
    telefone: "(31) 3391-2200",
    endereco: "Avenida João César de Oliveira, 1500 - Eldorado",
    localColeta: "Térreo - Sala de Coleta",
  };

  it("aceita dados completos, com telefone fixo ou celular", () => {
    expect(validarDadosHemocentro(DADOS)).toEqual({});
    expect(validarDadosHemocentro({ ...DADOS, telefone: "31987654321" })).toEqual({});
  });

  it("exige os três campos", () => {
    expect(Object.keys(validarDadosHemocentro({})).sort()).toEqual(
      ["endereco", "localColeta", "telefone"].sort()
    );
  });

  it("recusa telefone sem DDD ou celular sem o 9", () => {
    expect(validarDadosHemocentro({ ...DADOS, telefone: "3391-2200" }).telefone).toBeDefined();
    expect(validarDadosHemocentro({ ...DADOS, telefone: "(31) 88765-4321" }).telefone).toBeDefined();
  });

  it("recusa endereço curto e local de coleta só com espaços", () => {
    const erros = validarDadosHemocentro({ ...DADOS, endereco: "Rua A", localColeta: "   " });
    expect(erros).toEqual({ endereco: expect.any(String), localColeta: expect.any(String) });
  });
});

describe("validarFuncionario", () => {
  const ENFERMEIRA = {
    nome: "Paula Andrade",
    dataNascimento: "11/02/1994",
    registro: "COREN-MG 778899",
    cargo: "ENFERMEIRO",
  };
  const OPCOES = { existentes: [], hoje: HOJE };

  it("aceita enfermeiro com COREN e funcionário com matrícula", () => {
    expect(validarFuncionario(ENFERMEIRA, OPCOES)).toEqual({});
    expect(
      validarFuncionario({ ...ENFERMEIRA, cargo: "FUNCIONARIO", registro: "MAT-2026" }, OPCOES)
    ).toEqual({});
  });

  it("exige todos os campos", () => {
    expect(Object.keys(validarFuncionario({}, OPCOES)).sort()).toEqual(
      ["cargo", "dataNascimento", "nome", "registro"].sort()
    );
  });

  it("enfermeiro precisa de COREN", () => {
    expect(validarFuncionario({ ...ENFERMEIRA, registro: "MAT-2026" }, OPCOES).registro).toMatch(/COREN/);
  });

  it("recusa cargo fora do enum", () => {
    expect(validarFuncionario({ ...ENFERMEIRA, cargo: "MEDICO" }, OPCOES).cargo).toBeDefined();
  });

  it("recusa data inválida, no futuro ou de menor de idade", () => {
    expect(validarFuncionario({ ...ENFERMEIRA, dataNascimento: "31/02/1994" }, OPCOES).dataNascimento).toBeDefined();
    expect(validarFuncionario({ ...ENFERMEIRA, dataNascimento: "01/01/2030" }, OPCOES).dataNascimento).toMatch(
      /futuro/
    );
    expect(validarFuncionario({ ...ENFERMEIRA, dataNascimento: "01/01/2010" }, OPCOES).dataNascimento).toMatch(
      /18 anos/
    );
  });

  it("recusa registro repetido no mesmo hemocentro, sem ligar para maiúsculas e espaços", () => {
    const existentes = [{ ...ENFERMEIRA, registro: "COREN-MG 778899" }];
    const erros = validarFuncionario({ ...ENFERMEIRA, registro: "  coren-mg   778899 " }, { existentes, hoje: HOJE });
    expect(erros.registro).toMatch(/Já existe/);
  });

  it("normalizarRegistro tira espaços extras e põe em maiúsculas", () => {
    expect(normalizarRegistro("  coren-mg   123456 ")).toBe("COREN-MG 123456");
  });
});
