// Dados que já existem no "banco" assim que a aplicação abre.
// Como o banco é em memória, tudo o que for cadastrado some ao recarregar a página
// e o banco volta a ter só estes documentos.
//
// Cada membro pode colocar aqui exemplos da sua coleção, seguindo a
// "Documentação de Estrutura de Dados" (mesmos nomes de campos e enums).
//
// O script mongo:configurar carrega os perfis deste seed no MongoDB. As contas de
// autenticação ficam separadas em CONTAS_INICIAIS e são criadas na coleção users.

import {
  CARGO_FUNCIONARIO,
  COLECAO,
  RANK_DOADOR,
  SEXO,
  STATUS_AGENDAMENTO,
  TIPO_INTERACAO,
  TIPO_SANGUINEO,
} from "../../constants/enums";
import {
  diaDeHoje,
  diaParaIso,
  gerarHorarios,
  somarDias,
} from "../../utils/horarios";

// As datas das campanhas são contadas a partir de quando a aplicação abre: assim, em qualquer
// dia que alguém for testar, existe campanha crítica, alta, média, agendada e encerrada.
const MS_POR_HORA = 36e5;
const daquiA = (horas) => new Date(Date.now() + horas * MS_POR_HORA).toISOString();

const EM_TESTE = import.meta.env.MODE === "test";
const HEMOCENTRO_CENTRAL_BH = "65f1a2b3c4e5f6a7b8c9d002";
const HEMOCENTRO_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d008";
const DOADOR_CARLOS = "65f1a2b3c4e5f6a7b8c9d001";
const DOADORA_MARIA = "65f1a2b3c4e5f6a7b8c9d010";
const CAMPANHA_O_NEGATIVO = "65f1a2b3c4e5f6a7b8c9d003";
const CAMPANHA_ENCERRADA = "65f1a2b3c4e5f6a7b8c9d006";
const HORARIO_BH_AMANHA_0900 = "65f1a2b3c4e5f6a7b8c9d020";
const HORARIO_BH_PASSADO = "65f1a2b3c4e5f6a7b8c9d021";
const AGENDAMENTO_MARIA = "65f1a2b3c4e5f6a7b8c9d030";
const AGENDAMENTO_CARLOS = "65f1a2b3c4e5f6a7b8c9d031";
// Doações mais antigas do Carlos (Sprint 3): com as de cima, ele tem 3 concluídas, igual ao qtdDoacoes
const AGENDAMENTO_CARLOS_ANTIGO = "65f1a2b3c4e5f6a7b8c9d032";
const AGENDAMENTO_CARLOS_PRIMEIRO = "65f1a2b3c4e5f6a7b8c9d033";
const HORARIO_CONTAGEM_ANTIGO = "65f1a2b3c4e5f6a7b8c9d090";
const HORARIO_BH_PRIMEIRO = "65f1a2b3c4e5f6a7b8c9d091";
const PREFIXO_ID_HORARIO = "65f1a2b3c4e5f6a7b8c9d0";
const CAMPANHA_CONTAGEM = "65f1a2b3c4e5f6a7b8c9d009";
const CAMPANHA_ALTA = "65f1a2b3c4e5f6a7b8c9d004";

function montarHorarios(hemocentroId, dia, das, enfermeiroRegistro, ids) {
  const horarios = gerarHorarios(dia, das, "12:00", 30);

  return horarios.map((horario, indice) => ({
    _id: ids[indice],
    hemocentroId,
    enfermeiroRegistro,
    ...horario,
  }));
}

