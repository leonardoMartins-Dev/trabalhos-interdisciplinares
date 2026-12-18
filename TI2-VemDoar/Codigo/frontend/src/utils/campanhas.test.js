import { describe, expect, it } from "vitest";
import { PERFIL } from "../constants/enums";
import {
  apareceNaLista,
  contarFiltrosAtivos,
  descreverCampanha,
  descreverPrazo,
  FILTROS_VAZIOS,
  filtrarCampanhas,
  ordenarCampanhas,
  podeEditarCampanha,
  podeVerCampanha,
  prioridadePorHoras,
  statusDaCampanha,
  tituloDaCampanha,
} from "./campanhas";

const AGORA = new Date("2026-10-25T12:00:00.000Z");
const emHoras = (horas) => new Date(AGORA.getTime() + horas * 36e5).toISOString();

const campanha = (inicioEmHoras, terminoEmHoras, extra = {}) => ({
  _id: `c${inicioEmHoras}_${terminoEmHoras}`,
  hemocentroId: "h1",
  dataInicio: emHoras(inicioEmHoras),
  dataTermino: emHoras(terminoEmHoras),
  tiposSanguineosAceitos: ["O_NEGATIVO"],
  ...extra,
});

describe("statusDaCampanha", () => {
  it("separa agendada, ativa e encerrada", () => {
    expect(statusDaCampanha(campanha(5, 50), AGORA)).toBe("AGENDADA");
    expect(statusDaCampanha(campanha(-5, 50), AGORA)).toBe("ATIVA");
    expect(statusDaCampanha(campanha(-50, -1), AGORA)).toBe("ENCERRADA");
  });

  it("a campanha acaba no instante do término", () => {
    expect(statusDaCampanha(campanha(-50, 0), AGORA)).toBe("ENCERRADA");
  });
});

describe("prioridadePorHoras", () => {
  it("fica mais urgente quanto menos tempo falta", () => {
    expect(prioridadePorHoras(48)).toBe("CRITICA");
    expect(prioridadePorHoras(72)).toBe("CRITICA");
    expect(prioridadePorHoras(73)).toBe("ALTA");
    expect(prioridadePorHoras(168)).toBe("ALTA");
    expect(prioridadePorHoras(169)).toBe("MEDIA");
  });
});

describe("descreverPrazo", () => {
  it("campanha ativa: horas até 48, depois dias", () => {
    expect(descreverPrazo(campanha(-5, 48), AGORA)).toEqual({ rotulo: "Prazo", valor: "48 horas" });
    expect(descreverPrazo(campanha(-5, 1), AGORA)).toEqual({ rotulo: "Prazo", valor: "1 hora" });
    expect(descreverPrazo(campanha(-5, 120), AGORA)).toEqual({ rotulo: "Prazo", valor: "5 dias" });
  });

  it("campanha agendada diz quando começa; encerrada diz quando acabou", () => {
    expect(descreverPrazo(campanha(72, 200), AGORA)).toEqual({ rotulo: "Começa em", valor: "3 dias" });
    expect(descreverPrazo(campanha(-100, -24), AGORA)).toEqual({
      rotulo: "Encerrada em",
      valor: "24/10/2026",
    });
  });
});

describe("descreverCampanha", () => {
  it("só campanha ativa tem prioridade", () => {
    expect(descreverCampanha(campanha(-5, 48), AGORA).prioridade).toBe("CRITICA");
    expect(descreverCampanha(campanha(5, 48), AGORA).prioridade).toBeNull();
    expect(descreverCampanha(campanha(-50, -1), AGORA).prioridade).toBeNull();
  });

  it("não perde os campos do banco", () => {
    const original = campanha(-5, 48, { descricao: "Texto" });
    expect(descreverCampanha(original, AGORA)).toMatchObject(original);
  });
});

