// Quizzes informativos (Sprint 3, artefato 5). Conteúdo fixo: não é coleção do banco.
//
// Cada pergunta: { pergunta, opcoes, correta (igual a uma das opções), explicacao, fonte }.
// 8 perguntas por quiz. Antes do Pull Request, outro membro revisa o conteúdo.
//
// FONTES (consultadas em 15/11/2026)
//   Ministério da Saúde — Doação de sangue
//     https://www.gov.br/saude/pt-br/composicao/saes/doacao-de-sangue
//   Ministério da Saúde — Portaria GM/MS nº 11.685/2026 (novas regras, em vigor desde 30/09/2026)
//     https://agenciagov.ebc.com.br/noticias/202608/com-novas-regras-pessoas-com-mais-de-70-anos-poderao-continuar-a-doar-sangue
//   Hemominas — perguntas frequentes (Agência Minas, 2020)
//     https://www.agenciaminas.mg.gov.br/noticia/hemominas-esclarece-mitos-e-verdades-sobre-doacao-de-sangue
//   Hemominas — Doar sangue (Governo de Minas)
//     https://www.mg.gov.br/node/13779
//   Hemominas — tipos sanguíneos (Agência Minas)
//     https://agenciaminas.mg.gov.br/news/pdf/122074.pdf
//   Secretaria da Saúde de SP — Informações e mitos sobre doação de sangue
//     https://ses.saude.sp.gov.br/resources/ses/perfil/gestor/acesso-rapido/grupo-de-sangue-componentes-e-derivados-hemorrede/doacao-de-sangue-informacoes-requisitos-e-cuidados/informacoes_e_mitos_sobre_doacao_de_sangue.pdf
//   Hemoba — orientações pós-doação (2026)
//     https://www.ba.gov.br/hemoba/sites/site-hemoba/files/2026-10/A6%20-%202026%20-%20P%C3%93S-DOA%C3%87%C3%83O.pdf
//   Manual MSD — Considerações gerais sobre transfusões de sangue
//     https://www.msdmanuals.com/pt/casa/distúrbios-do-sangue/transfusão-de-sangue/considerações-gerais-sobre-transfusões-de-sangue

export const QUIZ = Object.freeze({
  TIPO_SANGUINEO: "tipo-sanguineo",
  VERDADE_OU_MITO: "verdade-ou-mito",
  ANTES_DE_DOAR: "antes-de-doar",
  DEPOIS_DE_DOAR: "depois-de-doar",
});

const VERDADE_OU_MITO = ["Verdade", "Mito"];

