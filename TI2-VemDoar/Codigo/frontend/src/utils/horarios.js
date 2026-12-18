// Regras dos horários de atendimento (tela "Horários de atendimento", Gabriel Mota).
// Funções puras: recebem textos ("2026-10-28", "08:00") e não mexem em nada.
//
// O dia circula como "AAAA-MM-DD" (o valor do <input type="date">) e vai para o banco à
// meia-noite UTC, como dataNascimento: "2026-10-28T00:00:00.000Z". As contas de dia são todas em
// UTC, então o fuso de quem usa não troca o dia salvo.

export const DURACOES_ATENDIMENTO = Object.freeze([15, 30, 60]);

const doisDigitos = (numero) => String(numero).padStart(2, "0");

// "08:30" → 510. null se não for uma hora que existe.
function horaEmMinutos(hora) {
  const partes = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hora ?? "");
  return partes ? Number(partes[1]) * 60 + Number(partes[2]) : null;
}

const minutosEmHora = (minutos) => `${doisDigitos(Math.floor(minutos / 60))}:${doisDigitos(minutos % 60)}`;

export const horaValida = (hora) => horaEmMinutos(hora) !== null;

/** "2026-10-28" → "2026-10-28T00:00:00.000Z". null se o dia não existir (ex.: 2026-02-31). */
export function diaParaIso(dia) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia ?? "")) return null;
  const data = new Date(`${dia}T00:00:00.000Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(dia) ? data.toISOString() : null;
}

/** Hoje como "AAAA-MM-DD", no fuso de quem está usando. */
export function diaDeHoje(agora = new Date()) {
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
}

/** somarDias("2026-10-31", 1) → "2026-11-01" */
export function somarDias(dia, quantidade) {
  const data = new Date(`${dia}T00:00:00.000Z`);
  data.setUTCDate(data.getUTCDate() + quantidade);
  return data.toISOString().slice(0, 10);
}

/** "2026-10-28" → "quarta, 28/10/2026" */
export function formatarDia(dia) {
  const data = new Date(`${dia}T00:00:00.000Z`);
  const semana = data.toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" }).replace("-feira", "");
  return `${semana}, ${data.toLocaleDateString("pt-BR", { timeZone: "UTC" })}`;
}

/**
 * Divide o intervalo em horários da duração escolhida. O que sobra no fim e não completa um
 * atendimento fica de fora: de 08:00 às 08:45, com 30 minutos, sai só 08:00 – 08:30.
 *
 * @returns {{ data: string, horaInicio: string, horaTermino: string }[]}  vazio se os dados não
 *   formarem nenhum horário
 */
export function gerarHorarios(dia, das, ate, duracao) {
  const data = diaParaIso(dia);
  const inicio = horaEmMinutos(das);
  const fim = horaEmMinutos(ate);
  if (!data || inicio === null || fim === null || !DURACOES_ATENDIMENTO.includes(duracao)) return [];

  const horarios = [];
  for (let minuto = inicio; minuto + duracao <= fim; minuto += duracao) {
    horarios.push({
      data,
      horaInicio: minutosEmHora(minuto),
      horaTermino: minutosEmHora(minuto + duracao),
    });
  }
  return horarios;
}

// "HH:mm" sempre com dois dígitos: comparar os textos dá o mesmo resultado que comparar as horas.
// Um horário que termina às 09:00 não se sobrepõe a outro que começa às 09:00.
export const horariosSeSobrepoem = (a, b) => a.horaInicio < b.horaTermino && b.horaInicio < a.horaTermino;

export const ordenarHorarios = (horarios) =>
  [...horarios].sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));

/** "08:00 – 08:30" */
export const rotuloHorario = ({ horaInicio, horaTermino }) => `${horaInicio} – ${horaTermino}`;

/** "Maria Fernanda Souza" → "Maria F. Souza" (a lista do dia não precisa do nome inteiro). */
export function abreviarNome(nome = "") {
  const partes = nome.trim().split(/\s+/);
  if (partes.length < 3) return partes.join(" ");
  const meio = partes.slice(1, -1).map((parte) => `${parte.charAt(0).toUpperCase()}.`);
  return [partes[0], ...meio, partes.at(-1)].join(" ");
}