describe("tituloDaCampanha", () => {
  it("usa o nome da campanha quando existe", () => {
    expect(tituloDaCampanha({ nomeCampanha: "  Doe sangue  " })).toBe("Doe sangue");
  });

  it("monta o título pelos tipos quando a campanha não tem nome", () => {
    expect(tituloDaCampanha({ tiposSanguineosAceitos: ["O_NEGATIVO", "A_POSITIVO"] })).toBe(
      "Campanha de doação de sangue O−, A+"
    );
    expect(tituloDaCampanha({})).toBe("Campanha de doação de sangue");
  });
});

describe("ordenarCampanhas", () => {
  const descrever = (c) => descreverCampanha(c, AGORA);

  it("ativas por prioridade, depois agendadas, depois encerradas", () => {
    const media = descrever(campanha(-5, 400, { _id: "media" }));
    const critica = descrever(campanha(-5, 24, { _id: "critica" }));
    const alta = descrever(campanha(-5, 100, { _id: "alta" }));
    const agendada = descrever(campanha(10, 100, { _id: "agendada" }));
    const encerrada = descrever(campanha(-100, -10, { _id: "encerrada" }));

    const ordem = ordenarCampanhas([encerrada, media, agendada, alta, critica]).map((c) => c._id);
    expect(ordem).toEqual(["critica", "alta", "media", "agendada", "encerrada"]);
  });

  it("na mesma prioridade, a mais perto vem primeiro e a sem distância vai por último", () => {
    const longe = descrever(campanha(-5, 24, { _id: "longe" }));
    const perto = descrever(campanha(-5, 30, { _id: "perto" }));
    const semDistancia = descrever(campanha(-5, 20, { _id: "sem" }));

    const ordem = ordenarCampanhas([semDistancia, longe, perto], { longe: 12, perto: 1.5 }).map(
      (c) => c._id
    );
    expect(ordem).toEqual(["perto", "longe", "sem"]);
  });

  it("a prioridade vale mais que a distância", () => {
    const criticaLonge = descrever(campanha(-5, 24, { _id: "criticaLonge" }));
    const mediaPerto = descrever(campanha(-5, 400, { _id: "mediaPerto" }));

    const ordem = ordenarCampanhas([mediaPerto, criticaLonge], { criticaLonge: 40, mediaPerto: 0.5 });
    expect(ordem.map((c) => c._id)).toEqual(["criticaLonge", "mediaPerto"]);
  });

  it("não altera a lista recebida", () => {
    const lista = [descrever(campanha(-5, 400)), descrever(campanha(-5, 24))];
    const copia = [...lista];
    ordenarCampanhas(lista);
    expect(lista).toEqual(copia);
  });
});

describe("quem vê o quê", () => {
  const doador = { _id: "d1", perfil: PERFIL.DOADOR };
  const dono = { _id: "h1", perfil: PERFIL.HEMOCENTRO };
  const outroHemocentro = { _id: "h2", perfil: PERFIL.HEMOCENTRO };
  const ativa = descreverCampanha(campanha(-5, 48), AGORA);
  const encerrada = descreverCampanha(campanha(-100, -10), AGORA);

  it("doador vê só as ativas na lista, mas abre qualquer campanha pelo link", () => {
    expect(apareceNaLista(ativa, doador)).toBe(true);
    expect(apareceNaLista(encerrada, doador)).toBe(false);
    expect(podeVerCampanha(encerrada, doador)).toBe(true);
  });

  it("hemocentro vê todas as suas (histórico) e nenhuma de outro hemocentro", () => {
    expect(apareceNaLista(ativa, dono)).toBe(true);
    expect(apareceNaLista(encerrada, dono)).toBe(true);
    expect(apareceNaLista(ativa, outroHemocentro)).toBe(false);
    expect(podeVerCampanha(ativa, outroHemocentro)).toBe(false);
  });

  it("sem login não vê nada", () => {
    expect(apareceNaLista(ativa, null)).toBe(false);
    expect(podeVerCampanha(ativa, null)).toBe(false);
  });
});

