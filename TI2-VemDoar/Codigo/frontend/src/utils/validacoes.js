// Regras de validação do cadastro e do login.
// O formulário usa estas funções para mostrar o erro embaixo de cada campo, e a
// service usa as mesmas funções antes de salvar (assim como um back-end faria).
// Quando o projeto tiver back-end de verdade, as regras continuam valendo do lado
// do servidor; aqui no front elas servem para dar resposta rápida ao usuário.

import { CARGO_FUNCIONARIO, SEXO, TIPO_SANGUINEO } from "../constants/enums";
import { DURACOES_ATENDIMENTO, diaDeHoje, diaParaIso, gerarHorarios, horaValida } from "./horarios";
import { somenteDigitos } from "./mascaras";

// Público-alvo do planejamento da Sprint 1
export const IDADE_MINIMA = 16;
export const IDADE_MAXIMA = 69;
export const IDADE_MAIORIDADE = 18;
export const SENHA_TAMANHO_MINIMO = 8;

// E-mail é o login: sempre comparado sem espaços e em minúsculas
export const normalizarEmail = (email = "") => email.trim().toLowerCase();

// Remove espaços repetidos: "  Maria   da Silva " → "Maria da Silva"
export const normalizarNome = (nome = "") => nome.trim().replace(/\s+/g, " ");

export function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizarEmail(email));
}

// Pelo menos duas palavras com letras (nome e sobrenome)
export function nomeCompletoValido(nome) {
  const partes = normalizarNome(nome).split(" ");
  return partes.length >= 2 && partes.every((parte) => /\p{L}/u.test(parte));
}

/**
 * Confere os dois dígitos verificadores do CPF.
 * Aceita com ou sem máscara: "529.982.247-25" ou "52998224725".
 */
export function cpfValido(cpf) {
  const digitos = somenteDigitos(cpf);

  // 11 números, e não todos iguais (111.111.111-11 passa na conta, mas não existe)
  if (digitos.length !== 11 || /^(\d)\1{10}$/.test(digitos)) {
    return false;
  }

  const calcularDigito = (quantidade) => {
    let soma = 0;
    for (let i = 0; i < quantidade; i++) {
      soma += Number(digitos[i]) * (quantidade + 1 - i);
    }
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return calcularDigito(9) === Number(digitos[9]) && calcularDigito(10) === Number(digitos[10]);
}

/**
 * Converte "21/03/1998" em Date (meia-noite UTC, como no exemplo da documentação:
 * "1998-03-21T00:00:00.000Z"). Retorna null se a data não existir (ex.: 31/02).
 */
export function lerDataBR(texto = "") {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim());
  if (!partes) {
    return null;
  }

  const [, dia, mes, ano] = partes.map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));

  const existe =
    data.getUTCFullYear() === ano && data.getUTCMonth() === mes - 1 && data.getUTCDate() === dia;

  return existe && ano >= 1900 ? data : null;
}

// Idade completa na data de hoje
export function calcularIdade(nascimento, hoje = new Date()) {
  let idade = hoje.getFullYear() - nascimento.getUTCFullYear();
  const aindaNaoFezAniversario =
    hoje.getMonth() < nascimento.getUTCMonth() ||
    (hoje.getMonth() === nascimento.getUTCMonth() && hoje.getDate() < nascimento.getUTCDate());

  return aindaNaoFezAniversario ? idade - 1 : idade;
}

