/** Erro lançado pelo adaptador quando o RESTHeart rejeita uma operação. */
export class ErroBanco extends Error {
  /** Cria um erro com o status HTTP e, se houver, o índice conflitante. */
  constructor(mensagem, status = 0, indice = null) {
    super(mensagem);
    this.name = "ErroBanco";
    this.status = status;
    this.indice = indice;
  }
}
