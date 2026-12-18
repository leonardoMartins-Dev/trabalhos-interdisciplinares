# Documentação do Projeto VemDoar

Versão completa em [PDF](Documentação-VemDoar.pdf) e [Word](Documentação-VemDoar.docx). As coleções do banco estão na [Documentação de Estrutura de Dados](EstruturaDeDados.md) e o diagrama de classes em [`DiagramaDeClasses.png`](DiagramaDeClasses.png).

**Sumário:** [Introdução](#introdução) · [Problema](#problema) · [Objetivo do projeto](#objetivo-do-projeto) · [Justificativa](#justificativa) · [Público-alvo](#público-alvo) · [Personas](#personas) · [Requisitos](#requisitos) · [Priorização](#priorização-de-funcionalidades) · [Metodologia](#metodologia) · [Delegação de funções](#delegação-de-funções) · [Fontes](#fontes)

## Introdução

A doação de sangue é uma das principais formas de sustentar o atendimento em saúde, pois cirurgias, tratamentos oncológicos e atendimentos de emergência dependem de transfusões. O sangue não possui substituto artificial e, além disso, alguns dos hemocomponentes apresentam validade curta, como as plaquetas, que têm validade de cerca de 5 dias, e as hemácias, que duram por volta de 35 a 42 dias. Isso impede a formação de grandes reservas e faz com que o abastecimento dependa de um fluxo contínuo de doadores, e não apenas de mobilizações pontuais.

Nesse contexto, este trabalho propõe o VemDoar, uma plataforma que conecta hemocentros e doadores a partir da necessidade real de cada momento, com o objetivo de facilitar a mobilização e favorecer a regularidade das doações.

## Problema

O problema se encontra no fato de que o Brasil não possui uma cultura de doações, dificultando a formação de reservas. Em 2025, cerca de 1,5% da população brasileira doou sangue, índice considerado dentro do parâmetro recomendado pela OMS. Entretanto, os hemocentros continuam enfrentando períodos recorrentes de estoques baixos. Isso indica que o problema não se resume à quantidade de doadores, mas à sua regularidade e à sua disponibilidade no momento em que a demanda surge.

A dificuldade em consolidar a doação como hábito é evidenciada pela baixa retenção. Um estudo realizado em Ribeirão Preto apontou que apenas 40% dos doadores de primeira vez retornam em até um ano. Outros fatores que impedem que pessoas doem sangue são o medo do procedimento e a falta de conhecimento sobre como ele funciona, se consolidando como grandes barreiras à doação. Assim, mesmo quando há interesse, fatores de insegurança e desinformação podem impedir que a intenção se transforme em ação.

## Objetivo do projeto

Portanto, o objetivo geral do projeto é propor uma plataforma digital que conecte hemocentros e doadores a partir da necessidade real de doação, facilitando a mobilização e favorecendo a regularidade das doações.

**Objetivos específicos:**

1. Notificar doadores sobre campanhas urgentes com base em localização e tipo sanguíneo, e permitir agendamento em poucos passos
2. Oferecer, após a doação, retorno sobre o impacto da contribuição e convite a um novo agendamento
3. Esclarecer dúvidas de elegibilidade por meio de um quiz informativo de pré-triagem, sem substituir a triagem oficial, além de disponibilizar busca de hemocentros próximos e conteúdo educativo sobre mitos e verdades da doação
4. Permitir que campanhas de doação sejam compartilhadas por familiares e amigos de pacientes por meio de link, e que o hemocentro acompanhe as visualizações, os interesses e os agendamentos de cada campanha
5. Permitir que hemocentros cadastrem campanhas segmentadas por tipo sanguíneo, com confirmação de presença, lembretes automáticos e painel de funil de mobilização
6. Enviar lembretes automáticos da próxima data elegível e oferecer espaço de reconhecimento para doadores recorrentes.

## Justificativa

Como o sangue não pode ser fabricado e seus componentes têm validade curta, a manutenção dos estoques depende da doação regular. Mesmo com uma taxa de doação dentro do parâmetro internacional, os hemocentros enfrentam períodos de escassez, o que indica que a mobilização precisa ser mais direcionada, informando quem pode ajudar, quando e onde.

Além da escassez, o tema escolhido é um tema atual, visto que a pandemia do coronavírus aumentou a demanda de reservas de sangue mas, ao mesmo tempo, reduziu o número de doadores por mil habitantes. O Ministério da Saúde atualizou recentemente os critérios de triagem e os prazos de inaptidão temporária para doação, o que reforça a necessidade de oferecer ao candidato informação clara e acessível sobre sua elegibilidade. Embora já existam iniciativas de mobilização e informação sobre doação, inclusive do poder público, o projeto se propõe a atuar como uma forma de comunicação entre um hemocentro específico e o possível doador, e não de maneira generalizada.

## Público-alvo

O público principal do projeto é formado por doadores, tanto atuais quanto os que têm interesse em doar. O esse público é dividido em 3 grupos: o doador que se mobiliza diante de situações de urgência, mas tem pouco tempo e encontra dificuldade no agendamento, o segundo é a pessoa que nunca doou, mas tem interesse e se sente insegura por desconhecer o processo e os critérios de elegibilidade, e o terceiro é o doador recorrente, que já mantém uma rotina de doação.

O público institucional é composto pelos hemocentros e seus profissionais de captação, que precisam divulgar suas necessidades por tipo sanguíneo e confirmar a presença dos doadores agendados.

Como público secundário, a plataforma também pode atender familiares e amigos de pacientes que buscam doadores para uma necessidade específica.

## Personas

### Lucas Mendes

Lucas tem 28 anos, é solteiro, mora sozinho em Belo Horizonte e atua como Desenvolvedor Sênior com 5 anos de experiência em Engenharia de Software. Trabalha em regime híbrido e mantém a rotina organizada entre o trabalho, os treinos de corrida e os jogos online com amigos nos fins de semana, embora costume adiar tarefas pessoais sem prazo definido para quando a rotina aperta.

Entre suas preferências pessoais, gosta de tecnologia, jogos eletrônicos e corrida de rua, além de seguir páginas de causas sociais nas redes, mas raramente age sem um empurrão direto; seu principal desafio é a falta de tempo, o esquecimento e os processos burocráticos longos para agendamento.

Seus valores e comportamentos mostram que segue causas sociais, mas só se mobiliza diante de um pedido concreto e imediato, e seu objetivo no produto é agendar uma doação rápida e sem complicações assim que recebe um alerta de emergência.

Quanto à personalidade e ao uso de tecnologia, é predominantemente extrovertido, racional e analítico, com estilo de comunicação casual e geral, e tem alto domínio de tecnologia, utilizando IDEs, GitHub, apps de corrida, WhatsApp, Instagram e LinkedIn no dia a dia.

### Camila Rocha

Camila tem 21 anos, é solteira, mora em Belo Horizonte e cursa Engenharia Civil no período noturno, trabalhando durante o dia como Analista de Engenharia Civil Jr. Sempre teve vontade de doar sangue, principalmente depois de conhecer pessoas que precisaram de transfusões, mas nunca doou por não saber exatamente como o processo funciona.

Suas preferências pessoais incluem academia, viagens curtas, séries e conteúdos sobre carreira e qualidade de vida, e seus principais desafios são descobrir se está apta a doar, encontrar um local próximo, entender o processo e conciliar a doação com a rotina de trabalho e faculdade.

Seus valores e comportamentos revelam solidariedade, empatia e preocupação com responsabilidade social, com preferência por processos simples e rápidos, e seu objetivo é começar a doar sangue, entender como funciona a primeira doação e, no futuro, transformar isso em um hábito periódico.

Sua personalidade é moderadamente introvertida, emocional e intuitiva, com comunicação casual e geral, e utiliza WhatsApp, Instagram, TikTok, Google Maps, bancos e aplicativos de academia com frequência.

### Fernanda Lima

Fernanda tem 42 anos, é casada, mora em Nova Lima e atua como Gerente Comercial, com 15 anos de experiência em vendas e gestão de equipes. No momento, enfrenta uma situação delicada: um familiar próximo precisa de uma cirurgia de emergência e ela busca doadores do tipo O- rapidamente.

Entre suas preferências pessoais, gosta de culinária nos fins de semana, séries, novelas e reuniões de família aos domingos, e seu principal desafio é a dificuldade em saber onde procurar doadores e informações confiáveis sobre como iniciar esse processo.

Seus valores e comportamentos mostram que é cuidadosa, amorosa e apegada à família, atualmente sob alto estresse, e seu objetivo é criar um link de campanha com poucos cliques e acompanhar em tempo real quantas pessoas viram, interagiram ou se comprometeram a doar.

Sua personalidade é moderadamente extrovertida, emocional e intuitiva, com comunicação de tom profissional, e utiliza WhatsApp, Instagram, e-mail corporativo e o aplicativo MG App Cidadão.

### Roberto Alves

Roberto tem 36 anos, é casado, mora em Belo Horizonte e trabalha como Enfermeiro, com 10 anos de experiência atuando na captação de doadores em um hemocentro público. Nos fins de semana, gosta de assistir futebol e passar tempo com a família.

Entre suas preferências pessoais, prioriza o futebol e o tempo em família, e seu principal desafio no trabalho é lidar com doadores que agendam e não comparecem, gerando instabilidade no estoque.

Seus valores e comportamentos indicam que acredita no valor social do próprio trabalho e valoriza estabilidade e rotina bem definida, e seu objetivo é estabilizar o fluxo de doadores na unidade, confirmando presenças e convocando doadores segmentados por tipo sanguíneo conforme a necessidade do estoque.

Sua personalidade é introvertida, racional e analítica, com comunicação de tom profissional e mais técnico, e utiliza o sistema interno do hemocentro, WhatsApp e planilhas Excel no trabalho.

### Beatriz Santos

Beatriz tem 33 anos, é casada, mora em Belo Horizonte e atua como Professora do Ensino Fundamental, com 8 anos de experiência na educação. Mantém o hábito de doar sangue regularmente desde os 20 anos e participa de grupos de voluntariado organizados pela escola onde trabalha.

Entre suas preferências pessoais, gosta de leitura, caminhadas e voluntariado, e seu principal desafio é nunca saber se sua doação foi realmente usada, recebendo pouco ou nenhum retorno do hemocentro depois de doar, além de às vezes esquecer a data exata da próxima doação permitida.

Seus valores e comportamentos mostram que acredita em compromisso contínuo com causas sociais, não só em gestos pontuais, e valoriza reconhecimento genuíno, e seu objetivo é manter a rotina de doação sem esforço extra e sentir que o ato realmente importa e é acompanhado ao longo do tempo.

Sua personalidade é moderadamente extrovertida, emocional e intuitiva, com comunicação casual, e utiliza WhatsApp, Instagram e aplicativos de agenda e lembretes.

## Requisitos

### Requisitos funcionais

| ID | Requisito | Descrição | Persona de origem |
|---|---|---|---|
| RF-01 | Notificação de campanha urgente | O sistema deve notificar o usuário sobre campanhas urgentes com base em localização e tipo sanguíneo | Lucas |
| RF-02 | Agendamento rápido | O sistema deve permitir agendar uma visita ao hemocentro em menos passos a partir da notificação | Lucas |
| RF-03 | Feedback pós-doação | O sistema deve enviar uma atualização de impacto após a doação, com convite para novo agendamento | Lucas |
| RF-04 | Quiz de pré-triagem | O sistema deve permitir responder a um quiz que indica chance de elegibilidade | Camila |
| RF-05 | Busca de hemocentros próximos | O sistema deve listar hemocentros próximos com base na localização do usuário | Camila |
| RF-06 | Conteúdo educativo | O sistema deve disponibilizar conteúdo sobre mitos e verdades da doação | Camila |
| RF-07 | Criação de campanha | O sistema deve permitir que o hemocentro crie uma campanha informando tipo sanguíneo, local e prazo, inclusive a pedido de familiares de pacientes | Fernanda |
| RF-08 | Compartilhamento de campanha | O sistema deve gerar um link compartilhável em redes sociais e WhatsApp | Fernanda |
| RF-09 | Painel de acompanhamento | O sistema deve mostrar visualizações, interesses e agendamentos vinculados à campanha | Fernanda |
| RF-10 | Cadastro de campanha por tipo sanguíneo | O sistema deve permitir ao hemocentro cadastrar campanhas segmentadas por tipo sanguíneo | Roberto |
| RF-11 | Confirmação de presença | O sistema deve enviar lembretes automáticos e permitir confirmação de presença pelo doador | Roberto |
| RF-12 | Painel de funil de mobilização | O sistema deve exibir ao hemocentro visualizações, interesses e agendamentos por campanha | Roberto |
| RF-13 | Lembrete de próxima doação | O sistema deve notificar automaticamente quando o doador estiver apto a doar novamente | Beatriz |
| RF-14 | Feedback de impacto pós-doação | O sistema deve informar dados agregados sobre o uso do tipo sanguíneo doado | Beatriz |
| RF-15 | Espaço de reconhecimento | O sistema deve exibir marcos ou reconhecimento para doadores recorrentes | Beatriz |

### Requisitos não funcionais

| ID | Requisito | Descrição | Persona de origem |
|---|---|---|---|
| RNF-01 | Tempo de resposta | A notificação de urgência deve ser entregue em poucos segundos após o cadastro da campanha | Lucas |
| RNF-02 | Usabilidade | O agendamento deve ser concluível em poucos toques, sem leitura extensa | Lucas |
| RNF-03 | Clareza de linguagem | O conteúdo do quiz e das explicações deve evitar termos médicos técnicos sem explicação | Camila |
| RNF-04 | Acessibilidade | A interface deve ser utilizável por pessoas sem experiência prévia com o tema | Camila |
| RNF-05 | Atualização em tempo real | O painel de acompanhamento deve refletir novos interesses ou confirmações de agendamento sem necessidade de recarregar a página | Fernanda |
| RNF-06 | Disponibilidade | O sistema deve estar disponível o tempo todo, já que emergências não têm horário | Fernanda |
| RNF-07 | Segurança de dados | O sistema deve proteger os dados de saúde e contato dos doadores cadastrados | Roberto |
| RNF-08 | Confiabilidade | O sistema deve manter o histórico de campanhas e agendamentos sem perda de dados | Roberto |
| RNF-09 | Precisão de dados | O cálculo da próxima data elegível deve seguir corretamente os intervalos oficiais | Beatriz |
| RNF-10 | Retenção de engajamento | O sistema deve manter o histórico de doações do usuário acessível a qualquer momento | Beatriz |

## Priorização de funcionalidades

- Sistema de Campanhas (criar / se cadastrar / analisar)
- Quizzes educativos
- Sistema de agendamentos para as campanhas funcionais

## Metodologia

Scrum + Kanban

## Delegação de funções

- **Igor Costa:** FrontEnd & Design
- **Gabriel Mota:** PO & Backend
- **Gabriel Sousa Aguiar:** Frontend
- **João Pedro Oliveira Monteiro Moura:** Integrações & UX
- **Leonardo Martins:** Backend + focado em banco de dados
- **Henrique:** Backend auxiliar

## Fontes

- ANVISA. Ministério da Saúde atualiza procedimentos hemoterápicos e Anvisa orienta período de transição. Brasília, DF, 16 jul. 2026. Disponível em: https://www.gov.br/anvisa/pt-br/assuntos/noticias-anvisa/2026/ministerio-da-saude-atualiza-procedimentos-hemoterapicos-e-anvisa-orienta-periodo-de-transicao. Acesso em: 28 set. 2026.
- BRASIL. Ministério da Saúde. Ministério da Saúde anuncia aplicativo para incentivar doação voluntária de sangue. [s.d.]. Disponível em: https://bvsms.saude.gov.br/ministerio-da-saude-anuncia-aplicativo-para-incentivar-doacao-voluntaria-de-sangue/. Acesso em: 28 set. 2026.
- BRASIL. Ministério da Saúde. Com novas regras do Ministério da Saúde, pessoas com mais de 70 anos poderão continuar a doar sangue. Brasília, DF, ago. 2026. Disponível em: https://www.gov.br/saude/pt-br/assuntos/noticias-ms/2026/agosto/com-novas-regras-do-ministerio-da-saude-pessoas-com-mais-de-70-anos-poderao-continuar-a-doar-sangue. Acesso em: 28 set. 2026.
- BRASIL. Ministério da Saúde. Secretaria de Atenção à Saúde. Departamento de Atenção Especializada e Temática. Guia para uso de hemocomponentes. 2. ed., 1. reimpr. Brasília, DF: Ministério da Saúde, 2015. Disponível em: https://bvsms.saude.gov.br/bvs/publicacoes/guia_uso_hemocomponentes_2ed.pdf. Acesso em: 28 set. 2026.
- BRASIL. Ministério da Saúde. Ministério da Saúde lança campanha para incentivar doação regular de sangue. Brasília, DF, 23 jun. 2025. Disponível em: https://www.gov.br/saude/pt-br/assuntos/noticias/2025/junho/ministerio-da-saude-lanca-campanha-para-incentivar-doacao-regular-de-sangue. Acesso em: 28 set. 2026.
- ESCOLA POLITÉCNICA DE SAÚDE JOAQUIM VENÂNCIO. História explica por que o Brasil ainda enfrenta dificuldades nos estoques de sangue. Repórter SUS [podcast]. Rio de Janeiro: EPSJV/Fiocruz, 11 jun. 2025. Disponível em: https://www.epsjv.fiocruz.br/podcast/historia-explica-por-que-o-brasil-ainda-enfrenta-dificuldades-nos-estoques-de-sangue. Acesso em: 28 set. 2026.
- FUNDAÇÃO HEMOMINAS. Hemocomponentes e Hemoderivados. [s.d.]. Disponível em: https://www.hemominas.mg.gov.br/hemocomponentes-e-hemoderivados. Acesso em: 28 set. 2026.
- LOURENÇON, A. F. et al. Evaluation of the return rate of volunteer blood donors. Revista Brasileira de Hematologia e Hemoterapia, v. 33, n. 3, p. 190-194, 2011. DOI: 10.5581/1516-8484.20110052. Disponível em: https://www.scielo.br/j/rbhh/a/PHncpF7gRv8CQhwRRpKfchs/?lang=en. Acesso em: 28 set. 2026.
- ZUCOLOTO, M. L. et al. Fear of blood, injections and fainting as barriers to blood donation in Brazil. Vox Sanguinis, 2019. DOI: 10.1111/vox.12728. Disponível em: https://onlinelibrary.wiley.com/doi/10.1111/vox.12728. Acesso em: 28 set. 2026.