// ---------------------------------------------------------------------------
// Validação campo a campo do cadastro do doador.
// Cada função recebe o formulário inteiro e devolve a mensagem de erro ou null.
// ---------------------------------------------------------------------------
const REGRAS_CADASTRO = {
  nome: ({ nome }) => {
    if (!normalizarNome(nome)) return "Informe seu nome completo.";
    if (!nomeCompletoValido(nome)) return "Informe nome e sobrenome.";
    return null;
  },

  cpf: ({ cpf }) => {
    const digitos = somenteDigitos(cpf);
    if (!digitos) return "Informe seu CPF.";
    if (digitos.length < 11) return "O CPF tem 11 números.";
    if (!cpfValido(digitos)) return "Este CPF não é válido. Confira os números.";
    return null;
  },

  email: ({ email }) => {
    if (!normalizarEmail(email)) return "Informe seu e-mail.";
    if (!emailValido(email)) return "Informe um e-mail válido, como maria@email.com.";
    return null;
  },

  dataNascimento: ({ dataNascimento }, hoje = new Date()) => {
    if (!dataNascimento?.trim()) return "Informe sua data de nascimento.";

    const data = lerDataBR(dataNascimento);
    if (!data || data > hoje) return "Data inválida. Use o formato DD/MM/AAAA.";

    const idade = calcularIdade(data, hoje);
    if (idade < IDADE_MINIMA) return `É preciso ter pelo menos ${IDADE_MINIMA} anos para doar sangue.`;
    if (idade > IDADE_MAXIMA) return `O VemDoar atende doadores de ${IDADE_MINIMA} a ${IDADE_MAXIMA} anos.`;
    return null;
  },

  tipoSanguineo: ({ tipoSanguineo }) => {
    if (!tipoSanguineo) return "Escolha seu tipo sanguíneo ou “Não sei”.";
    if (!Object.values(TIPO_SANGUINEO).includes(tipoSanguineo)) return "Tipo sanguíneo inválido.";
    return null;
  },

  senha: ({ senha }) => {
    if (!senha) return "Crie uma senha.";
    if (senha.length < SENHA_TAMANHO_MINIMO) {
      return `A senha precisa ter pelo menos ${SENHA_TAMANHO_MINIMO} caracteres.`;
    }
    return null;
  },

  confirmarSenha: ({ senha, confirmarSenha }) => {
    if (!confirmarSenha) return "Repita a senha.";
    if (confirmarSenha !== senha) return "As senhas não são iguais.";
    return null;
  },
};

export const CAMPOS_CADASTRO = Object.keys(REGRAS_CADASTRO);

export function validarCampoCadastro(campo, dados, hoje) {
  return REGRAS_CADASTRO[campo]?.(dados, hoje) ?? null;
}

/**
 * Valida o formulário inteiro. Retorna { campo: "mensagem" } só com os campos com erro.
 * Objeto vazio = tudo certo.
 */
export function validarCadastroDoador(dados, hoje = new Date()) {
  const erros = {};
  for (const campo of CAMPOS_CADASTRO) {
    const erro = validarCampoCadastro(campo, dados, hoje);
    if (erro) erros[campo] = erro;
  }
  return erros;
}

// Aviso (não é erro): 16 e 17 anos podem doar, mas com autorização do responsável
export function avisoIdade(dataNascimento, hoje = new Date()) {
  const data = lerDataBR(dataNascimento);
  if (!data) return null;

  const idade = calcularIdade(data, hoje);
  return idade >= IDADE_MINIMA && idade < IDADE_MAIORIDADE
    ? "Menores de 18 anos precisam de autorização do responsável para doar."
    : null;
}

// ---------------------------------------------------------------------------
// Perfil do doador (Sprint 2). Só nome, telefone, peso e tipo sanguíneo podem mudar:
// e-mail, CPF, data de nascimento, senha, rank e qtdDoacoes nunca passam por aqui.
// ---------------------------------------------------------------------------

/** Telefone brasileiro com DDD: 10 dígitos (fixo) ou 11 (celular, que começa com 9). */
export function telefoneValido(telefone) {
  const digitos = somenteDigitos(telefone);
  if (!/^[1-9][1-9]\d{8,9}$/.test(digitos)) return false;
  return digitos.length === 10 || digitos[2] === "9";
}

/**
 * @param {object} dados  { nome, telefone, pesoMenor50kg, tipoSanguineo }
 * @param {object} atual  o doador como está salvo (decide o que ainda pode mudar)
 * Retorna { campo: "mensagem" } só com os campos com erro; objeto vazio = tudo certo.
 */
