import { COLECAO, PERFIL, RESULTADO_PRE_TRIAGEM } from "../constants/enums";
import db from "./db";
import { atualizarPerfil } from "./doadorService";

const FALHAS = {
  login: "Entre como doador para salvar a pré-triagem.",
  resultado: "Resultado da pré-triagem inválido.",
  doador: "Não encontramos o seu cadastro.",
  peso: "Não foi possível atualizar o seu peso no perfil.",
};

const responderErro = (motivo) => ({
  ok: false,
  motivo,
  erros: { geral: FALHAS[motivo] },
});

export async function salvarResultado(usuario, { resultado, pesoMenor50kg } = {}, agora = new Date()) {
  if (usuario?.perfil !== PERFIL.DOADOR) return responderErro("login");

  if (!Object.values(RESULTADO_PRE_TRIAGEM).includes(resultado)) {
    return responderErro("resultado");
  }

  const doador = await db.findOne(COLECAO.DOADORES, { _id: usuario._id });
  if (!doador) return responderErro("doador");

  if (typeof pesoMenor50kg === "boolean" && pesoMenor50kg !== doador.pesoMenor50kg) {
    const atualizado = await atualizarPerfil(usuario._id, { pesoMenor50kg }, usuario);
    if (!atualizado.ok) return responderErro("peso");
  }

  const preTriagem = await db.insertOne(COLECAO.PRE_TRIAGENS, {
    doadorId: usuario._id,
    data: agora.toISOString(),
    resultado,
  });

  return { ok: true, preTriagem };
}
