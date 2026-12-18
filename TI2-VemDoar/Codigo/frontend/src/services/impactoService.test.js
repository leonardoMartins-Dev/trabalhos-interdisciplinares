import { beforeEach, describe, expect, it } from "vitest";
import { COLECAO, PERFIL, SEXO, STATUS_AGENDAMENTO, TIPO_SANGUINEO } from "../constants/enums";
import db from "./db";
import { resetar } from "./db/memoriaDb";
import { PESSOAS_POR_DOACAO, obterImpactoDoDoador } from "./impactoService";

const ID_BH = "65f1a2b3c4e5f6a7b8c9d002";
const ID_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d008";
const CARLOS = "65f1a2b3c4e5f6a7b8c9d001";
const MARIA = "65f1a2b3c4e5f6a7b8c9d010";
const usuarioCarlos = { _id: CARLOS, perfil: PERFIL.DOADOR };

// Dia fixo e "agora" no meio dele, sem depender do dia em que o teste roda
const agora = new Date("2026-11-08T12:00:00");
const iso = (dia) => `${dia}T00:00:00.000Z`;

// Campanhas do teste, com datas fixas (as do seed andam com o relógio)
const CAMPANHA_BH = "65f1a2b3c4e5f6a7b8c9d101";
const CAMPANHA_BH_CRITICA = "65f1a2b3c4e5f6a7b8c9d102";
const CAMPANHA_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d103";

const campanha = (_id, hemocentroId, nomeCampanha, dataInicio, dataTermino) =>
  db.insertOne(COLECAO.CAMPANHAS, {
    _id,
    hemocentroId,
    nomeCampanha,
    descricao: "Campanha de teste",
    dataInicio: iso(dataInicio),
    dataTermino: iso(dataTermino),
    tiposSanguineosAceitos: [TIPO_SANGUINEO.O_POSITIVO],
  });

let proximoId = 0;
const registrar = (doadorId, campanhaId, dia, status = STATUS_AGENDAMENTO.CONCLUIDO) =>
  db.insertOne(COLECAO.AGENDAMENTOS, {
    _id: `65f1a2b3c4e5f6a7b8c9d2${(proximoId++).toString(16).padStart(2, "0")}`,
    doadorId,
    campanhaId,
    horarioDisponivelId: "ausente",
    data: iso(dia),
    horario: "09:00",
    status,
  });

beforeEach(async () => {
  await resetar();
  proximoId = 0;
  await campanha(CAMPANHA_BH, ID_BH, "Estoque regular de O+", "2026-09-01", "2026-12-31");
  await campanha(CAMPANHA_BH_CRITICA, ID_BH, "Estoque crítico de O+", "2026-10-30", "2026-11-06");
  await campanha(CAMPANHA_CONTAGEM, ID_CONTAGEM, "Campanha de Contagem", "2026-09-01", "2026-12-31");
});

describe("obterImpactoDoDoador: quem não doou", () => {
  it("sem doação concluída não há última doação nem impacto, e pode doar hoje", async () => {
    const r = await obterImpactoDoDoador(MARIA, { _id: MARIA, perfil: PERFIL.DOADOR }, agora);

    expect(r.totalDoacoes).toBe(0);
    expect(r.ultimaDoacao).toBeNull();
    expect(r.impacto).toBeNull();
    expect(r.proximaDoacao).toMatchObject({ aPartirDe: null, podeDoar: true, dias: 0, doacoesRestantesNoAno: 3 });
    expect(r.conquistas.every(({ conquistada }) => !conquistada)).toBe(true);
  });

  it("agendamento pendente ou cancelado não conta como doação", async () => {
    await registrar(MARIA, CAMPANHA_BH, "2026-11-05", STATUS_AGENDAMENTO.PENDENTE);
    await registrar(MARIA, CAMPANHA_BH, "2026-10-05", STATUS_AGENDAMENTO.CANCELADO);

    const r = await obterImpactoDoDoador(MARIA, { _id: MARIA, perfil: PERFIL.DOADOR }, agora);

    expect(r.ultimaDoacao).toBeNull();
    expect(r.proximaDoacao.aPartirDe).toBeNull();
  });
});

