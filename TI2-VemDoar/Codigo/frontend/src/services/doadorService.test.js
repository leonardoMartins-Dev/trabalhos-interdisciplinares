import { beforeEach, describe, expect, it } from "vitest";
import { atualizarPerfil, cadastrarDoador, buscarDoadorPorEmail, buscarDoadorPorId } from "./doadorService";
import { buscarConta, cadastrarConta, entrar, resetar } from "./db/memoriaDb";

const MARIA = {
  nome: "  Maria   da Silva ",
  cpf: "123.456.789-09",
  email: "Maria@Email.com ",
  dataNascimento: "21/03/1998",
  tipoSanguineo: "O_NEGATIVO",
  senha: "senhaforte",
  confirmarSenha: "senhaforte",
};

beforeEach(() => resetar());

describe("cadastrarDoador", () => {
  it("salva o documento no formato da coleção doadores", async () => {
    const resultado = await cadastrarDoador(MARIA);
    expect(resultado.ok).toBe(true);

    const salvo = await buscarDoadorPorEmail("maria@email.com");
    expect(salvo).toMatchObject({
      nome: "Maria da Silva",
      cpf: "12345678909",
      dataNascimento: "1998-03-21T00:00:00.000Z",
      email: "maria@email.com",
      telefone: null,
      tipoSanguineo: "O_NEGATIVO",
      pesoMenor50kg: null,
      rank: "INICIANTE",
      qtdDoacoes: 0,
    });
    expect(salvo._id).toMatch(/^[0-9a-f]{24}$/);
    expect(salvo).not.toHaveProperty("confirmarSenha");
    expect(salvo).not.toHaveProperty("senha");
    expect(salvo).not.toHaveProperty("senhaHash");
    expect(await buscarConta("maria@email.com")).not.toHaveProperty("senhaHash");
    expect((await entrar("maria@email.com", "senhaforte")).ok).toBe(true);
    expect((await entrar("maria@email.com", "errada")).ok).toBe(false);
  });

  it("nunca devolve o hash da senha para a tela", async () => {
    const { doador } = await cadastrarDoador(MARIA);
    expect(doador).not.toHaveProperty("senhaHash");
    expect(await buscarDoadorPorId(doador._id)).not.toHaveProperty("senhaHash");
  });

  it("bloqueia e-mail e CPF já cadastrados", async () => {
    await cadastrarDoador(MARIA);
    const repetido = await cadastrarDoador(MARIA);
    expect(repetido.ok).toBe(false);
    expect(repetido.erros).toEqual({ email: expect.stringMatching(/já tem uma conta/) });
    const cpfRepetido = await cadastrarDoador({ ...MARIA, email: "outra@email.com" });
    expect(cpfRepetido.erros).toEqual({ cpf: expect.stringMatching(/este CPF/) });
  });

  it("informa CPF quando o e-mail é novo e o CPF já está em uso", async () => {
    const resultado = await cadastrarConta(
      {
        email: "novo@email.com",
        senha: "senhaforte",
        papel: "doador",
        perfilId: "aaaaaaaaaaaaaaaaaaaaaaaa",
        cpf: "52998224725",
      },
      "doadores",
      { nome: "Novo doador" }
    );
    expect(resultado).toEqual({ ok: false, campo: "cpf" });
  });

  it("bloqueia o e-mail do doador de exemplo (seed)", async () => {
    const resultado = await cadastrarDoador({ ...MARIA, email: "carlos.silva@email.com" });
    expect(resultado.erros).toEqual({ email: expect.stringMatching(/já tem uma conta/) });
  });

  it("não salva nada se o formulário for inválido", async () => {
    const resultado = await cadastrarDoador({ ...MARIA, cpf: "111.111.111-11" });
    expect(resultado.ok).toBe(false);
    expect(resultado.erros.cpf).toBeDefined();
    expect(await buscarDoadorPorEmail("maria@email.com")).toBeNull();
  });
});

