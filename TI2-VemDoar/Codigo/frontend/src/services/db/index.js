// Ponto único de acesso ao banco. As services importam daqui:
//
//     import db from "./db";
//     const doador = await db.findOne(COLECAO.DOADORES, { email });
//
// Qual banco é usado depende de VITE_FONTE_DADOS no .env:
//   "memoria"   → ./memoriaDb.js   (Sprint 1, padrão)
//   "restheart" → ./restheartDb.js (MongoDB; siga o passo a passo dentro dele)

import CONFIG from "../../config/env";
import * as memoriaDb from "./memoriaDb";
import * as restheartDb from "./restheartDb";

const db = import.meta.env.MODE !== "test" && CONFIG.FONTE_DADOS === "restheart"
  ? restheartDb
  : memoriaDb;

export default db;
