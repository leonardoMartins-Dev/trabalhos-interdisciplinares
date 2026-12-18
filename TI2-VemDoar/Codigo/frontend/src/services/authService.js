/**
 * ============================================================================
 * SERVICE DE AUTENTICAÇÃO  ·  Leonardo Martins  ·  RF 3 – Sistema de Login
 * ============================================================================
 *
 * O QUE ESTA SERVICE FAZ
 *   Confere e-mail e senha, localiza o perfil correspondente e devolve os dados
 *   públicos necessários para a sessão. O AuthProvider guarda essa sessão.
 *
 * CONTRATO DE autenticar({ email, senha, perfil })
 *   → { ok: true, usuario: { _id, nome, email, perfil } }
 *   → { ok: false, motivo: "credenciais" }              e-mail ou senha incorretos
 *   → { ok: false, motivo: "bloqueado", segundos }      tentativas demais
 *   → { ok: false, motivo: "cadastro-incompleto" }       conta sem perfil associado
 *
 * SEGURANÇA
 *   - A mensagem de credenciais não revela se o e-mail existe.
 *   - O navegador bloqueia cinco tentativas incorretas por 30 segundos.
 *   - No banco em memória, bcrypt compara a senha com o hash da conta ou com um
 *     hash fictício quando o e-mail não existe, mantendo tempos de resposta próximos.
 *   - No RESTHeart, o servidor confere o bcrypt e também bloqueia tentativas em excesso.
 *   - A sessão contém apenas _id, nome, email e perfil; nunca inclui senha.
 *
 * COMO FUNCIONA COM O RESTHEART
 *   O login faz dois passos. Primeiro, GET /campanhas com Basic verifica a senha e
 *   permite que o bloqueio do servidor conte as tentativas. Depois, POST /token obtém
 *   o JWT. Essa verificação prévia é necessária porque falhas em /token não contam
 *   para o bloqueio do RESTHeart.
 *
 *   O token fica no sessionStorage junto com os dados públicos do usuário. Um pedido
 *   que recebe 401 apaga o token e emite "vemdoar:sessao-expirada". Ao sair, o app
 *   apaga o token local e solicita DELETE /token, mas o JWT não é invalidado no servidor:
 *   ele continua válido até expirar, em 60 minutos.
 */
import { COLECAO, PERFIL } from "../constants/enums";
import { normalizarEmail } from "../utils/validacoes";
import db from "./db";

export const MAX_TENTATIVAS = 5;
export const BLOQUEIO_SEGUNDOS = 30;

const tentativas = new Map();
const chaveTentativa = (perfil, email) => `${perfil}:${email}`;

function segundosDeBloqueio(chave, agora) {
  const registro = tentativas.get(chave);
  if (!registro?.bloqueadoAte) {
    return 0;
  }
  if (agora >= registro.bloqueadoAte) {
    tentativas.delete(chave);
    return 0;
  }
  return Math.ceil((registro.bloqueadoAte - agora) / 1000);
}

function registrarFalha(chave, agora) {
  const falhas = (tentativas.get(chave)?.falhas ?? 0) + 1;
  const bloqueadoAte = falhas >= MAX_TENTATIVAS
    ? agora + BLOQUEIO_SEGUNDOS * 1000
    : null;
  tentativas.set(chave, { falhas, bloqueadoAte });
  return bloqueadoAte ? BLOQUEIO_SEGUNDOS : 0;
}

/** Limpa o contador local de tentativas, principalmente nos testes. */
export function limparTentativas() {
  tentativas.clear();
}

/** Confere as credenciais e monta o usuário público do perfil autenticado. */
export async function autenticar({ email, senha, perfil = PERFIL.DOADOR }) {
  if (![PERFIL.DOADOR, PERFIL.HEMOCENTRO].includes(perfil)) {
    return { ok: false, motivo: "credenciais" };
  }

  const emailNormalizado = normalizarEmail(email);
  const chave = chaveTentativa(perfil, emailNormalizado);
  const restante = segundosDeBloqueio(chave, Date.now());
  if (restante > 0) {
    return { ok: false, motivo: "bloqueado", segundos: restante };
  }

  const resultado = await db.entrar(emailNormalizado, senha);
  if (!resultado.ok) {
    if (resultado.motivo === "bloqueado") {
      return resultado;
    }
    const segundos = registrarFalha(chave, Date.now());
    if (segundos > 0) {
      return { ok: false, motivo: "bloqueado", segundos };
    }
    return { ok: false, motivo: "credenciais" };
  }

  if (resultado.conta.papel !== perfil) {
    await db.sair();
    const segundos = registrarFalha(chave, Date.now());
    if (segundos > 0) {
      return { ok: false, motivo: "bloqueado", segundos };
    }
    return { ok: false, motivo: "credenciais" };
  }

  tentativas.delete(chave);
  const colecao = perfil === PERFIL.DOADOR ? COLECAO.DOADORES : COLECAO.HEMOCENTROS;
  const documento = await db.findOne(colecao, { _id: resultado.conta.perfilId });
  if (!documento) {
    await db.sair();
    return { ok: false, motivo: "cadastro-incompleto" };
  }

  return {
    ok: true,
    usuario: {
      _id: resultado.conta.perfilId,
      nome: documento.nome,
      email: resultado.conta.email,
      perfil,
    },
  };
}