describe("atualizarPerfil", () => {
  // Doador novo: telefone e peso null, tipo "Não sei"
  const criar = async (tipoSanguineo = "DESCONHECIDO") => {
    const { doador } = await cadastrarDoador({ ...MARIA, tipoSanguineo });
    return { doador, usuario: { _id: doador._id, nome: doador.nome, perfil: "doador" } };
  };
  const DADOS = { nome: "Maria da Silva", telefone: "31987654321", pesoMenor50kg: false };

  it("preenche telefone (com máscara) e peso, e devolve o que mudou", async () => {
    const { doador, usuario } = await criar();
    const r = await atualizarPerfil(doador._id, DADOS, usuario);

    expect(r.ok).toBe(true);
    expect(r.alterados.sort()).toEqual(["pesoMenor50kg", "telefone"]);
    expect(r.doador).toMatchObject({ telefone: "(31) 98765-4321", pesoMenor50kg: false });
    expect(r.doador).not.toHaveProperty("senhaHash");
    expect(await buscarDoadorPorId(doador._id)).toMatchObject({ telefone: "(31) 98765-4321" });
  });

  it("sem mudanças não grava nada", async () => {
    const { doador, usuario } = await criar();
    const r = await atualizarPerfil(doador._id, { nome: doador.nome }, usuario);
    expect(r).toMatchObject({ ok: true, alterados: [] });
  });

  it("salva o sexo, troca por outro e volta a \"prefiro não informar\" (null)", async () => {
    const { doador, usuario } = await criar();

    const masculino = await atualizarPerfil(doador._id, { ...DADOS, sexo: "MASCULINO" }, usuario);
    expect(masculino.alterados).toContain("sexo");
    expect(masculino.doador.sexo).toBe("MASCULINO");

    const feminino = await atualizarPerfil(doador._id, { sexo: "FEMININO" }, usuario);
    expect(feminino).toMatchObject({ ok: true, alterados: ["sexo"] });

    // Sem mandar o sexo, o salvo continua como está
    const semSexo = await atualizarPerfil(doador._id, { nome: doador.nome }, usuario);
    expect(semSexo.alterados).toEqual([]);
    expect((await buscarDoadorPorId(doador._id)).sexo).toBe("FEMININO");

    const nenhum = await atualizarPerfil(doador._id, { sexo: null }, usuario);
    expect(nenhum).toMatchObject({ ok: true, alterados: ["sexo"] });
    expect((await buscarDoadorPorId(doador._id)).sexo).toBeNull();
  });

  it("recusa um sexo que não é uma das opções", async () => {
    const { doador, usuario } = await criar();
    const r = await atualizarPerfil(doador._id, { sexo: "OUTRO" }, usuario);

    expect(r.ok).toBe(false);
    expect(r.erros).toHaveProperty("sexo");
    expect(await buscarDoadorPorId(doador._id)).not.toHaveProperty("sexo", "OUTRO");
  });

  it("devolve o erro por campo e não salva", async () => {
    const { doador, usuario } = await criar();
    const r = await atualizarPerfil(doador._id, { ...DADOS, telefone: "123" }, usuario);
    expect(r.ok).toBe(false);
    expect(r.erros).toHaveProperty("telefone");
    expect((await buscarDoadorPorId(doador._id)).telefone).toBeNull();
  });

  it("define o tipo sanguíneo quando era DESCONHECIDO, e depois não deixa trocar", async () => {
    const { doador, usuario } = await criar();
    expect((await atualizarPerfil(doador._id, { tipoSanguineo: "A_POSITIVO" }, usuario)).ok).toBe(true);

    const troca = await atualizarPerfil(doador._id, { tipoSanguineo: "B_NEGATIVO" }, usuario);
    expect(troca.erros).toHaveProperty("tipoSanguineo");
    expect((await buscarDoadorPorId(doador._id)).tipoSanguineo).toBe("A_POSITIVO");
  });

  it("ignora e-mail, CPF, nascimento, senha, rank e doações", async () => {
    const { doador, usuario } = await criar();
    await atualizarPerfil(
      doador._id,
      {
        ...DADOS,
        email: "outro@email.com",
        cpf: "00000000000",
        dataNascimento: "2000-01-01T00:00:00.000Z",
        senhaHash: "x",
        rank: "VETERANO",
        qtdDoacoes: 99,
      },
      usuario
    );

    const salvo = await buscarDoadorPorEmail("maria@email.com");
    expect(salvo).toMatchObject({
      email: "maria@email.com",
      cpf: "12345678909",
      dataNascimento: "1998-03-21T00:00:00.000Z",
      rank: "INICIANTE",
      qtdDoacoes: 0,
    });
    expect(salvo).not.toHaveProperty("senhaHash");
    expect(await buscarConta("maria@email.com")).not.toHaveProperty("senhaHash");
  });

  it("só o próprio doador altera o perfil", async () => {
    const { doador } = await criar();
    const outro = { _id: "65f1a2b3c4e5f6a7b8c9d001", perfil: "doador" };
    const hemocentro = { _id: doador._id, perfil: "hemocentro" };

    expect(await atualizarPerfil(doador._id, DADOS, outro)).toEqual({ ok: false, motivo: "permissao" });
    expect(await atualizarPerfil(doador._id, DADOS, hemocentro)).toEqual({ ok: false, motivo: "permissao" });
    expect(await atualizarPerfil(doador._id, DADOS, null)).toEqual({ ok: false, motivo: "permissao" });
  });
});