export const QUIZZES = [
  {
    id: QUIZ.TIPO_SANGUINEO,
    titulo: "Qual é o seu tipo sanguíneo?",
    descricao: "Entenda a compatibilidade entre os tipos.",
    perguntas: [
      {
        pergunta: "Quais são os quatro grupos sanguíneos do sistema ABO?",
        opcoes: ["A, B, C e O", "A, B, AB e O", "A+, B+, O+ e O−", "A, AB, O e Rh"],
        correta: "A, B, AB e O",
        explicacao:
          "Os quatro grupos principais são A, B, AB e O. Cada um pode ser Rh positivo ou Rh negativo, o que forma tipos como O+ e O−.",
        fonte: "Hemominas",
      },
      {
        pergunta: "Em uma emergência, que tipo de hemácias pode ser recebido por todas as pessoas?",
        opcoes: ["Tipo A", "Tipo B", "Tipo AB", "Tipo O"],
        correta: "Tipo O",
        explicacao:
          "Em emergências, todas as pessoas podem receber hemácias do tipo O. Por isso quem é tipo O é chamado de doador universal.",
        fonte: "Manual MSD",
      },
      {
        pergunta: "Uma pessoa do tipo AB pode receber hemácias de quais tipos?",
        opcoes: ["Só do tipo AB", "Só dos tipos A e B", "De qualquer tipo", "Só do tipo O"],
        correta: "De qualquer tipo",
        explicacao:
          "Quem é AB pode receber hemácias de qualquer tipo sanguíneo. Por isso é chamado de receptor universal.",
        fonte: "Manual MSD",
      },
      {
        pergunta: "Fora de uma emergência, quem é Rh negativo deve receber sangue:",
        opcoes: ["Rh negativo", "Rh positivo", "De qualquer Rh", "Só do tipo AB"],
        correta: "Rh negativo",
        explicacao:
          "Quem é Rh negativo deve receber sangue Rh negativo. A exceção são as emergências com risco de vida.",
        fonte: "Manual MSD",
      },
      {
        pergunta: "E quem é Rh positivo pode receber sangue:",
        opcoes: ["Só Rh positivo", "Só Rh negativo", "Rh positivo ou Rh negativo", "Nenhum, só plasma"],
        correta: "Rh positivo ou Rh negativo",
        explicacao: "Quem é Rh positivo pode receber sangue tanto Rh positivo quanto Rh negativo.",
        fonte: "Manual MSD",
      },
      {
        pergunta: "Por que o sangue O negativo é tão procurado pelos hemocentros?",
        opcoes: [
          "Porque é o tipo mais comum da população",
          "Porque dura mais tempo guardado",
          "Porque pode ser usado em emergências e é pouco comum",
          "Porque só ele pode ser doado por aférese",
        ],
        correta: "Porque pode ser usado em emergências e é pouco comum",
        explicacao:
          "O negativo é o doador universal: é usado em emergências, quando não dá tempo de saber o tipo do paciente. Como é menos comum na população, é o tipo que mais falta nos estoques.",
        fonte: "Hemominas",
      },
      {
        pergunta: "Preciso saber o meu tipo sanguíneo para doar sangue?",
        opcoes: [
          "Sim, sem isso o hemocentro não aceita",
          "Não, o hemocentro descobre nos exames da doação",
          "Só se for a primeira doação",
          "Só se for tipo O",
        ],
        correta: "Não, o hemocentro descobre nos exames da doação",
        explicacao:
          "Não é preciso saber o tipo sanguíneo para doar. O sangue doado passa por exames, e o hemocentro informa os resultados depois de cerca de 30 dias.",
        fonte: "Hemominas",
      },
      {
        pergunta: "Antes de uma transfusão, o hospital faz a prova cruzada. Para que ela serve?",
        opcoes: [
          "Para descobrir quantas vezes a pessoa já doou",
          "Para conferir se o sangue do doador combina com o do paciente",
          "Para medir a pressão do paciente",
          "Para separar o plasma das hemácias",
        ],
        correta: "Para conferir se o sangue do doador combina com o do paciente",
        explicacao:
          "A prova cruzada testa o sangue do doador junto com o do paciente antes da transfusão. Ela diminui a chance de uma reação perigosa e mostra se o paciente tem anticorpos contra aquelas hemácias.",
        fonte: "Manual MSD",
      },
    ],
  },
  {
    id: QUIZ.VERDADE_OU_MITO,
    titulo: "Verdade ou mito",
    descricao: "Esclareça as dúvidas mais comuns sobre doar.",
    perguntas: [
      {
        pergunta: "Quem doa sangue engorda ou emagrece.",
        opcoes: VERDADE_OU_MITO,
        correta: "Mito",
        explicacao: "Doando sangue você não ganha nem perde peso.",
        fonte: "Secretaria da Saúde de SP",
      },
      {
        pergunta: "Doar sangue engrossa ou afina o sangue.",
        opcoes: VERDADE_OU_MITO,
        correta: "Mito",
        explicacao: "A doação não engrossa nem afina o sangue.",
        fonte: "Secretaria da Saúde de SP",
      },
      {
        pergunta: "Mulheres podem doar sangue durante a menstruação.",
        opcoes: VERDADE_OU_MITO,
        correta: "Verdade",
        explicacao: "A menstruação não impede a doação. A mulher pode doar normalmente nesse período.",
        fonte: "Secretaria da Saúde de SP",
      },
      {
        pergunta: "Quem toma anticoncepcional não pode doar sangue.",
        opcoes: VERDADE_OU_MITO,
        correta: "Mito",
        explicacao: "Mulheres que usam anticoncepcional podem doar sangue.",
        fonte: "Hemominas",
      },
      {
        pergunta: "O doador corre risco de pegar uma doença ao doar sangue.",
        opcoes: VERDADE_OU_MITO,
        correta: "Mito",
        explicacao:
          "Doar sangue não traz risco de pegar doenças infecciosas, como AIDS ou hepatite.",
        fonte: "Secretaria da Saúde de SP",
      },
      {
        pergunta: "Uma única doação pode ajudar até quatro pessoas.",
        opcoes: VERDADE_OU_MITO,
        correta: "Verdade",
        explicacao:
          "O sangue doado é separado em componentes, como hemácias, plaquetas e plasma, e cada um pode ir para um paciente diferente. Por isso cada doação pode salvar até quatro vidas.",
        fonte: "Secretaria da Saúde de SP",
      },
      {
        pergunta: "Quem fez tatuagem precisa esperar um ano para doar sangue.",
        opcoes: VERDADE_OU_MITO,
        correta: "Mito",
        explicacao:
          "Pelas regras em vigor desde setembro de 2026, quem tatuou em local que segue as normas de saúde pode doar depois de 7 dias. Se não der para comprovar isso, a espera é de 4 meses.",
        fonte: "Ministério da Saúde (Portaria GM/MS nº 11.685/2026)",
      },
      {
        pergunta: "Quem fuma pode doar sangue.",
        opcoes: VERDADE_OU_MITO,
        correta: "Verdade",
        explicacao:
          "Fumar não impede a doação, desde que a pessoa não tenha doença no pulmão. O recomendado é não fumar 2 horas antes e 2 horas depois de doar.",
        fonte: "Hemominas",
      },
    ],
  },
  {
    id: QUIZ.ANTES_DE_DOAR,
    titulo: "Tá pronto pra doar?",
    descricao: "Os cuidados antes de ir ao hemocentro.",
    perguntas: [
      {
        pergunta: "Qual é o peso mínimo para doar sangue?",
        opcoes: ["45 kg", "50 kg", "60 kg", "70 kg"],
        correta: "50 kg",
        explicacao:
          "É preciso pesar pelo menos 50 kg. A bolsa de coleta precisa de um volume mínimo de sangue, e quem pesa menos não consegue doar esse volume com segurança.",
        fonte: "Ministério da Saúde",
      },
      {
        pergunta: "A partir de que idade dá para doar sangue?",
        opcoes: [
          "14 anos",
          "16 anos, com autorização do responsável até os 18",
          "18 anos, sem exceção",
          "21 anos",
        ],
        correta: "16 anos, com autorização do responsável até os 18",
        explicacao:
          "A doação é permitida a partir dos 16 anos. Quem tem 16 ou 17 anos precisa da autorização formal do responsável legal.",
        fonte: "Ministério da Saúde",
      },
      {
        pergunta: "Como você deve estar na hora de doar?",
        opcoes: [
          "Em jejum",
          "Alimentado, evitando comida gordurosa nas 3 horas antes",
          "Logo depois de uma refeição pesada",
          "Só tendo tomado café",
        ],
        correta: "Alimentado, evitando comida gordurosa nas 3 horas antes",
        explicacao:
          "Não é para ir em jejum: é preciso estar alimentado. Só evite alimentos gordurosos nas 3 horas antes da doação.",
        fonte: "Ministério da Saúde",
      },
      {
        pergunta: "Depois do almoço, quanto tempo esperar para doar?",
        opcoes: ["Não precisa esperar", "30 minutos", "2 horas", "6 horas"],
        correta: "2 horas",
        explicacao: "Depois do almoço, espere 2 horas antes de doar.",
        fonte: "Ministério da Saúde",
      },
      {
        pergunta: "Quanto você precisa ter dormido nas últimas 24 horas?",
        opcoes: ["Pelo menos 4 horas", "Pelo menos 6 horas", "Pelo menos 8 horas", "Não importa"],
        correta: "Pelo menos 6 horas",
        explicacao: "Para doar, é preciso ter dormido pelo menos 6 horas nas últimas 24 horas.",
        fonte: "Ministério da Saúde",
      },
      {
        pergunta: "Bebeu pouca bebida alcoólica. Quanto tempo esperar para doar?",
        opcoes: ["1 hora", "12 horas", "7 dias", "Não precisa esperar"],
        correta: "12 horas",
        explicacao:
          "Depois de beber, espere 12 horas. Se a quantidade foi maior (mais de 40 g de álcool), a espera sobe para 24 horas.",
        fonte: "Hemominas",
      },
      {
        pergunta: "Fez uma tatuagem em um estúdio que segue as normas de saúde. Quanto tempo esperar?",
        opcoes: ["7 dias", "4 meses", "6 meses", "12 meses"],
        correta: "7 dias",
        explicacao:
          "Pelas regras em vigor desde setembro de 2026, a espera é de 7 dias se o local segue as normas de segurança. Sem como comprovar, são 4 meses.",
        fonte: "Ministério da Saúde (Portaria GM/MS nº 11.685/2026)",
      },
      {
        pergunta: "Que documento levar para doar?",
        opcoes: [
          "Só o cartão do SUS",
          "Documento oficial com foto, que pode ser digital",
          "Qualquer documento, mesmo sem foto",
          "Não precisa de documento",
        ],
        correta: "Documento oficial com foto, que pode ser digital",
        explicacao: "Leve um documento oficial com foto. A versão digital também é aceita.",
        fonte: "Ministério da Saúde",
      },
    ],
  },
  {
    id: QUIZ.DEPOIS_DE_DOAR,
    titulo: "Cuidados depois da doação",
    descricao: "Como se recuperar bem nas horas seguintes.",
    perguntas: [
      {
        pergunta: "Depois de doar, quanto tempo você deve ficar no hemocentro?",
        opcoes: ["Pode ir embora na hora", "Pelo menos 15 minutos", "Pelo menos 2 horas", "O dia inteiro"],
        correta: "Pelo menos 15 minutos",
        explicacao:
          "Fique pelo menos 15 minutos no local depois da doação. Se sentir mal-estar, a equipe pode ajudar na hora.",
        fonte: "Hemoba",
      },
      {
        pergunta: "Por quanto tempo evitar exercício intenso e esforço com o braço da doação?",
        opcoes: ["1 hora", "12 horas", "7 dias", "Não precisa evitar"],
        correta: "12 horas",
        explicacao: "Evite exercícios intensos e esforço com o braço usado na doação por 12 horas.",
        fonte: "Hemoba",
      },
      {
        pergunta: "Por quanto tempo manter o curativo no braço?",
        opcoes: ["Pode tirar na saída", "Pelo menos 4 horas", "2 dias", "Até a próxima doação"],
        correta: "Pelo menos 4 horas",
        explicacao: "Mantenha o curativo no local da punção por pelo menos 4 horas.",
        fonte: "Hemoba",
      },
      {
        pergunta: "Depois de doar, quanto tempo esperar para fumar?",
        opcoes: ["Não precisa esperar", "2 horas", "24 horas", "7 dias"],
        correta: "2 horas",
        explicacao: "Não fume nas 2 horas seguintes à doação.",
        fonte: "Hemoba",
      },
      {
        pergunta: "O que fazer com bebidas nas 12 horas depois de doar?",
        opcoes: [
          "Evitar álcool e beber mais líquidos",
          "Beber pouca água",
          "Tomar uma bebida alcoólica para relaxar",
          "Ficar sem beber nada",
        ],
        correta: "Evitar álcool e beber mais líquidos",
        explicacao:
          "Nas 12 horas depois da doação, evite bebidas alcoólicas e aumente a quantidade de líquidos para repor o volume doado.",
        fonte: "Hemoba",
      },
      {
        pergunta: "Teve febre ou sinais de infecção alguns dias depois de doar. O que fazer?",
        opcoes: [
          "Nada, não tem relação com a doação",
          "Avisar o hemocentro, se for nos 14 dias seguintes",
          "Esperar a próxima doação para contar",
          "Doar de novo para testar",
        ],
        correta: "Avisar o hemocentro, se for nos 14 dias seguintes",
        explicacao:
          "Informe ao hemocentro se tiver febre, diarreia ou outro sinal de infecção nos 14 dias depois da doação. Isso protege quem vai receber o sangue.",
        fonte: "Hemominas e Hemoba",
      },
      {
        pergunta: "Homens podem doar sangue de novo depois de quanto tempo?",
        opcoes: ["15 dias", "60 dias", "90 dias", "1 ano"],
        correta: "60 dias",
        explicacao:
          "Homens precisam esperar 60 dias entre uma doação e outra, até 4 vezes em 12 meses.",
        fonte: "Hemominas",
      },
      {
        pergunta: "E as mulheres, depois de quanto tempo podem doar de novo?",
        opcoes: ["30 dias", "60 dias", "90 dias", "6 meses"],
        correta: "90 dias",
        explicacao:
          "Mulheres precisam esperar 90 dias entre uma doação e outra, até 3 vezes em 12 meses.",
        fonte: "Hemominas",
      },
    ],
  },
];

export function buscarQuiz(id) {
  return QUIZZES.find((quiz) => quiz.id === id) ?? null;
}