// Interações de exemplo do painel do hemocentro (Gabriel Sousa Aguiar): quem abriu cada campanha e
// quem demonstrou interesse, nos últimos dias. Só há dois doadores no seed, então cada um aparece
// em vários dias (o banco guarda uma interação por doador, campanha, tipo e dia).
// Cada linha é [campanhaId, doadorId, dias a partir de hoje (0 = hoje, -1 = ontem)].
// Os _id seguem a faixa ...d050 a ...d05f, livre entre os horários e os agendamentos.
const VISUALIZACOES_DE_EXEMPLO = [
  [CAMPANHA_O_NEGATIVO, DOADORA_MARIA, -3],
  [CAMPANHA_O_NEGATIVO, DOADOR_CARLOS, -2],
  [CAMPANHA_O_NEGATIVO, DOADORA_MARIA, -2],
  [CAMPANHA_O_NEGATIVO, DOADOR_CARLOS, -1],
  [CAMPANHA_O_NEGATIVO, DOADORA_MARIA, -1],
  [CAMPANHA_O_NEGATIVO, DOADOR_CARLOS, 0],
  [CAMPANHA_ALTA, DOADORA_MARIA, -1],
  [CAMPANHA_ENCERRADA, DOADOR_CARLOS, -9],
  [CAMPANHA_CONTAGEM, DOADOR_CARLOS, -1],
  [CAMPANHA_CONTAGEM, DOADOR_CARLOS, 0],
  [CAMPANHA_CONTAGEM, DOADORA_MARIA, 0],
];
const INTERESSES_DE_EXEMPLO = [
  [CAMPANHA_O_NEGATIVO, DOADORA_MARIA, -2],
  [CAMPANHA_O_NEGATIVO, DOADORA_MARIA, -1],
  [CAMPANHA_O_NEGATIVO, DOADOR_CARLOS, 0],
  [CAMPANHA_ENCERRADA, DOADOR_CARLOS, -9],
  [CAMPANHA_CONTAGEM, DOADOR_CARLOS, 0],
];

function montarInteracoes() {
  const interacoes = [
    ...VISUALIZACOES_DE_EXEMPLO.map((interacao) => [...interacao, TIPO_INTERACAO.VISUALIZACAO]),
    ...INTERESSES_DE_EXEMPLO.map((interacao) => [...interacao, TIPO_INTERACAO.INTERESSE]),
  ];

  return interacoes.map(([campanhaId, doadorId, deslocamentoDeDias, tipo], indice) => ({
    _id: `${PREFIXO_ID_HORARIO}${(0x50 + indice).toString(16)}`,
    campanhaId,
    doadorId,
    tipo,
    dia: diaParaIso(somarDias(diaDeHoje(), deslocamentoDeDias)),
  }));
}

function gerarIdsHorario(inicio, quantidade) {
  const ids = [];
  let sufixo = inicio;

  while (ids.length < quantidade) {
    ids.push(`${PREFIXO_ID_HORARIO}${sufixo.toString(16).padStart(2, "0")}`);
    sufixo += 1;
  }

  return ids;
}

// Contas usadas no banco em memória. Senhas de teste: doador123, doadora123 e
// hemocentro123 (para os dois hemocentros).
export const CONTAS_INICIAIS = [
  {
    email: "carlos.silva@email.com",
    senhaHash: "$2b$10$8fGJs09BmeA3yOZrhnBK4eN/kozFLKtVlvvcKr88y9bc4qAwePOJ2",
    papel: "doador",
    perfilId: DOADOR_CARLOS,
    cpf: "52998224725",
  },
  {
    email: "maria.souza@email.com",
    senhaHash: "$2b$10$7jFKRtTdn.i2dBsYdeUI9OCeUBOdpaY6PalmvOJDG90.njPRS53CC",
    papel: "doador",
    perfilId: DOADORA_MARIA,
    cpf: "18374629509",
  },
  {
    email: "contato@hemocentrobh.org",
    senhaHash: "$2b$10$1CXBW2qrExwQNPOpPftjZ.1bTKvtoQTGZbskmtP4mv/4eIF/3tEwK",
    papel: "hemocentro",
    perfilId: HEMOCENTRO_CENTRAL_BH,
    cnpj: "11222333000181",
  },
  {
    email: "contato@hemocentrocontagem.org",
    senhaHash: "$2b$10$XX.htdmv3QOWKfb9tLVWAu7niRanRsBb/SIQYKsjA/n3OIeSodyEu",
    papel: "hemocentro",
    perfilId: HEMOCENTRO_CONTAGEM,
    cnpj: "48391276000174",
  },
];

