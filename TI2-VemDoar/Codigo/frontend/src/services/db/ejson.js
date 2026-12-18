const ID_HEXADECIMAL = /^[\da-f]{24}$/i;
const DATA_ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;

/** Copia o valor e converte identificadores e datas para a forma EJSON do RESTHeart. */
export function paraEJSON(valor, chave) {
  if (typeof valor === "string") {
    if (chave === "_id" && ID_HEXADECIMAL.test(valor)) {
      return { $oid: valor };
    }
    if (DATA_ISO.test(valor)) {
      return { $date: valor };
    }
    return valor;
  }
  if (Array.isArray(valor)) {
    return valor.map((item) => paraEJSON(item));
  }
  if (valor && typeof valor === "object") {
    const pares = Object.entries(valor).map(([nome, item]) => [
      nome,
      paraEJSON(item, nome),
    ]);
    return Object.fromEntries(pares);
  }
  return valor;
}

/** Copia o valor, converte EJSON para texto e remove metadados _etag. */
export function deEJSON(valor) {
  if (Array.isArray(valor)) {
    return valor.map((item) => deEJSON(item));
  }
  if (valor && typeof valor === "object") {
    const chaves = Object.keys(valor);
    if (chaves.length === 1 && typeof valor.$oid === "string") {
      return valor.$oid;
    }
    if (chaves.length === 1 && Object.hasOwn(valor, "$date")) {
      const data = valor.$date;
      const milissegundos = data && typeof data === "object" && "$numberLong" in data
        ? Number(data.$numberLong)
        : data;
      return new Date(milissegundos).toISOString();
    }
    const pares = Object.entries(valor)
      .filter(([chave]) => chave !== "_etag")
      .map(([chave, item]) => [chave, deEJSON(item)]);
    return Object.fromEntries(pares);
  }
  return valor;
}