describe("obterImpactoDoDoador: última doação e impacto", () => {
  beforeEach(async () => {
    await registrar(CARLOS, CAMPANHA_BH, "2026-08-10");
    await registrar(CARLOS, CAMPANHA_BH_CRITICA, "2026-11-05");
  });

  it("descreve a última doação com a data, o tipo, o hemocentro e a campanha", async () => {
    const r = await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora);

    expect(r.ultimaDoacao).toEqual({
      data: iso("2026-11-05"),
      tipoSanguineo: TIPO_SANGUINEO.O_POSITIVO,
      hemocentro: "Hemocentro Central de Belo Horizonte",
      campanha: "Estoque crítico de O+",
    });
    expect(r.totalDoacoes).toBe(3);
  });

  it("conta as doações concluídas no mesmo hemocentro no mês da última doação, de qualquer doador", async () => {
    await registrar(MARIA, CAMPANHA_BH, "2026-11-02"); // outra doadora, mesmo hemocentro e mês: conta
    await registrar(MARIA, CAMPANHA_CONTAGEM, "2026-11-03"); // outro hemocentro: não conta
    await registrar(MARIA, CAMPANHA_BH, "2026-10-20"); // outro mês: não conta
    await registrar(MARIA, CAMPANHA_BH, "2026-11-04", STATUS_AGENDAMENTO.PENDENTE); // não concluída: não conta

    const { impacto } = await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora);

    expect(impacto).toEqual({
      doacoesNoMes: 2,
      mes: "2026-11",
      pessoasAjudadas: 2 * PESSOAS_POR_DOACAO,
      pessoasPorDoacao: 4,
    });
  });

  it("sem outras doações, o impacto é só a do próprio doador", async () => {
    const { impacto } = await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora);

    expect(impacto).toMatchObject({ doacoesNoMes: 1, pessoasAjudadas: 4 });
  });

  it("campanha apagada: acha o hemocentro pelo horário reservado", async () => {
    await db.insertOne(COLECAO.HORARIOS_DISPONIVEIS, {
      _id: "horario-antigo",
      hemocentroId: ID_CONTAGEM,
      enfermeiroRegistro: "COREN-MG 654321",
      data: iso("2026-11-05"),
      horaInicio: "09:00",
      horaTermino: "09:30",
    });
    const ultima = (await db.find(COLECAO.AGENDAMENTOS, { doadorId: CARLOS })).find(
      ({ data }) => data === iso("2026-11-05")
    );
    await db.updateOne(COLECAO.AGENDAMENTOS, ultima._id, { horarioDisponivelId: "horario-antigo" });
    await db.deleteOne(COLECAO.CAMPANHAS, CAMPANHA_BH_CRITICA);

    const r = await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora);

    expect(r.ultimaDoacao.campanha).toBeNull();
    expect(r.ultimaDoacao.hemocentro).toBe("Hemocentro Regional de Contagem");
    expect(r.impacto.doacoesNoMes).toBe(1);
  });
});

