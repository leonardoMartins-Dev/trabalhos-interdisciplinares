export const PERGUNTA = Object.freeze({
  JA_DOOU: "jaDoou",
  INTERVALO: "intervalo",
  PESO: "peso",
  SONO: "sono",
  GRIPE: "gripe",
  TATUAGEM: "tatuagem",
  ALCOOL: "alcool",
  GESTACAO: "gestacao",
  MEDICAMENTOS: "medicamentos",
  PROCEDIMENTO: "procedimento",
  MALARIA: "malaria",
  SAUDE_HOJE: "saudeHoje",
});

export const RESPOSTA = Object.freeze({
  SIM: "sim",
  NAO: "nao",
  NAO_SEI: "naoSei",
  NAO_SE_APLICA: "naoSeAplica",
});

export const PERGUNTAS_PRE_TRIAGEM = Object.freeze([
  {
    id: PERGUNTA.JA_DOOU,
    criterio: null,
    pergunta: "Você já doou sangue antes?",
    explicacao:
      "Quem nunca doou tem um limite de idade menor: a primeira doação pode ser feita até os 60 anos.",
    opcoes: [
      { valor: RESPOSTA.SIM, rotulo: "Sim, já doei." },
      { valor: RESPOSTA.NAO, rotulo: "Não, seria a minha primeira doação." },
    ],
  },
  {
    id: PERGUNTA.INTERVALO,
    criterio: "Intervalo desde a última doação respeitado",
    pergunta: "Doou sangue nos últimos 2 meses (homens) ou 3 meses (mulheres)?",
    explicacao:
      "Depois de doar, o corpo precisa de tempo para repor o sangue: 2 meses para homens e 3 meses para mulheres.",
    opcoes: [
      { valor: RESPOSTA.NAO, rotulo: "Não, faz mais tempo ou nunca doei." },
      {
        valor: RESPOSTA.SIM,
        rotulo: "Sim, doei nesse prazo.",
        impedimento: {
          motivo: "Você doou sangue há pouco tempo.",
          quando: "Espere 2 meses (homens) ou 3 meses (mulheres) depois da última doação.",
        },
      },
      {
        valor: RESPOSTA.NAO_SEI,
        rotulo: "Não lembro quando foi.",
        confirmar: {
          motivo: "Você não lembra da última doação. O hemocentro confere o seu histórico.",
        },
      },
    ],
  },
  {
    id: PERGUNTA.PESO,
    criterio: "Peso de 50 kg ou mais",
    pergunta: "Você pesa 50 kg ou mais?",
    explicacao: "O peso mínimo para doar é 50 kg. A resposta também atualiza o seu perfil.",
    opcoes: [
      { valor: RESPOSTA.SIM, rotulo: "Sim, peso 50 kg ou mais." },
      {
        valor: RESPOSTA.NAO,
        rotulo: "Não, peso menos de 50 kg.",
        impedimento: {
          motivo: "O peso mínimo para doar é 50 kg.",
          quando: "Você poderá doar quando chegar a 50 kg.",
        },
      },
      {
        valor: RESPOSTA.NAO_SEI,
        rotulo: "Não sei o meu peso.",
        confirmar: {
          motivo: "Você não sabe o seu peso. O hemocentro pesa você antes da doação.",
        },
      },
    ],
  },
  {
    id: PERGUNTA.SONO,
    criterio: "Dormiu pelo menos 6 horas",
    pergunta: "Dormiu pelo menos 6 horas nas últimas 24 horas?",
    explicacao: "Estar descansado ajuda você a se sentir bem durante e depois da doação.",
    opcoes: [
      { valor: RESPOSTA.SIM, rotulo: "Sim, dormi 6 horas ou mais." },
      {
        valor: RESPOSTA.NAO,
        rotulo: "Não, dormi menos que isso.",
        impedimento: {
          motivo: "Você dormiu menos de 6 horas nas últimas 24 horas.",
          quando: "Descanse e doe depois de dormir pelo menos 6 horas.",
        },
      },
    ],
  },
  {
    id: PERGUNTA.GRIPE,
    criterio: "Sem gripe, resfriado ou febre nos últimos 7 dias",
    pergunta: "Teve gripe, resfriado ou febre nos últimos 7 dias?",
    explicacao:
      "Quem está doente, ou acabou de melhorar, deve esperar para não passar infecção nem passar mal.",
    opcoes: [
      { valor: RESPOSTA.NAO, rotulo: "Não." },
      {
        valor: RESPOSTA.SIM,
        rotulo: "Sim.",
        impedimento: {
          motivo: "Você teve gripe, resfriado ou febre há pouco tempo.",
          quando: "Espere 7 dias depois que os sintomas passarem (10 dias, se foi Covid-19).",
        },
      },
    ],
  },
  {
    id: PERGUNTA.TATUAGEM,
    criterio: "Sem tatuagem, piercing ou procedimento estético recentes",
    pergunta:
      "Fez tatuagem, micropigmentação, procedimento estético com agulha ou colocou piercing nos últimos 4 meses?",
    explicacao:
      "Agulhas podem passar infecções. Piercing na boca ou na região íntima exige 4 meses de espera depois de tirar.",
    opcoes: [
      { valor: RESPOSTA.NAO, rotulo: "Não, faz mais de 4 meses ou nunca fiz." },
      {
        valor: "menosDe7Dias",
        rotulo: "Sim, fiz há menos de 7 dias.",
        impedimento: {
          motivo: "Você fez o procedimento há menos de 7 dias.",
          quando: "Espere pelo menos 7 dias (se o local seguir as normas de saúde) ou 4 meses.",
        },
      },
      {
        valor: "localRegularizado",
        rotulo: "Sim, entre 7 dias e 4 meses, em local com alvará sanitário.",
        confirmar: {
          motivo:
            "Você fez o procedimento há menos de 4 meses. O hemocentro vai pedir a comprovação de que o local é regularizado.",
        },
      },
      {
        valor: "semComprovacao",
        rotulo: "Sim, entre 7 dias e 4 meses, e não sei se o local é regularizado.",
        impedimento: {
          motivo: "Você fez o procedimento há menos de 4 meses e não tem como comprovar o local.",
          quando: "Sem comprovação do local, espere 4 meses depois do procedimento.",
        },
      },
    ],
  },
  {
    id: PERGUNTA.ALCOOL,
    criterio: "Sem bebida alcoólica nas últimas 12 horas",
    pergunta: "Ingeriu bebida alcoólica nas últimas 12 horas?",
    explicacao: "Antes de doar, é preciso ficar 12 horas sem beber álcool.",
    opcoes: [
      { valor: RESPOSTA.NAO, rotulo: "Não." },
      {
        valor: RESPOSTA.SIM,
        rotulo: "Sim.",
        impedimento: {
          motivo: "Você bebeu álcool nas últimas 12 horas.",
          quando: "Espere 12 horas depois da última bebida.",
        },
      },
    ],
  },
  {
    id: PERGUNTA.GESTACAO,
    criterio: "Sem gravidez ou amamentação",
    pergunta: "Está grávida ou amamentando?",
    explicacao: "Gravidez e amamentação exigem um tempo de espera para proteger a mãe e o bebê.",
    opcoes: [
      { valor: RESPOSTA.NAO, rotulo: "Não." },
      { valor: RESPOSTA.NAO_SE_APLICA, rotulo: "Não se aplica." },
      {
        valor: RESPOSTA.SIM,
        rotulo: "Sim.",
        impedimento: {
          motivo: "Você está grávida ou amamentando.",
          quando:
            "Depois do parto, espere 90 dias (parto normal) ou 180 dias (cesárea), e até o bebê completar 12 meses se estiver amamentando.",
        },
      },
    ],
  },
  {
    id: PERGUNTA.MEDICAMENTOS,
    criterio: "Sem remédios que exijam espera",
    pergunta: "Usa algum remédio ou usou recentemente?",
    explicacao:
      "Alguns remédios, como antibióticos, anabolizantes e canetas para emagrecer, exigem espera. O hemocentro avalia caso a caso.",
    opcoes: [
      { valor: RESPOSTA.NAO, rotulo: "Não uso nenhum remédio." },
      {
        valor: "canetaEmagrecer",
        rotulo: "Uso caneta para emagrecer (como Ozempic, Wegovy ou Mounjaro).",
        impedimento: {
          motivo: "Você usa caneta para emagrecer.",
          quando: "Espere 4 meses depois da última dose.",
        },
      },
      {
        valor: "outro",
        rotulo: "Uso ou usei outro remédio.",
        confirmar: {
          motivo: "Alguns remédios exigem espera. O hemocentro confere o seu.",
        },
      },
      {
        valor: RESPOSTA.NAO_SEI,
        rotulo: "Não sei se o meu remédio impede.",
        confirmar: {
          motivo: "Leve o nome do remédio ou a bula para o hemocentro conferir.",
        },
      },
    ],
  },
  {
    id: PERGUNTA.PROCEDIMENTO,
    criterio: "Sem cirurgia, procedimento ou vacina recentes",
    pergunta: "Fez cirurgia, extração de dente, endoscopia ou tomou vacina recentemente?",
    explicacao:
      "Cada procedimento e cada vacina têm um prazo de espera. Na endoscopia, por exemplo, são 4 meses.",
    opcoes: [
      { valor: RESPOSTA.NAO, rotulo: "Não." },
      {
        valor: RESPOSTA.SIM,
        rotulo: "Sim.",
        confirmar: {
          motivo: "O prazo depende do procedimento ou da vacina. O hemocentro confere o seu caso.",
        },
      },
      {
        valor: RESPOSTA.NAO_SEI,
        rotulo: "Não lembro qual foi ou quando.",
        confirmar: {
          motivo: "Leve o que lembrar do procedimento ou da vacina para o hemocentro conferir.",
        },
      },
    ],
  },
  {
    id: PERGUNTA.MALARIA,
    criterio: "Sem viagem recente a região de malária",
    pergunta: "Nos últimos 30 dias, esteve em região com malária ou em área de mata?",
    explicacao:
      "A malária pode ser passada pelo sangue. Depois de voltar dessas regiões, a espera é de 30 dias.",
    opcoes: [
      { valor: RESPOSTA.NAO, rotulo: "Não." },
      {
        valor: RESPOSTA.SIM,
        rotulo: "Sim, voltei há menos de 30 dias.",
        impedimento: {
          motivo: "Você voltou de uma região com malária há menos de 30 dias.",
          quando: "Espere completar 30 dias depois da volta.",
        },
      },
      {
        valor: RESPOSTA.NAO_SEI,
        rotulo: "Não sei se o lugar onde estive tem malária.",
        confirmar: {
          motivo: "Você não sabe se esteve em região com malária. O hemocentro confere o lugar.",
        },
      },
    ],
  },
  {
    id: PERGUNTA.SAUDE_HOJE,
    criterio: "Sentindo-se bem de saúde hoje",
    pergunta: "Você está se sentindo bem de saúde hoje?",
    explicacao: "O principal requisito para doar é estar bem de saúde no dia da doação.",
    opcoes: [
      { valor: RESPOSTA.SIM, rotulo: "Sim, estou bem." },
      {
        valor: RESPOSTA.NAO,
        rotulo: "Não, estou com algum problema de saúde.",
        impedimento: {
          motivo: "Você não está se sentindo bem de saúde hoje.",
          quando: "Doe quando estiver bem. Se o problema for de longa duração, converse com o hemocentro.",
        },
      },
      {
        valor: RESPOSTA.NAO_SEI,
        rotulo: "Não tenho certeza.",
        confirmar: {
          motivo: "Você não tem certeza de como está. O hemocentro avalia a sua saúde na triagem.",
        },
      },
    ],
  },
]);
