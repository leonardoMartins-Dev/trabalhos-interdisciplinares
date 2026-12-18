/** Gera um identificador hexadecimal de 24 caracteres compatível com ObjectId. */
export function gerarObjectId() {
  const segundos = Math.floor(Date.now() / 1000).toString(16).padStart(8, "0");
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const aleatorio = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return segundos + aleatorio;
}
