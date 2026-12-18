import { beforeEach, describe, expect, it } from "vitest";
import { COLECAO, PERFIL, RESULTADO_PRE_TRIAGEM } from "../constants/enums";
import db from "./db";
import { resetar } from "./db/memoriaDb";
import { buscarDoadorPorId } from "./doadorService";
import { salvarResultado } from "./preTriagemService";

const ID_DOADOR = "65f1a2b3c4e5f6a7b8c9d001";
const DOADOR = { _id: ID_DOADOR, perfil: PERFIL.DOADOR };
const AGORA = new Date("2026-11-07T14:32:00.000Z");

const listar = () => db.find(COLECAO.PRE_TRIAGENS);

beforeEach(() => resetar());

describe("salvarResultado", () => {
  it("salva só o doador, a data e o resultado", async () => {
    const resposta = await salvarResultado(
      DOADOR,
      { resultado: RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO },
      AGORA
    );

    expect(resposta.ok).toBe(true);
    expect(await listar()).toEqual([
      {
        _id: expect.stringMatching(/^[0-9a-f]{24}$/),
        doadorId: ID_DOADOR,
        data: "2026-11-07T14:32:00.000Z",
        resultado: "POSSIVELMENTE_APTO",
      },
    ]);
  });

  it("não guarda as respostas nem os critérios, mesmo que a tela envie", async () => {
    await salvarResultado(
      DOADOR,
      {
        resultado: RESULTADO_PRE_TRIAGEM.INAPTO,
        respostas: { gripe: "sim" },
        criterios: [{ id: "gripe" }],
      },
      AGORA
    );

    const [salvo] = await listar();
    expect(Object.keys(salvo).sort()).toEqual(["_id", "data", "doadorId", "resultado"]);
  });

  it("cada vez que o doador refaz a pré-triagem, um novo registro é criado", async () => {
    await salvarResultado(DOADOR, { resultado: RESULTADO_PRE_TRIAGEM.INAPTO }, AGORA);
    await salvarResultado(DOADOR, { resultado: RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO }, AGORA);

    const salvos = await listar();
    expect(salvos.map(({ resultado }) => resultado)).toEqual(["INAPTO", "POSSIVELMENTE_APTO"]);
  });

  it("responder 'menos de 50 kg' atualiza o peso no perfil", async () => {
    await salvarResultado(
      DOADOR,
      { resultado: RESULTADO_PRE_TRIAGEM.INAPTO, pesoMenor50kg: true },
      AGORA
    );

    expect((await buscarDoadorPorId(ID_DOADOR)).pesoMenor50kg).toBe(true);
  });

  it("responder '50 kg ou mais' corrige um peso salvo antes como menor", async () => {
    await db.updateOne(COLECAO.DOADORES, ID_DOADOR, { pesoMenor50kg: true });

    await salvarResultado(
      DOADOR,
      { resultado: RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO, pesoMenor50kg: false },
      AGORA
    );

    expect((await buscarDoadorPorId(ID_DOADOR)).pesoMenor50kg).toBe(false);
  });

  it("sem resposta de peso (não sei), o perfil continua como está", async () => {
    await db.updateOne(COLECAO.DOADORES, ID_DOADOR, { pesoMenor50kg: null });

    for (const pesoMenor50kg of [undefined, null]) {
      await salvarResultado(
        DOADOR,
        { resultado: RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO, pesoMenor50kg },
        AGORA
      );
    }

    expect((await buscarDoadorPorId(ID_DOADOR)).pesoMenor50kg).toBeNull();
  });

  it("não mexe em mais nada do perfil", async () => {
    const antes = await buscarDoadorPorId(ID_DOADOR);

    await salvarResultado(
      DOADOR,
      { resultado: RESULTADO_PRE_TRIAGEM.INAPTO, pesoMenor50kg: true },
      AGORA
    );

    expect(await buscarDoadorPorId(ID_DOADOR)).toEqual({ ...antes, pesoMenor50kg: true });
  });

  it("recusa quem não é doador logado", async () => {
    const dados = { resultado: RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO };

    for (const usuario of [null, undefined, { _id: ID_DOADOR, perfil: PERFIL.HEMOCENTRO }]) {
      const resposta = await salvarResultado(usuario, dados, AGORA);
      expect(resposta).toMatchObject({ ok: false, motivo: "login" });
    }

    expect(await listar()).toEqual([]);
  });

  it("recusa resultado que não existe no enum e não salva nada", async () => {
    for (const resultado of [undefined, "APTO", "inapto"]) {
      const resposta = await salvarResultado(DOADOR, { resultado, pesoMenor50kg: true }, AGORA);
      expect(resposta).toMatchObject({ ok: false, motivo: "resultado" });
    }

    expect(await listar()).toEqual([]);
    expect((await buscarDoadorPorId(ID_DOADOR)).pesoMenor50kg).toBe(false);
  });

  it("recusa doador que não existe mais", async () => {
    const fantasma = { _id: "65f1a2b3c4e5f6a7b8c9dfff", perfil: PERFIL.DOADOR };
    const resposta = await salvarResultado(
      fantasma,
      { resultado: RESULTADO_PRE_TRIAGEM.POSSIVELMENTE_APTO },
      AGORA
    );

    expect(resposta).toMatchObject({ ok: false, motivo: "doador" });
    expect(await listar()).toEqual([]);
  });
});