export const DADOS_INICIAIS = {
  [COLECAO.DOADORES]: [
    {
      // Doador de exemplo da documentação. Credenciais ficam em CONTAS_INICIAIS.
      // Login de teste: carlos.silva@email.com / doador123
      _id: DOADOR_CARLOS,
      nome: "Carlos Eduardo Silva",
      cpf: "52998224725",
      dataNascimento: "1995-04-12T00:00:00.000Z",
      email: "carlos.silva@email.com",
      telefone: "(31) 99887-7665",
      tipoSanguineo: TIPO_SANGUINEO.O_POSITIVO,
      pesoMenor50kg: false,
      sexo: SEXO.MASCULINO,
      rank: RANK_DOADOR.PRATA,
      qtdDoacoes: 3,
    },
    {
      // Login de teste: maria.souza@email.com / doadora123
      _id: DOADORA_MARIA,
      nome: "Maria Fernanda Souza",
      cpf: "18374629509",
      dataNascimento: "1998-03-21T00:00:00.000Z",
      email: "maria.souza@email.com",
      telefone: "(31) 98765-4321",
      tipoSanguineo: TIPO_SANGUINEO.O_NEGATIVO,
      pesoMenor50kg: false,
      rank: RANK_DOADOR.INICIANTE,
      qtdDoacoes: 0,
    },
  ],

  [COLECAO.HEMOCENTROS]: [
    {
      // Login de teste: contato@hemocentrobh.org / hemocentro123
      _id: HEMOCENTRO_CENTRAL_BH,
      nome: "Hemocentro Central de Belo Horizonte",
      cnpj: "11222333000181",
      email: "contato@hemocentrobh.org",
      telefone: "(31) 3212-3456",
      endereco: "Alameda Ezequiel Dias, 321 - Santa Efigênia, Belo Horizonte - MG",
      localColeta: "Bloco B - Sala de Coleta Principal",
      // Enfermeiro de exemplo: o cadastro de funcionários fica para a Sprint 3
      funcionarios: [
        {
          nome: "Ana Paula Ribeiro",
          dataNascimento: "1988-02-10T00:00:00.000Z",
          registro: "COREN-MG 123456",
          cargo: CARGO_FUNCIONARIO.ENFERMEIRO,
        },
      ],
    },
    {
      // Segundo hemocentro, para testar que um não vê nem edita as campanhas do outro.
      // Login de teste: contato@hemocentrocontagem.org / hemocentro123
      _id: HEMOCENTRO_CONTAGEM,
      nome: "Hemocentro Regional de Contagem",
      cnpj: "48391276000174",
      email: "contato@hemocentrocontagem.org",
      telefone: "(31) 3391-2200",
      endereco: "Avenida João César de Oliveira, 1500 - Eldorado, Contagem - MG",
      localColeta: "Térreo - Sala de Coleta",
      funcionarios: [
        {
          nome: "Rafael Nunes Teixeira",
          dataNascimento: "1991-07-23T00:00:00.000Z",
          registro: "COREN-MG 654321",
          cargo: CARGO_FUNCIONARIO.ENFERMEIRO,
        },
      ],
    },
  ],

  // Campanhas (Gabriel Mota, Henrique, Gabriel Aguiar). Status e prioridade não ficam no banco:
  // são calculados pelas datas (ver utils/campanhas.js). Os _id ...d003 e ...d006 são usados
  // nos testes de services/campanhaService.test.js.
  [COLECAO.CAMPANHAS]: [
    {
      // Ativa, termina em 48 h → prioridade crítica
      _id: CAMPANHA_O_NEGATIVO,
      hemocentroId: HEMOCENTRO_CENTRAL_BH,
      nomeCampanha: "Estoque de O− em nível crítico",
      descricao:
        "O Hemocentro Central está com falta crítica de sangue O−. Este tipo é essencial em " +
          "emergências, porque pode ser recebido por qualquer paciente. Com as baixas de fim de " +
          "ano, pedimos o apoio urgente de quem é O−. Cada doação pode ajudar até quatro pessoas.",
      dataInicio: daquiA(-24),
      dataTermino: daquiA(48),
      tiposSanguineosAceitos: [TIPO_SANGUINEO.O_NEGATIVO],
    },
    {
      // Ativa, termina em 5 dias → prioridade alta
      _id: "65f1a2b3c4e5f6a7b8c9d004",
      hemocentroId: HEMOCENTRO_CENTRAL_BH,
      nomeCampanha: "Reforço dos tipos Rh negativo",
      descricao:
        "Os estoques de A−, B− e AB− estão abaixo do ideal para as cirurgias agendadas das " +
          "próximas semanas. Se o seu tipo é Rh negativo, venha doar: o atendimento vai das 7h " +
          "às 18h, de segunda a sábado.",
      dataInicio: daquiA(-48),
      dataTermino: daquiA(5 * 24),
      tiposSanguineosAceitos: [
        TIPO_SANGUINEO.A_NEGATIVO,
        TIPO_SANGUINEO.B_NEGATIVO,
        TIPO_SANGUINEO.AB_NEGATIVO,
      ],
    },
    {
      // Ainda não começou → agendada
      _id: "65f1a2b3c4e5f6a7b8c9d005",
      hemocentroId: HEMOCENTRO_CENTRAL_BH,
      nomeCampanha: "Mutirão de doação de fim de ano",
      descricao:
        "Mutirão com horário estendido, até as 21h, para quem só consegue doar depois do " +
          "trabalho. Todos os tipos sanguíneos são bem-vindos.",
      dataInicio: daquiA(4 * 24),
      dataTermino: daquiA(11 * 24),
      tiposSanguineosAceitos: [
        TIPO_SANGUINEO.A_POSITIVO,
        TIPO_SANGUINEO.A_NEGATIVO,
        TIPO_SANGUINEO.B_POSITIVO,
        TIPO_SANGUINEO.B_NEGATIVO,
        TIPO_SANGUINEO.AB_POSITIVO,
        TIPO_SANGUINEO.AB_NEGATIVO,
        TIPO_SANGUINEO.O_POSITIVO,
        TIPO_SANGUINEO.O_NEGATIVO,
      ],
    },
    {
      // Já terminou → encerrada (o doador ainda abre pelo link compartilhado)
      _id: CAMPANHA_ENCERRADA,
      hemocentroId: HEMOCENTRO_CENTRAL_BH,
      nomeCampanha: "Semana do doador O+",
      descricao:
        "Campanha da semana do doador, focada no tipo O+, o mais comum entre os pacientes " +
          "atendidos pelo hemocentro.",
      dataInicio: daquiA(-10 * 24),
      dataTermino: daquiA(-3 * 24),
      tiposSanguineosAceitos: [TIPO_SANGUINEO.O_POSITIVO],
    },
    {
      // Ativa, termina em 20 dias → prioridade média. É do outro hemocentro.
      _id: "65f1a2b3c4e5f6a7b8c9d009",
      hemocentroId: HEMOCENTRO_CONTAGEM,
      nomeCampanha: "Estoque regular de A+ e O+",
      descricao:
        "Campanha contínua para manter o estoque dos tipos mais usados nas cirurgias do hospital " +
          "regional. Agende pelo VemDoar e evite filas.",
      dataInicio: daquiA(-5 * 24),
      dataTermino: daquiA(20 * 24),
      tiposSanguineosAceitos: [TIPO_SANGUINEO.A_POSITIVO, TIPO_SANGUINEO.O_POSITIVO],
    },
  ],

  // Os testes de horários e campanhas partem das coleções vazias.
  [COLECAO.HORARIOS_DISPONIVEIS]: EM_TESTE
    ? []
    : [
        ...montarHorarios(
          HEMOCENTRO_CENTRAL_BH,
          somarDias(diaDeHoje(), 1),
          "09:00",
          "COREN-MG 123456",
          [HORARIO_BH_AMANHA_0900, ...gerarIdsHorario(0x22, 5)]
        ),
        ...montarHorarios(
          HEMOCENTRO_CENTRAL_BH,
          somarDias(diaDeHoje(), 2),
          "09:00",
          "COREN-MG 123456",
          gerarIdsHorario(0x40, 6)
        ),
        ...Array.from({ length: 5 }, (_, indice) =>
          montarHorarios(
            HEMOCENTRO_CONTAGEM,
            somarDias(diaDeHoje(), indice + 1),
            "08:00",
            "COREN-MG 654321",
            gerarIdsHorario(0x60 + indice * 8, 8)
          )
        ).flat(),
        {
          _id: HORARIO_BH_PASSADO,
          hemocentroId: HEMOCENTRO_CENTRAL_BH,
          enfermeiroRegistro: "COREN-MG 123456",
          data: diaParaIso(somarDias(diaDeHoje(), -5)),
          horaInicio: "10:30",
          horaTermino: "11:00",
        },
        // Horários das doações antigas do Carlos (Sprint 3)
        {
          _id: HORARIO_CONTAGEM_ANTIGO,
          hemocentroId: HEMOCENTRO_CONTAGEM,
          enfermeiroRegistro: "COREN-MG 654321",
          data: diaParaIso(somarDias(diaDeHoje(), -95)),
          horaInicio: "08:00",
          horaTermino: "08:30",
        },
        {
          _id: HORARIO_BH_PRIMEIRO,
          hemocentroId: HEMOCENTRO_CENTRAL_BH,
          enfermeiroRegistro: "COREN-MG 123456",
          data: diaParaIso(somarDias(diaDeHoje(), -190)),
          horaInicio: "09:30",
          horaTermino: "10:00",
        },
      ],
  [COLECAO.AGENDAMENTOS]: EM_TESTE
    ? []
    : [
        {
          _id: AGENDAMENTO_MARIA,
          doadorId: DOADORA_MARIA,
          campanhaId: CAMPANHA_O_NEGATIVO,
          horarioDisponivelId: HORARIO_BH_AMANHA_0900,
          data: diaParaIso(somarDias(diaDeHoje(), 1)),
          horario: "09:00",
          status: STATUS_AGENDAMENTO.PENDENTE,
        },
        {
          _id: AGENDAMENTO_CARLOS,
          doadorId: DOADOR_CARLOS,
          campanhaId: CAMPANHA_ENCERRADA,
          horarioDisponivelId: HORARIO_BH_PASSADO,
          data: diaParaIso(somarDias(diaDeHoje(), -5)),
          horario: "10:30",
          status: STATUS_AGENDAMENTO.CONCLUIDO,
        },
        // Doações mais antigas do Carlos: dão o histórico, o impacto e as conquistas de exemplo
        {
          _id: AGENDAMENTO_CARLOS_ANTIGO,
          doadorId: DOADOR_CARLOS,
          campanhaId: "65f1a2b3c4e5f6a7b8c9d009",
          horarioDisponivelId: HORARIO_CONTAGEM_ANTIGO,
          data: diaParaIso(somarDias(diaDeHoje(), -95)),
          horario: "08:00",
          status: STATUS_AGENDAMENTO.CONCLUIDO,
        },
        {
          _id: AGENDAMENTO_CARLOS_PRIMEIRO,
          doadorId: DOADOR_CARLOS,
          campanhaId: CAMPANHA_ENCERRADA,
          horarioDisponivelId: HORARIO_BH_PRIMEIRO,
          data: diaParaIso(somarDias(diaDeHoje(), -190)),
          horario: "09:30",
          status: STATUS_AGENDAMENTO.CONCLUIDO,
        },
      ],
  [COLECAO.PRE_TRIAGENS]: [],
  // O painel do hemocentro parte do zero nos testes: cada teste grava as interações de que precisa.
  [COLECAO.INTERACOES_CAMPANHA]: EM_TESTE ? [] : montarInteracoes(),
  [COLECAO.PRE_TRIAGENS]: [],

};