export function validarPerfil(dados, atual = {}) {
  const erros = {};

  const erroNome = REGRAS_CADASTRO.nome(dados);
  if (erroNome) erros.nome = erroNome;

  const telefone = dados.telefone ?? "";
  if (!somenteDigitos(telefone)) {
    // Quem já tem telefone salvo não pode apagar: o hemocentro precisa dele para confirmar
    if (atual.telefone) erros.telefone = "O hemocentro liga para este número. Informe o telefone com DDD.";
  } else if (!telefoneValido(telefone)) {
    erros.telefone = "Telefone inválido. Use DDD e número, como (31) 98765-4321.";
  }

  if (dados.pesoMenor50kg != null && typeof dados.pesoMenor50kg !== "boolean") {
    erros.pesoMenor50kg = "Escolha uma das opções de peso.";
  }

  // Sexo é opcional ("Prefiro não informar" = null): só serve para o intervalo entre doações
  if (dados.sexo != null && !Object.values(SEXO).includes(dados.sexo)) {
    erros.sexo = "Escolha uma das opções de sexo.";
  }

  const tipo = dados.tipoSanguineo;
  if (tipo !== undefined && tipo !== atual.tipoSanguineo) {
    if (atual.tipoSanguineo && atual.tipoSanguineo !== TIPO_SANGUINEO.DESCONHECIDO) {
      erros.tipoSanguineo = "O tipo sanguíneo já foi informado. Para trocar, fale com o hemocentro.";
    } else if (!Object.values(TIPO_SANGUINEO).includes(tipo)) {
      erros.tipoSanguineo = "Tipo sanguíneo inválido.";
    }
  }

  return erros;
}

export const limparCnpj = (valor = "") => valor.toUpperCase().replace(/[^A-Z0-9]/g, "");