describe("obterImpactoDoDoador: próxima doação", () => {
  beforeEach(async () => {
    await registrar(CARLOS, CAMPANHA_BH, "2026-11-05");
  });

  it("sem sexo informado usa 90 dias e o limite de 3", async () => {
    await db.updateOne(COLECAO.DOADORES, CARLOS, { sexo: null });

    const { proximaDoacao } = await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora);

    expect(proximaDoacao).toMatchObject({
      aPartirDe: "2027-02-03",
      podeDoar: false,
      dias: 87,
      intervaloDias: 90,
      limiteAnual: 3,
      sexo: null,
    });
  });

  it("homem: 60 dias e limite de 4, com a mesma data que o Início e a notificação vão usar", async () => {
    await db.updateOne(COLECAO.DOADORES, CARLOS, { sexo: SEXO.MASCULINO });

    const { proximaDoacao } = await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora);

    expect(proximaDoacao).toMatchObject({
      aPartirDe: "2027-01-04",
      podeDoar: false,
      dias: 57,
      intervaloDias: 60,
      limiteAnual: 4,
      doacoesRestantesNoAno: 3,
    });
  });

  it("depois do dia liberado, pode doar e não espera mais nada", async () => {
    await db.updateOne(COLECAO.DOADORES, CARLOS, { sexo: SEXO.MASCULINO });

    const { proximaDoacao } = await obterImpactoDoDoador(CARLOS, usuarioCarlos, new Date("2027-01-04T09:00:00"));

    expect(proximaDoacao).toMatchObject({ aPartirDe: "2027-01-04", podeDoar: true, dias: 0 });
  });
});

describe("obterImpactoDoDoador: conquistas", () => {
  it("uma doação nova conquista a primeira doação, com a data", async () => {
    await registrar(CARLOS, CAMPANHA_BH, "2026-11-05");

    const { conquistas } = await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora);
    const primeira = conquistas.find(({ id }) => id === "PRIMEIRA_DOACAO");

    expect(primeira).toMatchObject({ conquistada: true, conquistadaEm: iso("2026-11-05") });
  });

  it("doação em campanha que era crítica no dia vira doador de emergência; em campanha comum, não", async () => {
    await registrar(CARLOS, CAMPANHA_BH, "2026-10-10");
    const antes = await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora);
    expect(antes.conquistas.find(({ id }) => id === "DOADOR_DE_EMERGENCIA").conquistada).toBe(false);

    await registrar(CARLOS, CAMPANHA_BH_CRITICA, "2026-11-05");
    const depois = await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora);
    expect(depois.conquistas.find(({ id }) => id === "DOADOR_DE_EMERGENCIA")).toMatchObject({
      conquistada: true,
      conquistadaEm: iso("2026-11-05"),
    });
  });

  it("as conquistas por quantidade seguem o total do cadastro", async () => {
    await db.updateOne(COLECAO.DOADORES, CARLOS, { qtdDoacoes: 4 });

    const { conquistas } = await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora);

    expect(conquistas.find(({ id }) => id === "TRES_DOACOES").conquistada).toBe(true);
    expect(conquistas.find(({ id }) => id === "CINCO_DOACOES").falta).toBe(1);
  });
});

describe("obterImpactoDoDoador: permissão", () => {
  it("só o próprio doador recebe os dados", async () => {
    await registrar(CARLOS, CAMPANHA_BH, "2026-11-05");

    expect(await obterImpactoDoDoador(CARLOS, null, agora)).toBeNull();
    expect(await obterImpactoDoDoador(CARLOS, { _id: MARIA, perfil: PERFIL.DOADOR }, agora)).toBeNull();
    expect(await obterImpactoDoDoador(CARLOS, { _id: ID_BH, perfil: PERFIL.HEMOCENTRO }, agora)).toBeNull();
    expect(await obterImpactoDoDoador(undefined, usuarioCarlos, agora)).toBeNull();
  });

  it("doador que não existe no banco devolve null", async () => {
    const fantasma = "65f1a2b3c4e5f6a7b8c9dfff";

    expect(await obterImpactoDoDoador(fantasma, { _id: fantasma, perfil: PERFIL.DOADOR }, agora)).toBeNull();
  });

  it("não devolve dados pessoais de ninguém", async () => {
    await registrar(CARLOS, CAMPANHA_BH, "2026-11-05");
    await registrar(MARIA, CAMPANHA_BH, "2026-11-02");

    const texto = JSON.stringify(await obterImpactoDoDoador(CARLOS, usuarioCarlos, agora));

    for (const segredo of ["Maria", "18374629509", "maria.souza", "senhaHash"]) {
      expect(texto).not.toContain(segredo);
    }
  });
});
