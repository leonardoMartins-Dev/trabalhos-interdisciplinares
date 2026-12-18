import { beforeEach, describe, expect, it, vi } from "vitest";
import { autenticar, limparTentativas, MAX_TENTATIVAS } from "./authService";
import { cadastrarDoador } from "./doadorService";
import { deleteOne, resetar } from "./db/memoriaDb";
import db from "./db";
import { PERFIL } from "../constants/enums";

const CARLOS = { email: "carlos.silva@email.com", senha: "doador123" };

beforeEach(() => {
  resetar();
  limparTentativas();
});

describe("autenticar", () => {
  it("entra com o doador de exemplo e não expõe a senha", async () => {
    const resultado = await autenticar({ ...CARLOS, email: " Carlos.Silva@email.com" });
    expect(resultado).toEqual({
      ok: true,
      usuario: {
        _id: "65f1a2b3c4e5f6a7b8c9d001",
        nome: "Carlos Eduardo Silva",
        email: "carlos.silva@email.com",
        perfil: PERFIL.DOADOR,
      },
    });
  });

  it("dá a mesma resposta para senha errada e e-mail inexistente", async () => {
    expect(await autenticar({ ...CARLOS, senha: "errada123" })).toEqual({
      ok: false,
      motivo: "credenciais",
    });
    expect(await autenticar({ email: "ninguem@email.com", senha: "x" })).toEqual({
      ok: false,
      motivo: "credenciais",
    });
  });

  it(`bloqueia depois de ${MAX_TENTATIVAS} tentativas erradas, mesmo com a senha certa`, async () => {
    for (let i = 1; i < MAX_TENTATIVAS; i++) {
      expect((await autenticar({ ...CARLOS, senha: "errada" })).motivo).toBe("credenciais");
    }
    expect(await autenticar({ ...CARLOS, senha: "errada" })).toMatchObject({
      motivo: "bloqueado",
      segundos: 30,
    });
    expect((await autenticar(CARLOS)).motivo).toBe("bloqueado");
  });

  it("entra com um doador recém-cadastrado", async () => {
    await cadastrarDoador({
      nome: "Maria da Silva",
      cpf: "123.456.789-09",
      email: "maria@email.com",
      dataNascimento: "21/03/1998",
      tipoSanguineo: "DESCONHECIDO",
      senha: "senhaforte",
      confirmarSenha: "senhaforte",
    });
    expect((await autenticar({ email: "maria@email.com", senha: "senhaforte" })).ok).toBe(true);
  });

  it("encerra a sessão quando a conta não tem perfil", async () => {
    await deleteOne("doadores", "65f1a2b3c4e5f6a7b8c9d001");
    const spySair = vi.spyOn(db, "sair");
    const resultado = await autenticar(CARLOS);
    expect(resultado).toEqual({ ok: false, motivo: "cadastro-incompleto" });
    expect(spySair).toHaveBeenCalledOnce();
    spySair.mockRestore();
  });

  it("doador não entra pelo login de hemocentro", async () => {
    expect(await autenticar({ ...CARLOS, perfil: PERFIL.HEMOCENTRO })).toEqual({
      ok: false,
      motivo: "credenciais",
    });
  });
});