export function cnpjValido(cnpj) {
  const limpo = limparCnpj(cnpj);
  if (!/^[A-Z0-9]{12}\d{2}$/.test(limpo) || /^(\w)\1{13}$/.test(limpo)) {
    return false;
  }

  const calcularDigito = (base) => {
    let soma = 0;
    let peso = 2;
    for (let i = base.length - 1; i >= 0; i--) {
      soma += (base.charCodeAt(i) - 48) * peso;
      peso = peso === 9 ? 2 : peso + 1;
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };

  const dv1 = calcularDigito(limpo.slice(0, 12));
  const dv2 = calcularDigito(limpo.slice(0, 12) + dv1);
  return limpo.endsWith(`${dv1}${dv2}`);
}

const REGRAS_CADASTRO_HEMOCENTRO = {
  nome: ({ nome }) => {
    const limpo = normalizarNome(nome);
    if (!limpo) return "Informe o nome do hemocentro.";
    if (limpo.length < 3) return "O nome está muito curto.";
    return null;
  },

  cnpj: ({ cnpj }) => {
    const limpo = limparCnpj(cnpj);
    if (!limpo) return "Informe o CNPJ.";
    if (limpo.length < 14) return "O CNPJ tem 14 caracteres.";
    if (!cnpjValido(limpo)) return "Este CNPJ não é válido. Confira os caracteres.";
    return null;
  },

  email: ({ email }) => {
    if (!normalizarEmail(email)) return "Informe o e-mail institucional.";
    if (!emailValido(email)) return "Informe um e-mail válido, como contato@hemocentro.org.";
    return null;
  },

  endereco: ({ endereco }) => {
    const limpo = normalizarNome(endereco);
    if (!limpo) return "Informe o endereço.";
    if (limpo.length < 8) return "Informe o endereço completo, com rua, número e bairro.";
    return null;
  },

  senha: REGRAS_CADASTRO.senha,
  confirmarSenha: REGRAS_CADASTRO.confirmarSenha,
};

export const CAMPOS_CADASTRO_HEMOCENTRO = Object.keys(REGRAS_CADASTRO_HEMOCENTRO);

export function validarCampoCadastroHemocentro(campo, dados) {
  return REGRAS_CADASTRO_HEMOCENTRO[campo]?.(dados) ?? null;
}

export function validarCadastroHemocentro(dados) {
  const erros = {};
  for (const campo of CAMPOS_CADASTRO_HEMOCENTRO) {
    const erro = validarCampoCadastroHemocentro(campo, dados);
    if (erro) erros[campo] = erro;
  }
  return erros;
}

// ---------------------------------------------------------------------------
// Dados e equipe do hemocentro (Sprint 3, artefato 7 · João Pedro).
// CNPJ e e-mail não mudam por aqui: só telefone, endereço e local de coleta.
// ---------------------------------------------------------------------------
export const LOCAL_COLETA_MINIMO = 3;
export const IDADE_MINIMA_FUNCIONARIO = 18;
export const REGISTRO_MINIMO = 4;

/** "  coren-mg   123456 " → "COREN-MG 123456". Usado para comparar e para salvar. */
export const normalizarRegistro = (registro = "") => normalizarNome(registro).toUpperCase();

const REGRAS_DADOS_HEMOCENTRO = {
  telefone: ({ telefone }) => {
    if (!somenteDigitos(telefone ?? "")) return "Informe o telefone com DDD. O doador vê este número.";
    if (!telefoneValido(telefone)) return "Telefone inválido. Use DDD e número, como (31) 3212-3456.";
    return null;
  },

  endereco: REGRAS_CADASTRO_HEMOCENTRO.endereco,

  localColeta: ({ localColeta }) => {
    const limpo = normalizarNome(localColeta);
    if (!limpo) return "Informe onde a coleta é feita, como \"Térreo - Sala de Coleta\".";
    if (limpo.length < LOCAL_COLETA_MINIMO) return "Descreva melhor o local de coleta.";
    return null;
  },
};

export const CAMPOS_DADOS_HEMOCENTRO = Object.keys(REGRAS_DADOS_HEMOCENTRO);

export function validarCampoDadosHemocentro(campo, dados) {
  return REGRAS_DADOS_HEMOCENTRO[campo]?.(dados) ?? null;
}

/**
 * @param {object} dados  { telefone, endereco, localColeta }
 * Retorna { campo: "mensagem" } só com os campos com erro; objeto vazio = tudo certo.
 */
export function validarDadosHemocentro(dados) {
  const erros = {};
  for (const campo of CAMPOS_DADOS_HEMOCENTRO) {
    const erro = validarCampoDadosHemocentro(campo, dados);
    if (erro) erros[campo] = erro;
  }
  return erros;
}

const REGRAS_FUNCIONARIO = {
  nome: ({ nome }) => {
    if (!normalizarNome(nome)) return "Informe o nome completo.";
    if (!nomeCompletoValido(nome)) return "Informe nome e sobrenome.";
    return null;
  },

  dataNascimento: ({ dataNascimento }, { hoje }) => {
    if (!dataNascimento?.trim()) return "Informe a data de nascimento.";
    const data = lerDataBR(dataNascimento);
    if (!data) return "Data inválida. Use o formato DD/MM/AAAA.";
    if (data > hoje) return "A data de nascimento não pode estar no futuro.";
    if (calcularIdade(data, hoje) < IDADE_MINIMA_FUNCIONARIO) {
      return `O funcionário precisa ter pelo menos ${IDADE_MINIMA_FUNCIONARIO} anos.`;
    }
    return null;
  },

  cargo: ({ cargo }) => {
    if (!cargo) return "Escolha o cargo.";
    if (!Object.values(CARGO_FUNCIONARIO).includes(cargo)) return "Cargo inválido.";
    return null;
  },

  registro: ({ registro, cargo }, { existentes }) => {
    const limpo = normalizarRegistro(registro);
    const enfermeiro = cargo === CARGO_FUNCIONARIO.ENFERMEIRO;
    if (!limpo) return enfermeiro ? "Informe o COREN do enfermeiro." : "Informe o registro ou a matrícula.";
    if (limpo.length < REGISTRO_MINIMO) return "O registro está muito curto.";
    if (enfermeiro && !limpo.startsWith("COREN")) {
      return "Para enfermeiro, informe o COREN, como COREN-MG 123456.";
    }
    if (existentes.some((funcionario) => normalizarRegistro(funcionario.registro) === limpo)) {
      return "Já existe um funcionário com este registro neste hemocentro.";
    }
    return null;
  },
};

export const CAMPOS_FUNCIONARIO = Object.keys(REGRAS_FUNCIONARIO);

export function validarCampoFuncionario(campo, dados, { existentes = [], hoje = new Date() } = {}) {
  return REGRAS_FUNCIONARIO[campo]?.(dados, { existentes, hoje }) ?? null;
}

/**
 * @param {object} dados  { nome, dataNascimento: "DD/MM/AAAA", registro, cargo }
 * @param {object} opcoes  { existentes: funcionários já cadastrados no hemocentro, hoje }
 * O registro não pode se repetir no mesmo hemocentro (sem diferenciar maiúsculas e espaços).
 */
export function validarFuncionario(dados, opcoes = {}) {
  const erros = {};
  for (const campo of CAMPOS_FUNCIONARIO) {
    const erro = validarCampoFuncionario(campo, dados, opcoes);
    if (erro) erros[campo] = erro;
  }
  return erros;
}

// ---------------------------------------------------------------------------
// Campanha: as mesmas regras valem para criar (Gabriel Mota) e editar (Gabriel Aguiar).
// As datas chegam como o <input type="datetime-local"> entrega ("2026-10-26T15:00") ou em ISO.
// `criando`: só na criação o término precisa estar no futuro (editar uma campanha encerrada,
// por exemplo para corrigir a descrição, continua permitido).
// ---------------------------------------------------------------------------
export const CAMPANHA_NOME_MINIMO = 5;
export const CAMPANHA_NOME_MAXIMO = 90;
export const CAMPANHA_DESCRICAO_MINIMA = 20;
export const CAMPANHA_DESCRICAO_MAXIMA = 800;

// "Não sei" é do doador; uma campanha sempre pede tipos definidos
export const TIPOS_DE_CAMPANHA = Object.values(TIPO_SANGUINEO).filter(
  (tipo) => tipo !== TIPO_SANGUINEO.DESCONHECIDO
);

const lerDataHora = (valor) => {
  if (!valor) return null;
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? null : data;
};

const REGRAS_CAMPANHA = {
  nomeCampanha: ({ nomeCampanha }) => {
    const limpo = normalizarNome(nomeCampanha);
    if (!limpo) return "Dê um nome para a campanha.";
    if (limpo.length < CAMPANHA_NOME_MINIMO) {
      return `Use pelo menos ${CAMPANHA_NOME_MINIMO} letras, como “Estoque de O− em nível crítico”.`;
    }
    if (limpo.length > CAMPANHA_NOME_MAXIMO) return `Use no máximo ${CAMPANHA_NOME_MAXIMO} caracteres.`;
    return null;
  },

  tiposSanguineosAceitos: ({ tiposSanguineosAceitos }) => {
    if (!Array.isArray(tiposSanguineosAceitos) || tiposSanguineosAceitos.length === 0) {
      return "Escolha pelo menos um tipo sanguíneo.";
    }
    if (!tiposSanguineosAceitos.every((tipo) => TIPOS_DE_CAMPANHA.includes(tipo))) {
      return "Tipo sanguíneo inválido.";
    }
    return null;
  },

  dataInicio: ({ dataInicio }) => {
    if (!dataInicio) return "Informe quando a campanha começa.";
    if (!lerDataHora(dataInicio)) return "Data inválida. Escolha o dia e a hora no calendário.";
    return null;
  },

  dataTermino: ({ dataInicio, dataTermino }, { agora, criando }) => {
    if (!dataTermino) return "Informe quando a campanha termina.";
    const termino = lerDataHora(dataTermino);
    if (!termino) return "Data inválida. Escolha o dia e a hora no calendário.";
    const inicio = lerDataHora(dataInicio);
    if (inicio && termino <= inicio) return "O término precisa ser depois do início.";
    if (criando && termino <= agora) return "Essa data já passou. Escolha um término no futuro.";
    return null;
  },

  descricao: ({ descricao }) => {
    const limpo = (descricao ?? "").trim();
    if (!limpo) return "Escreva o apelo aos doadores.";
    if (limpo.length < CAMPANHA_DESCRICAO_MINIMA) {
      return `Conte um pouco mais (mínimo de ${CAMPANHA_DESCRICAO_MINIMA} caracteres): por que o estoque está baixo, horários, orientações.`;
    }
    if (limpo.length > CAMPANHA_DESCRICAO_MAXIMA) {
      return `Use no máximo ${CAMPANHA_DESCRICAO_MAXIMA} caracteres.`;
    }
    return null;
  },
};

export const CAMPOS_CAMPANHA = Object.keys(REGRAS_CAMPANHA);

/** @param {{ agora?: Date, criando?: boolean }} opcoes */
export function validarCampoCampanha(campo, dados, opcoes = {}) {
  const contexto = { agora: new Date(), criando: false, ...opcoes };
  return REGRAS_CAMPANHA[campo]?.(dados, contexto) ?? null;
}

/** Formulário inteiro da campanha. { campo: "mensagem" } só com os campos com erro. */
export function validarCampanha(dados, opcoes = {}) {
  const erros = {};
  for (const campo of CAMPOS_CAMPANHA) {
    const erro = validarCampoCampanha(campo, dados, opcoes);
    if (erro) erros[campo] = erro;
  }
  return erros;
}

// ---------------------------------------------------------------------------
// Horários de atendimento (Gabriel Mota). O dia chega como o <input type="date"> entrega
// ("2026-10-28") e as horas como o <input type="time"> ("08:00"). `hoje` é "AAAA-MM-DD":
// o dia de hoje é aceito, porque o hemocentro pode abrir horários para mais tarde.
// ---------------------------------------------------------------------------
const REGRAS_HORARIOS = {
  dia: ({ dia }, hoje) => {
    if (!dia) return "Informe o dia do atendimento.";
    if (!diaParaIso(dia)) return "Data inválida. Escolha o dia no calendário.";
    if (dia < hoje) return "Esse dia já passou. Escolha hoje ou um dia futuro.";
    return null;
  },

  das: ({ das }) => {
    if (!das) return "Informe a hora de início.";
    if (!horaValida(das)) return "Hora inválida. Use o formato HH:mm.";
    return null;
  },

  ate: ({ das, ate, duracao }) => {
    if (!ate) return "Informe a hora de término.";
    if (!horaValida(ate)) return "Hora inválida. Use o formato HH:mm.";
    if (!horaValida(das)) return null;
    if (ate <= das) return "O término precisa ser depois do início.";
    if (DURACOES_ATENDIMENTO.includes(duracao) && gerarHorarios("2000-01-01", das, ate, duracao).length === 0) {
      return `O intervalo é menor que um atendimento de ${duracao} minutos.`;
    }
    return null;
  },

  duracao: ({ duracao }) =>
    DURACOES_ATENDIMENTO.includes(duracao) ? null : "Escolha 15, 30 ou 60 minutos.",

  enfermeiroRegistro: ({ enfermeiroRegistro }) =>
    enfermeiroRegistro ? null : "Escolha o enfermeiro responsável.",
};

export const CAMPOS_HORARIOS = Object.keys(REGRAS_HORARIOS);

export function validarCampoHorarios(campo, dados, hoje = diaDeHoje()) {
  return REGRAS_HORARIOS[campo]?.(dados, hoje) ?? null;
}

/** Formulário inteiro dos horários. { campo: "mensagem" } só com os campos com erro. */
export function validarHorarios(dados, hoje = diaDeHoje()) {
  const erros = {};
  for (const campo of CAMPOS_HORARIOS) {
    const erro = validarCampoHorarios(campo, dados, hoje);
    if (erro) erros[campo] = erro;
  }
  return erros;
}

// ---------------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------------
export function validarLogin({ email, senha }) {
  const erros = {};
  if (!normalizarEmail(email)) erros.email = "Informe seu e-mail.";
  else if (!emailValido(email)) erros.email = "Informe um e-mail válido, como maria@email.com.";
  if (!senha) erros.senha = "Informe sua senha.";
  return erros;
}
