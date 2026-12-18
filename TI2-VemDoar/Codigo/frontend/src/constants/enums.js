
// Valores fixos (enums) da "Documentação de Estrutura de Dados — Banco de Dados MongoDB".
// No banco eles são salvos como String, exatamente com estes nomes.
// Use sempre estas constantes em vez de digitar o texto.

export const TIPO_SANGUINEO = Object.freeze({
  A_POSITIVO: "A_POSITIVO",
  A_NEGATIVO: "A_NEGATIVO",
  B_POSITIVO: "B_POSITIVO",
  B_NEGATIVO: "B_NEGATIVO",
  AB_POSITIVO: "AB_POSITIVO",
  AB_NEGATIVO: "AB_NEGATIVO",
  O_POSITIVO: "O_POSITIVO",
  O_NEGATIVO: "O_NEGATIVO",
  DESCONHECIDO: "DESCONHECIDO",
});

export const TIPOS_SANGUINEOS = Object.freeze([
  { valor: TIPO_SANGUINEO.A_POSITIVO, grupo: "A", fator: "+", rotulo: "A+", falado: "A positivo" },
  { valor: TIPO_SANGUINEO.A_NEGATIVO, grupo: "A", fator: "−", rotulo: "A−", falado: "A negativo" },
  { valor: TIPO_SANGUINEO.B_POSITIVO, grupo: "B", fator: "+", rotulo: "B+", falado: "B positivo" },
  { valor: TIPO_SANGUINEO.B_NEGATIVO, grupo: "B", fator: "−", rotulo: "B−", falado: "B negativo" },
  { valor: TIPO_SANGUINEO.AB_POSITIVO, grupo: "AB", fator: "+", rotulo: "AB+", falado: "AB positivo" },
  { valor: TIPO_SANGUINEO.AB_NEGATIVO, grupo: "AB", fator: "−", rotulo: "AB−", falado: "AB negativo" },
  { valor: TIPO_SANGUINEO.O_POSITIVO, grupo: "O", fator: "+", rotulo: "O+", falado: "O positivo" },
  { valor: TIPO_SANGUINEO.O_NEGATIVO, grupo: "O", fator: "−", rotulo: "O−", falado: "O negativo" },
  { valor: TIPO_SANGUINEO.DESCONHECIDO, grupo: null, fator: null, rotulo: "Não sei", falado: "Não sei" },
]);

export const rotuloTipoSanguineo = (valor) =>
  TIPOS_SANGUINEOS.find((tipo) => tipo.valor === valor)?.rotulo ?? null;

export const RANK_DOADOR = Object.freeze({
  INICIANTE: "INICIANTE",
  PRATA: "PRATA",
  OURO: "OURO",
  PLATINA: "PLATINA",
  DIAMANTE: "DIAMANTE",
  VETERANO: "VETERANO",
});

export const ROTULO_RANK = Object.freeze({
  INICIANTE: "Iniciante",
  PRATA: "Prata",
  OURO: "Ouro",
  PLATINA: "Platina",
  DIAMANTE: "Diamante",
  VETERANO: "Veterano",
});

// Sexo do doador (Sprint 3, artefato 4). Opcional: quem escolhe "Prefiro não informar" fica sem o
// campo. Só serve para o intervalo entre doações (utils/proximaDoacao.js).
export const SEXO = Object.freeze({
  MASCULINO: "MASCULINO",
  FEMININO: "FEMININO",
});

export const ROTULO_SEXO = Object.freeze({
  MASCULINO: "Masculino",
  FEMININO: "Feminino",
});

export const STATUS_AGENDAMENTO = Object.freeze({
  PENDENTE: "PENDENTE",
  CONFIRMADO: "CONFIRMADO",
  CANCELADO: "CANCELADO",
  CONCLUIDO: "CONCLUIDO",
});

// Interações do doador com uma campanha, utilizadas no painel do hemocentro.
export const TIPO_INTERACAO = Object.freeze({
  VISUALIZACAO: "VISUALIZACAO",
  INTERESSE: "INTERESSE",
});

export const RESULTADO_PRE_TRIAGEM = Object.freeze({
  POSSIVELMENTE_APTO: "POSSIVELMENTE_APTO",
  INAPTO: "INAPTO",
});

export const CARGO_FUNCIONARIO = Object.freeze({
  ENFERMEIRO: "ENFERMEIRO",
  FUNCIONARIO: "FUNCIONARIO",
});

// Tipos de notificação do doador (Gabriel Mota, Sprint 3, artefato 2). Não são salvos no banco:
// as notificações são calculadas a cada abertura (services/notificacaoService.js).
export const TIPO_NOTIFICACAO = Object.freeze({
  LEMBRETE_AGENDAMENTO: "LEMBRETE_AGENDAMENTO",
  CAMPANHA_URGENTE: "CAMPANHA_URGENTE",
  PROXIMA_DOACAO: "PROXIMA_DOACAO",
  PODE_DOAR: "PODE_DOAR",
});

// Como o cargo aparece na tela (Dados e equipe, Sprint 3)
export const ROTULO_CARGO = Object.freeze({
  [CARGO_FUNCIONARIO.ENFERMEIRO]: "Enfermeiro(a)",
  [CARGO_FUNCIONARIO.FUNCIONARIO]: "Funcionário(a)",
});

// Quem está entrando no sistema. Não é salvo no banco: só existe na sessão.
export const PERFIL = Object.freeze({
  DOADOR: "doador",
  HEMOCENTRO: "hemocentro",
});

// Nomes das coleções do MongoDB.
export const COLECAO = Object.freeze({
  DOADORES: "doadores",
  HEMOCENTROS: "hemocentros",
  CAMPANHAS: "campanhas",
  HORARIOS_DISPONIVEIS: "horariosDisponiveis",
  AGENDAMENTOS: "agendamentos",
  PRE_TRIAGENS: "preTriagens",
  INTERACOES_CAMPANHA: "interacoesCampanha",
});