describe("podeEditarCampanha (editar e excluir)", () => {
  const ativa = descreverCampanha(campanha(-5, 48), AGORA);

  it("só o hemocentro dono", () => {
    expect(podeEditarCampanha(ativa, { _id: "h1", perfil: PERFIL.HEMOCENTRO })).toBe(true);
    expect(podeEditarCampanha(ativa, { _id: "h2", perfil: PERFIL.HEMOCENTRO })).toBe(false);
    // doador com o mesmo _id do hemocentro não passa: o perfil também conta
    expect(podeEditarCampanha(ativa, { _id: "h1", perfil: PERFIL.DOADOR })).toBe(false);
    expect(podeEditarCampanha(ativa, null)).toBe(false);
    expect(podeEditarCampanha(null, { _id: "h1", perfil: PERFIL.HEMOCENTRO })).toBe(false);
  });
});

describe("filtrarCampanhas", () => {
  const lista = [
    descreverCampanha(campanha(-5, 24, { _id: "critica-on", tiposSanguineosAceitos: ["O_NEGATIVO"] }), AGORA),
    descreverCampanha(campanha(-5, 100, { _id: "alta-an", tiposSanguineosAceitos: ["A_NEGATIVO", "B_NEGATIVO"] }), AGORA),
    descreverCampanha(campanha(-5, 400, { _id: "media-op", tiposSanguineosAceitos: ["O_POSITIVO"] }), AGORA),
    descreverCampanha(campanha(10, 400, { _id: "agendada-on", tiposSanguineosAceitos: ["O_NEGATIVO"] }), AGORA),
    descreverCampanha(campanha(-100, -10, { _id: "encerrada-ap", tiposSanguineosAceitos: ["A_POSITIVO"] }), AGORA),
  ];
  const ids = (resultado) => resultado.map((c) => c._id);

  it("sem filtro devolve tudo, na mesma ordem", () => {
    expect(ids(filtrarCampanhas(lista))).toEqual(ids(lista));
    expect(ids(filtrarCampanhas(lista, FILTROS_VAZIOS))).toEqual(ids(lista));
  });

  it("tipos: passa a campanha que aceita QUALQUER um dos marcados", () => {
    expect(ids(filtrarCampanhas(lista, { tipos: ["O_NEGATIVO"] }))).toEqual(["critica-on", "agendada-on"]);
    expect(ids(filtrarCampanhas(lista, { tipos: ["B_NEGATIVO", "O_POSITIVO"] }))).toEqual(["alta-an", "media-op"]);
  });

  it("prioridade e status", () => {
    expect(ids(filtrarCampanhas(lista, { prioridades: ["CRITICA", "MEDIA"] }))).toEqual(["critica-on", "media-op"]);
    expect(ids(filtrarCampanhas(lista, { status: ["AGENDADA", "ENCERRADA"] }))).toEqual([
      "agendada-on",
      "encerrada-ap",
    ]);
  });

  it("grupos diferentes se somam (tipo E prioridade)", () => {
    expect(ids(filtrarCampanhas(lista, { tipos: ["O_NEGATIVO"], prioridades: ["CRITICA"] }))).toEqual([
      "critica-on",
    ]);
    expect(filtrarCampanhas(lista, { tipos: ["A_POSITIVO"], status: ["ATIVA"] })).toEqual([]);
  });

  it("não altera a lista recebida", () => {
    const copia = [...lista];
    filtrarCampanhas(lista, { tipos: ["O_NEGATIVO"] });
    expect(lista).toEqual(copia);
  });
});

describe("contarFiltrosAtivos", () => {
  it("soma as opções marcadas de todos os grupos", () => {
    expect(contarFiltrosAtivos(FILTROS_VAZIOS)).toBe(0);
    expect(contarFiltrosAtivos({ tipos: ["O_NEGATIVO", "A_NEGATIVO"], prioridades: ["CRITICA"], status: [] })).toBe(3);
  });
});
