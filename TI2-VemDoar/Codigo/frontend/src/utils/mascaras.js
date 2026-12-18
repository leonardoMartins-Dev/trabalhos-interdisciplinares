// Máscaras aplicadas enquanto o usuário digita.
// Elas só mudam o que aparece no campo; o que vai para o banco é tratado na service.

export const somenteDigitos = (valor = "") => valor.replace(/\D/g, "");

// 000.000.000-00
export function formatarCpf(valor) {
  return somenteDigitos(valor)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

export function formatarCnpj(valor = "") {
  return valor
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 14)
    .replace(/^(\w{2})(\w)/, "$1.$2")
    .replace(/^(\w{2})\.(\w{3})(\w)/, "$1.$2.$3")
    .replace(/\.(\w{3})(\w)/, ".$1/$2")
    .replace(/(\w{4})(\w)/, "$1-$2");
}

// (00) 00000-0000 (celular) ou (00) 0000-0000 (fixo). Vai ajustando enquanto digita.
export function formatarTelefone(valor) {
  const digitos = somenteDigitos(valor).slice(0, 11);
  if (digitos.length === 0) return "";
  if (digitos.length <= 2) return `(${digitos}`;
  const miolo = digitos.length > 10 ? 7 : 6;
  const inicio = digitos.slice(2, miolo);
  const fim = digitos.slice(miolo);
  return `(${digitos.slice(0, 2)}) ${inicio}${fim ? `-${fim}` : ""}`;
}

// DD/MM/AAAA
export function formatarData(valor) {
  return somenteDigitos(valor)
    .slice(0, 8)
    .replace(/(\d{2})(\d)/, "$1/$2")
    .replace(/(\d{2})(\d)/, "$1/$2");
}

// Campos de data e hora (<input type="datetime-local">, telas de campanha).
// O navegador usa "2026-10-26T15:00" no fuso de quem está usando; o banco guarda em ISO/UTC
// ("2026-10-26T18:00:00.000Z"). Estas duas funções fazem a ida e a volta.
const doisDigitos = (numero) => String(numero).padStart(2, "0");

/** "2026-10-26T18:00:00.000Z" → "2026-10-26T15:00" (no horário local). Vazio se a data for inválida. */
export function isoParaDataHoraLocal(iso) {
  const data = new Date(iso ?? "");
  if (Number.isNaN(data.getTime())) return "";
  return (
    `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}` +
    `T${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}`
  );
}

/** "2026-10-26T15:00" (horário local) → "2026-10-26T18:00:00.000Z". null se estiver vazio ou inválido. */
export function dataHoraLocalParaIso(valor) {
  if (!valor) return null;
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data.toISOString();
}
