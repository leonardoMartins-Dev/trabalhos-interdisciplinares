# Sprint 3: planejamento

**Projeto:** VemDoar · Trabalho Interdisciplinar 2 · ICEI PUC Minas · equipe 6 "O.K"  
**Foco da sprint:** última sprint: o banco de dados de verdade (MongoDB pelo RESTHeart) e os requisitos que ainda faltam: notificações, painel do hemocentro, impacto e conquistas do doador, conteúdo educativo, Início do doador e equipe do hemocentro.

Versão para entrega no modelo da PUC: [`PlanejamentoSprint3.pdf`](PlanejamentoSprint3.pdf). Este arquivo tem o mesmo conteúdo, para ler no GitHub.

## Situação da entrega (15/11/2026)

**Sprint concluída.** Os 7 artefatos estão na `main` e funcionando no banco em memória e no MongoDB, com
554 testes automáticos passando. O que foi entregue, quem fez cada parte, os prints, a integração e o
roteiro de teste estão no **[relatório da Sprint 3](Relatorio-Sprint3.md)**.

| # | Artefato | Responsável | Situação |
|---|---|---|---|
| 1 | Banco de dados real: MongoDB e RESTHeart | Leonardo Martins Macedo | ✅ Entregue |
| 2 | Notificações e lembretes | Gabriel Mota Valério | ✅ Entregue |
| 3 | Painel do hemocentro | Gabriel Sousa Aguiar | ✅ Entregue |
| 4 | Depois da doação: impacto, conquistas e próxima doação | Henrique Ignacio Ferreira Souza | ✅ Entregue |
| 5 | Quizzes informativos | João Pedro Oliveira Monteiro Moura | ✅ Entregue |
| 6 | Início do doador | Igor Rodrigo Costa | ✅ Entregue |
| 7 | Dados e equipe do hemocentro | João Pedro Oliveira Monteiro Moura | ✅ Entregue |

**Além do planejado:** conquistas no menu e no Início, calendário nos horários do hemocentro, diagrama de
classes atualizado ([`DiagramaDeClasses.png`](../../DiagramaDeClasses.png)) e publicação preparada (`vercel.json` e
`render.yaml`, passo a passo no [README](../../../README.md#-deploy)).

**Fechamento do projeto:** pitch deck e roteiro da apresentação em
[`Divulgacao/Apresentacao/`](../../../Divulgacao/Apresentacao/), roteiro do vídeo em
[`Divulgacao/Video/`](../../../Divulgacao/Video/). Falta gravar o vídeo e ensaiar a apresentação em outro
computador, com o MongoDB ligado.

O restante deste documento é o planejamento feito no início da sprint, mantido como foi aprovado.

## Sumário

0. [Situação da entrega](#situação-da-entrega-15112026)
1. [Dados gerais](#dados-gerais)
2. [Planejamento de trabalho](#planejamento-de-trabalho)
3. [Dependências e ordem de trabalho](#dependências-e-ordem-de-trabalho)
4. [Coleções e campos novos](#coleções-e-campos-novos)
5. [Combinados da equipe](#combinados-da-equipe)
6. [Requisitos: onde cada um é atendido](#requisitos-onde-cada-um-é-atendido)
7. [Fechamento do projeto](#fechamento-do-projeto)
8. [Projeto de implementação](#projeto-de-implementação) (uma seção por artefato)

## Dados gerais

| Código da equipe | Nome da equipe | Público-alvo | Proposta de solução |
|---|---|---|---|
| 6 | O.K | Doadores de 16 a 69 anos, Hemocentros | Plataforma de agendamento e engajamento na doação de sangue |

## Planejamento de trabalho

| ID | Artefato | Tipo | Membro | Requisitos |
|---|---|---|---|---|
| 1 | [Banco de dados real: MongoDB e RESTHeart](#1-banco-de-dados-real-mongodb-e-restheart) | CI | Leonardo Martins Macedo | RNF-06 (disponibilidade), RNF-07 (segurança de dados), RNF-08 (confiabilidade) |
| 2 | [Notificações e lembretes](#2-notificações-e-lembretes) | AI | Gabriel Mota Valério | RF-01 (campanha urgente), RF-11 (lembrete e confirmação de presença), RF-13 (próxima doação), RNF-01 |
| 3 | [Painel do hemocentro](#3-painel-do-hemocentro) | AI | Gabriel Sousa Aguiar | RF-09 (painel de acompanhamento), RF-12 (funil de mobilização), RNF-05 (atualização em tempo real) |
| 4 | [Depois da doação: impacto, conquistas e próxima doação](#4-depois-da-doação-impacto-conquistas-e-próxima-doação) | AI | Henrique Ignacio Ferreira Souza | RF-03 (feedback pós-doação), RF-14 (impacto), RF-15 (reconhecimento), RNF-09 (precisão) |
| 5 | [Quizzes informativos](#5-quizzes-informativos) | AI | João Pedro Oliveira Monteiro Moura | RF-06 (conteúdo educativo), RNF-03 (clareza de linguagem), RNF-04 (acessibilidade) |
| 6 | [Início do doador](#6-início-do-doador) | AI | Igor Rodrigo Costa | RF-05 (hemocentros próximos), RF-01 (campanha urgente em destaque), RF-09 (interesse), RF-13 |
| 7 | [Dados e equipe do hemocentro](#7-dados-e-equipe-do-hemocentro) | CI | João Pedro Oliveira Monteiro Moura | RF-05 (endereço e telefone dos hemocentros), base do RF-02 (enfermeiro para abrir horários) |

CI = Cadastro de Informações · AI = Apresentação de Informação

**Escopo de cada membro:** Cada membro implementa o artefato inteiro: a interface (telas, rotas e componentes) e a funcionalidade (service, regras de negócio, validações, dados de exemplo e testes automáticos). Na última semana, cada um também testa as próprias telas com o MongoDB ligado (artefato 1), porque a entrega final roda no banco de verdade.

## Dependências e ordem de trabalho

| Artefato | Precisa de | É usado por |
|---|---|---|
| 1. Banco de dados real | coleções e campos novos de 2, 3, 4 e 7, definidos na primeira semana | todos (no fim, tudo roda no MongoDB) |
| 2. Notificações | 4 (data da próxima doação) | 6 (sino) |
| 3. Painel do hemocentro | — | 6 (registrarInteracao) |
| 4. Depois da doação | conclusão da doação (Sprint 2) | 2 e 6 (próxima doação) |
| 5. Quizzes informativos | — | — |
| 6. Início do doador | 2, 3, 4 e 7 | — |
| 7. Dados e equipe | — | horários (Sprint 2) e 6 (telefone e endereço) |

**Ordem de trabalho:** Semana 1: Leonardo sobe o MongoDB e o RESTHeart com as coleções que já existem; Henrique entrega utils/proximaDoacao.js e Gabriel Aguiar entrega registrarInteracao, que os outros usam; cada um define os campos novos. Semana 2: as telas dos artefatos 2 a 7, no banco em memória. Semana 3: todos trocam para VITE_FONTE_DADOS=restheart, testam as próprias telas com o MongoDB ligado e corrigem o que aparecer; em seguida, a entrega final.

## Coleções e campos novos

| Coleção ou campo | Service | Quem usa |
|---|---|---|
| interacoesCampanha (nova) | campanhaService.js e painelService.js | Gabriel Aguiar |
| doadores.notificacoesLidasEm e agendamentos.presencaConfirmadaEm | notificacaoService.js | Gabriel Mota |
| `doadores.sexo` | doadorService.js e utils/proximaDoacao.js | Henrique |
| hemocentros (telefone, localColeta e funcionarios) | hemocentroService.js | João Pedro |
| users e acl (do RESTHeart); sai senhaHash | authService.js e restheartDb.js | Leonardo |

## Combinados da equipe

- Uma branch por artefato e Pull Request revisado por outro membro antes de entrar na main. Nada de push direto na main.
- Antes do Pull Request: npm run lint, npm test e npm run build sem erro, testes da service nova e as telas abertas no navegador. Os testes não renderizam telas: na Sprint 2, uma tela passou em todos os testes e abria em branco.
- Na primeira semana, cada um manda ao Leonardo as coleções e os campos novos, para entrarem nos índices e nas permissões do MongoDB.
- Service nova usa só db (find, findOne, insertOne, updateOne e deleteOne), nunca o banco direto; senão, a troca para o MongoDB quebra.
- Campos novos entram na Documentação de Estrutura de Dados (versão 3) e no diagrama de classes.
- Telas seguem o molde (Codigo/frontend/preview/telas.html) e o DESIGN.md, e funcionam no celular a partir de 360 px.

## Requisitos: onde cada um é atendido

Com a Sprint 3, todos os requisitos funcionais e não funcionais da documentação ficam atendidos.

| ID | Requisito | Onde |
|---|---|---|
| RF-01 | Notificação de campanha urgente | Sprint 3: artefatos 2 e 6 |
| RF-02 | Agendamento rápido | Sprint 2: agendar doação e horários |
| RF-03 | Feedback pós-doação | Sprint 3: artefato 4 |
| RF-04 | Quiz de pré-triagem | Sprint 2: pré-triagem |
| RF-05 | Busca de hemocentros próximos | Sprint 3: artefatos 6 e 7 |
| RF-06 | Conteúdo educativo | Sprint 3: artefato 5 |
| RF-07 | Criação de campanha | Sprint 1: criar campanha |
| RF-08 | Compartilhamento de campanha | Sprint 1: detalhes da campanha |
| RF-09 | Painel de acompanhamento | Sprint 3: artefatos 3 e 6 |
| RF-10 | Campanha por tipo sanguíneo | Sprint 1: criar campanha |
| RF-11 | Confirmação de presença | Sprint 2: confirmar agendamentos e perfil · Sprint 3: artefato 2 |
| RF-12 | Funil de mobilização | Sprint 3: artefato 3 |
| RF-13 | Lembrete de próxima doação | Sprint 3: artefatos 2, 4 e 6 |
| RF-14 | Impacto pós-doação | Sprint 3: artefato 4 |
| RF-15 | Espaço de reconhecimento | Sprint 3: artefato 4 |
| RNF-01 | Tempo de resposta da notificação | Sprint 3: artefato 2 (até 30 segundos com o app aberto) |
| RNF-02 | Usabilidade do agendamento | Sprint 2: agendar em quatro toques |
| RNF-03 | Clareza de linguagem | Sprint 2: pré-triagem · Sprint 3: artefato 5 |
| RNF-04 | Acessibilidade | todas as sprints: teclado, contraste e celular · Sprint 3: artefato 5 |
| RNF-05 | Atualização em tempo real | Sprint 3: artefato 3 (a cada 30 segundos) |
| RNF-06 | Disponibilidade | Sprint 3: artefato 1 (dados no servidor; a hospedagem pública fica fora do escopo da disciplina) |
| RNF-07 | Segurança de dados | Sprint 1: senha em bcrypt · Sprint 2: respostas de saúde não salvas · Sprint 3: artefato 1 |
| RNF-08 | Confiabilidade | Sprint 3: artefato 1 |
| RNF-09 | Precisão da próxima data | Sprint 3: artefato 4 |
| RNF-10 | Histórico acessível | Sprint 2: meus agendamentos |

## Fechamento do projeto

- Apresentação final (Divulgacao/Apresentacao) e vídeo de divulgação (Divulgacao/Video), com o fluxo completo rodando no MongoDB: cadastro, agendamento, confirmação, doação concluída, impacto e conquistas.
- Documentação final: Documentação de Estrutura de Dados versão 3, diagrama de classes atualizado (DiagramaDeClasses.png), README com as instruções do MongoDB e relatório da Sprint 3 com prints e quem fez o quê.
- Ensaio da apresentação com o app no MongoDB, em um computador diferente do de quem desenvolveu.
- A divisão dessas tarefas é feita na reunião de abertura da sprint.

## Projeto de implementação

### 1. Banco de dados real: MongoDB e RESTHeart

**Membro:** Leonardo Martins Macedo · **Tipo:** CI · **Requisitos:** RNF-06 (disponibilidade), RNF-07 (segurança de dados), RNF-08 (confiabilidade)  
**No diagrama de classes:** todas as classes: os documentos passam a ficar no MongoDB

**Esquema – Como os dados passam a andar (sem tela nova para o usuário)**

![Esquema – Como os dados passam a andar (sem tela nova para o usuário)](imagens/01-arquitetura.png)

1. Telas e services: nenhuma tela muda. As services continuam chamando db (find, findOne, insertOne, updateOne e deleteOne).
2. restheartDb.js: implementa as mesmas cinco funções com fetch (GET com ?filter, POST, PATCH e DELETE), envia o token e converte as respostas: {"$oid"} e {"$date"} viram texto, e as datas gravadas vão como {"$date"} para o MongoDB guardar Date. Trata 401 (sessão expirou), 403 (sem permissão) e 409 (valor repetido).
3. RESTHeart: login em POST /token, com os usuários na coleção users (a senha vira bcrypt no próprio servidor) e os papéis doador e hemocentro. Permissões por papel (ACL): o doador lê campanhas e grava só os próprios agendamentos; o hemocentro só altera as próprias campanhas, horários e agendados. Bloqueio de tentativas no servidor (429).
4. MongoDB: as coleções da Documentação de Estrutura de Dados e as novas desta sprint, com os índices únicos (e-mail e CPF de doadores; e-mail e CNPJ de hemocentros; horário e doador com agendamento ativo) e os índices de busca da seção 11.
5. docker-compose.yml e setup: docker compose up sobe o MongoDB e o RESTHeart. O setup cria coleções, índices, permissões e usuários de teste, e npm run seed:mongo grava os dados de exemplo com as datas contadas a partir de hoje, como o seed.js.
6. memoriaDb.js continua: VITE_FONTE_DADOS=memoria nos testes automáticos e para quem estiver sem Docker; restheart no uso de verdade e na apresentação.

**Tela – Login com a sessão do servidor (/login e /hemocentro/login)**

![Tela – Login com a sessão do servidor (/login e /hemocentro/login)](imagens/01-login-sessao.png)

1. Aviso "Sua sessão expirou": quando o RESTHeart responde 401 (token vencido), a pessoa volta ao login com este aviso e, depois de entrar, para a tela em que estava.
2. "Entrar": POST /token com e-mail e senha. O token e os dados públicos da sessão ficam no sessionStorage: recarregar a página (F5) não desloga mais. "Sair" apaga o token (DELETE /token).
3. Muitas tentativas: o bloqueio passa a ser do servidor (resposta 429 do RESTHeart), no lugar do bloqueio que hoje roda só no navegador.

**Estrutura de dados**

```text
Conta de login (coleção users do RESTHeart; a senha vira bcrypt no servidor):
{
  "_id": "carlos.silva@email.com",
  "password": "$2a$12$...",
  "roles": ["doador"],
  "perfilId": "65f1a2b3c4e5f6a7b8c9d001"
}

Permissão (coleção acl): o hemocentro só altera as próprias campanhas
{
  "_id": "hemocentroAlteraSuasCampanhas",
  "roles": ["hemocentro"],
  "predicate": "method(PATCH) and path-template('/campanhas/{id}')",
  "mongo": { "writeFilter": { "hemocentroId": "@user.perfilId" } },
  "priority": 100
}

Como o RESTHeart responde e como a service recebe:
{ "_id": { "$oid": "65f1a2b3c4e5f6a7b8c9d030" }, "data": { "$date": 1793404800000 } }
→ { "_id": "65f1a2b3c4e5f6a7b8c9d030", "data": "2026-10-28T00:00:00.000Z" }
```

> Os _id do seed já são ObjectId válidos (24 caracteres hexadecimais): links, testes e dados de exemplo continuam iguais. O exemplo de permissão segue a documentação do RESTHeart (mongoAclAuthorizer) e deve ser conferido na versão instalada.

> senhaHash sai de doadores e hemocentros: o cadastro cria a conta em users (POST /users, liberado para visitante só com o papel do próprio cadastro) e depois o documento do perfil. Atualiza as seções 4, 5 e 11 da Documentação de Estrutura de Dados.

**O que será implementado**

*Interface (telas)*

- Aviso "Sua sessão expirou" no login (LoginForm), que volta para a tela em que a pessoa estava.
- Sessão no sessionStorage: F5 não desloga; "Sair" apaga o token.
- Mensagem de erro com "Tentar de novo" nas telas que carregam dados, para quando o RESTHeart estiver fora do ar.

*Funcionalidade (regras, dados e testes)*

- Codigo/restheart: docker-compose.yml, script de setup (coleções, índices, ACL e usuários) e npm run seed:mongo com os dados de exemplo.
- restheartDb.js completo (as cinco funções), com conversão de EJSON, token e tratamento de 401, 403, 404 e 409.
- authService.js com login pelo RESTHeart (POST /token) e cadastro criando a conta em users; senhaHash sai das coleções.
- restheartDb.test.js com fetch simulado (sem servidor) e um roteiro de teste com o MongoDB ligado. npm test continua no banco em memória.

**Critérios de aceite (como testar)**

- [ ] Cadastrar, agendar e recarregar a página (F5): nada some e a pessoa continua logada.
- [ ] Dois navegadores diferentes veem os mesmos agendamentos e horários.
- [ ] E-mail repetido é barrado pelo índice único do banco (409), com a mensagem do cadastro.
- [ ] Um hemocentro não altera a campanha de outro nem chamando a API direto (403).
- [ ] Nenhuma senha aparece em doadores ou hemocentros; em users, só o hash.

### 2. Notificações e lembretes

**Membro:** Gabriel Mota Valério · **Tipo:** AI · **Requisitos:** RF-01 (campanha urgente), RF-11 (lembrete e confirmação de presença), RF-13 (próxima doação), RNF-01  
**No diagrama de classes:** Doador.visualizarCampanhas() e visualizarAgendamentos(); Agendamento.atualizarStatus()

**Tela – Notificações (/notificacoes, só doador; sino no menu)**

![Tela – Notificações (/notificacoes, só doador; sino no menu)](imagens/02-notificacoes.png)

1. Sino no menu com o número de notificações não lidas. Atualiza ao abrir o app e a cada 30 segundos com o app aberto (RNF-01).
2. "Marcar todas como lidas": guarda a hora da leitura no doador (notificacoesLidasEm) e zera o contador.
3. Lembrete do agendamento: aparece 24 horas antes do horário marcado, com dia, hora e local.
4. "Vou comparecer": o doador confirma a presença (RF-11). Na tela de agendados, o hemocentro vê "Presença confirmada".
5. Campanha urgente compatível: campanha ativa de prioridade crítica ou alta que aceita o tipo sanguíneo do doador, a até 20 km (sem localização, todas as críticas compatíveis). Leva à campanha.
6. Próxima doação: avisa quando faltarem 10 dias e quando o doador já puder doar de novo, com a data calculada pelo artefato 4 (RF-13).
7. Lidas e não lidas: as não lidas ficam com fundo destacado, e a lista vai da mais nova para a mais antiga.

**Estrutura de dados**

```text
O que a tela recebe (calculado na hora; não é uma coleção):
[
  { "tipo": "LEMBRETE_AGENDAMENTO", "titulo": "Seu agendamento é amanhã, às 08:00",
    "agendamentoId": "65f1a2b3c4e5f6a7b8c9d030", "criadaEm": "2026-11-08T11:00:00.000Z", "lida": false },
  { "tipo": "CAMPANHA_URGENTE", "titulo": "Campanha crítica para O+ a 4,2 km de você",
    "campanhaId": "65f1a2b3c4e5f6a7b8c9d009", "criadaEm": "2026-11-08T08:00:00.000Z", "lida": false },
  { "tipo": "PODE_DOAR", "titulo": "Você já pode doar de novo",
    "criadaEm": "2026-11-07T03:00:00.000Z", "lida": true }
]

PATCH doadores/65f1a2b3c4e5f6a7b8c9d001
{ "notificacoesLidasEm": "2026-11-08T13:20:00.000Z" }

PATCH agendamentos/65f1a2b3c4e5f6a7b8c9d030
{ "presencaConfirmadaEm": "2026-11-08T13:21:00.000Z" }
```

> As notificações não são uma coleção: são calculadas a cada abertura a partir de campanhas, agendamentos e da data da próxima doação, então nunca ficam desatualizadas. Lida = criada antes de notificacoesLidasEm. O tipo usa o enum novo TIPO_NOTIFICACAO.

> Campos novos na Documentação de Estrutura de Dados: doadores.notificacoesLidasEm e agendamentos.presencaConfirmadaEm (Date, opcionais). Sem servidor próprio, nada chega com o app fechado: e-mail e notificação push ficam fora do escopo. Service nova: notificacaoService.js.

**O que será implementado**

*Interface (telas)*

- Rota /notificacoes, só para doador, e sino com contador no MenuNavegacao (só doador).
- Lista de notificações com destaque para as não lidas e os botões de cada tipo.
- Selo "Presença confirmada" na tabela de agendados do hemocentro (AgendadosPage).

*Funcionalidade (regras, dados e testes)*

- notificacaoService.js: listarNotificacoes(usuario, agora, posicao) e marcarComoLidas(usuario).
- agendamentoService.confirmarPresenca(id, usuario): só o próprio doador, só PENDENTE ou CONFIRMADO, só até o horário.
- utils/notificacoes.js: funções puras que montam cada tipo de notificação e contam as não lidas.
- Testes de cada tipo (aparece e não aparece), da leitura e da confirmação de presença.

**Critérios de aceite (como testar)**

- [ ] Com agendamento amanhã, aparece o lembrete com dia, hora e local, e o sino mostra o número de não lidas.
- [ ] "Vou comparecer" grava a confirmação, e o hemocentro vê "Presença confirmada" nos agendados.
- [ ] Uma campanha crítica para o tipo do doador aparece em até 30 segundos; campanha de outro tipo não aparece.
- [ ] "Marcar todas como lidas" zera o contador, que continua zerado depois de sair e entrar.

### 3. Painel do hemocentro

**Membro:** Gabriel Sousa Aguiar · **Tipo:** AI · **Requisitos:** RF-09 (painel de acompanhamento), RF-12 (funil de mobilização), RNF-05 (atualização em tempo real)  
**No diagrama de classes:** Funcionario: acompanha as campanhas que o Hemocentro promove

**Tela – Painel do hemocentro (/inicio para hemocentro, no lugar da página provisória)**

![Tela – Painel do hemocentro (/inicio para hemocentro, no lugar da página provisória)](imagens/03-painel.png)

1. Resumo: agendados hoje, agendamentos esperando confirmação, doações concluídas no mês e horários livres na semana.
2. Escolha da campanha do funil: as campanhas do hemocentro, da mais recente para a mais antiga.
3. Funil: visualizações → interesses → agendamentos → doações concluídas, com a porcentagem de cada etapa em relação à anterior.
4. Atualização automática: busca os números de novo a cada 30 segundos, sem recarregar a página (RNF-05), e mostra há quanto tempo atualizou.
5. Tabela das campanhas: término, situação, tipos, visualizações, interesses e agendados. Cada linha abre a tela de agendados da campanha.
6. "Criar campanha".

**Estrutura de dados**

```text
Interação registrada (coleção nova interacoesCampanha):
{
  "_id": "65f1a2b3c4e5f6a7b8c9d050",
  "campanhaId": "65f1a2b3c4e5f6a7b8c9d009",
  "doadorId": "65f1a2b3c4e5f6a7b8c9d001",
  "tipo": "VISUALIZACAO",
  "dia": "2026-11-08T00:00:00.000Z"
}

Funil que a tela recebe (calculado):
{
  "campanhaId": "65f1a2b3c4e5f6a7b8c9d009",
  "visualizacoes": 1240,
  "interesses": 312,
  "agendamentos": 129,
  "concluidos": 96,
  "atualizadoEm": "2026-11-08T13:20:12.000Z"
}
```

> Uma interação por doador, campanha, tipo e dia (índice único): abrir a campanha dez vezes no mesmo dia conta uma visualização. tipo usa o enum novo TIPO_INTERACAO (VISUALIZACAO, INTERESSE). A visualização é gravada ao abrir os detalhes da campanha; o interesse, no "Tenho interesse" do Início (artefato 6) e ao abrir a tela de agendar.

> Service nova: painelService.js (resumo, funil e lista das campanhas) e registrarInteracao em campanhaService.js. Coleção nova na Documentação de Estrutura de Dados: interacoesCampanha.

**O que será implementado**

*Interface (telas)*

- PainelHemocentroPage em /inicio para o hemocentro (o doador vê o Início do artefato 6).
- Componente do funil com as barras e as porcentagens; resumo e tabela das campanhas.
- Atualização a cada 30 segundos, com o indicador de quando atualizou.

*Funcionalidade (regras, dados e testes)*

- painelService.js: resumirDia(hemocentro, agora), funilDaCampanha(campanhaId, hemocentro) e listarCampanhasComNumeros(hemocentro).
- campanhaService.registrarInteracao(campanhaId, tipo, usuario), com o limite de uma por dia.
- COLECAO.INTERACOES_CAMPANHA e TIPO_INTERACAO em enums.js; visualização gravada ao abrir os detalhes da campanha.
- Testes da contagem, do limite por dia e da permissão do hemocentro.

**Critérios de aceite (como testar)**

- [ ] Abrir a campanha como doador soma 1 em Visualizações, só uma vez por dia.
- [ ] Com o painel aberto, um agendamento novo aparece em até 30 segundos, sem recarregar.
- [ ] As porcentagens do funil batem com os números da tabela.
- [ ] Outro hemocentro não vê os números da campanha.

### 4. Depois da doação: impacto, conquistas e próxima doação

**Membro:** Henrique Ignacio Ferreira Souza · **Tipo:** AI · **Requisitos:** RF-03 (feedback pós-doação), RF-14 (impacto), RF-15 (reconhecimento), RNF-09 (precisão)  
**No diagrama de classes:** Doador: rank (RankDoador) e qtdDoacoes

**Tela 1 – Meus agendamentos com impacto e próxima doação (/agendamentos)**

![Tela 1 – Meus agendamentos com impacto e próxima doação (/agendamentos)](imagens/04-meus-agendamentos-impacto.png)

1. Impacto da última doação: aparece quando o hemocentro conclui a doação, com data, tipo sanguíneo, hemocentro e campanha.
2. Dados agregados (RF-14): doações do mesmo tipo concluídas no hemocentro no mês, pessoas que podem ser ajudadas (até 4 por doação) e o total de doações do doador.
3. Próxima doação: a data a partir da qual pode doar de novo, pelos intervalos do Ministério da Saúde: 60 dias para homens e 90 dias para mulheres (RNF-09).
4. Limite anual: até 4 doações em 12 meses para homens e 3 para mulheres. Mostra quantas ainda cabem.
5. Convite para agendar (RF-03): "Ver campanhas" quando já puder doar; antes disso, a contagem de dias.
6. Atalho para as conquistas, com o nível atual e quanto falta para o próximo.

**Tela 2 – Conquistas (/conquistas, só doador)**

![Tela 2 – Conquistas (/conquistas, só doador)](imagens/04-conquistas.png)

1. Nível atual e barra até o próximo nível, pelas faixas de utils/rank.js.
2. Conquista alcançada, com a data em que foi conquistada.
3. Conquista a alcançar, com o que falta.

**Estrutura de dados**

```text
PATCH doadores/65f1a2b3c4e5f6a7b8c9d001
{ "sexo": "MASCULINO" }

O que a tela recebe (calculado a partir dos agendamentos concluídos):
{
  "ultimaDoacao": { "data": "2026-11-05T00:00:00.000Z", "tipoSanguineo": "O_POSITIVO",
                    "hemocentro": "Hemocentro Regional de Contagem" },
  "impacto": { "doacoesDoTipoNoMes": 48, "pessoasAjudadas": 192 },
  "proximaDoacao": { "aPartirDe": "2027-01-04", "intervaloDias": 60, "doacoesRestantesNoAno": 1 },
  "conquistas": [
    { "id": "PRIMEIRA_DOACAO", "conquistadaEm": "2025-03-12" },
    { "id": "CINCO_DOACOES", "falta": 1 }
  ]
}
```

> Campo novo: doadores.sexo (enum novo SEXO: MASCULINO, FEMININO; opcional), perguntado no Perfil. Sem a resposta, vale a regra mais cuidadosa: 90 dias e 3 doações por ano. Funções puras novas: utils/proximaDoacao.js (proximaDataElegivel e doacoesRestantesNoAno), usada também pelos artefatos 2 e 6, e utils/conquistas.js.

> Conquistas e impacto não são salvos: são calculados a partir dos agendamentos concluídos, então nunca ficam desatualizados. Service nova: impactoService.js.

**O que será implementado**

*Interface (telas)*

- Caixas de impacto e de próxima doação em MeusAgendamentosPage.
- Rota /conquistas, só para doador, com o nível e a lista de conquistas.
- Campo "Sexo" no Perfil (Masculino, Feminino ou Prefiro não informar), combinado com o Igor.

*Funcionalidade (regras, dados e testes)*

- utils/proximaDoacao.js: proximaDataElegivel e doacoesRestantesNoAno, com testes nos limites (59 e 60 dias, 89 e 90, quarta doação no ano).
- utils/conquistas.js: lista de conquistas e o que falta para cada uma, com testes.
- impactoService.js: doações do mesmo tipo concluídas no hemocentro no mês.
- SEXO em enums.js e o campo no validarPerfil.

**Critérios de aceite (como testar)**

- [ ] Depois de o hemocentro concluir a doação, o doador vê a caixa de impacto com os números do mês.
- [ ] A data da próxima doação respeita 60 ou 90 dias e o limite anual; sem sexo informado, usa 90 dias.
- [ ] O convite para agendar só aparece quando o doador já pode doar.
- [ ] Uma conquista nova aparece logo que a doação é concluída.

### 5. Quizzes informativos

**Membro:** João Pedro Oliveira Monteiro Moura · **Tipo:** AI · **Requisitos:** RF-06 (conteúdo educativo), RNF-03 (clareza de linguagem), RNF-04 (acessibilidade)  
**No diagrama de classes:** reaproveita o quiz de Doador.responderPreTriagem()

**Tela 1 – Lista de quizzes (/quiz; item "Quiz" do menu)**

![Tela 1 – Lista de quizzes (/quiz; item "Quiz" do menu)](imagens/05-quizzes.png)

1. Cards dos quatro quizzes: tipo sanguíneo e compatibilidade, verdade ou mito, antes de doar e depois de doar.
2. Melhor resultado de cada quiz, guardado só no navegador do doador.
3. A pré-triagem continua aqui, no fim da página.

**Tela 2 – Pergunta do quiz (/quiz/:id)**

![Tela 2 – Pergunta do quiz (/quiz/:id)](imagens/05-pergunta.png)

1. Progresso: número da pergunta, total e acertos até agora.
2. Opções de resposta (uma só), que funcionam com teclado.
3. Explicação logo depois de responder: diz se acertou e explica em linguagem simples, com a fonte (Ministério da Saúde ou hemocentro).
4. "Próxima pergunta"; na última, o resultado com os acertos, "Jogar de novo" e "Voltar aos quizzes".

**Estrutura de dados**

```text
Pergunta (constants/quizzes.js; conteúdo fixo, não é coleção):
{
  "quiz": "verdade-ou-mito",
  "pergunta": "Quem doa sangue engorda ou emagrece.",
  "opcoes": ["Verdade", "Mito"],
  "correta": "Mito",
  "explicacao": "A doação não muda o peso. O corpo repõe o volume de sangue doado em poucos dias.",
  "fonte": "Ministério da Saúde"
}

Melhor resultado (localStorage, chave vemdoar.quizzes):
{ "verdade-ou-mito": { "acertos": 7, "total": 8 } }
```

> Conteúdo fixo em constants/quizzes.js: pelo menos 8 perguntas por quiz, cada uma com explicação e fonte, revisadas por outro membro antes do Pull Request. Reaproveita ProgressoQuiz, OpcoesPergunta e CartaoPergunta da pré-triagem.

> O resultado não vai para o banco: é só para o doador acompanhar (localStorage, com try/catch para o navegador que bloquear). O menu "Quiz" passa a abrir a lista; a pré-triagem continua em /pre-triagem.

**O que será implementado**

*Interface (telas)*

- Rotas /quiz (lista) e /quiz/:id (jogo); o item "Quiz" do menu passa a abrir a lista.
- Tela de resultado com os acertos, "Jogar de novo" e "Voltar aos quizzes".
- Explicação depois de cada resposta, lida pelo leitor de tela.

*Funcionalidade (regras, dados e testes)*

- constants/quizzes.js com os quatro quizzes, pelo menos 8 perguntas cada, com explicação e fonte.
- utils/quiz.js: corrigir a resposta, somar os acertos e comparar com o melhor resultado, com testes.
- Melhor resultado no localStorage, com try/catch para o navegador que bloquear.

**Critérios de aceite (como testar)**

- [ ] Cada resposta mostra na hora se acertou e a explicação, com a fonte.
- [ ] O resultado final mostra acertos e total, e o melhor resultado aparece na lista ao voltar.
- [ ] O quiz funciona só com teclado.
- [ ] A pré-triagem continua abrindo a partir da lista.

### 6. Início do doador

**Membro:** Igor Rodrigo Costa · **Tipo:** AI · **Requisitos:** RF-05 (hemocentros próximos), RF-01 (campanha urgente em destaque), RF-09 (interesse), RF-13  
**No diagrama de classes:** Doador.visualizarCampanhas()

**Tela 1 – Início (/inicio para doador, no lugar da página provisória)**

![Tela 1 – Início (/inicio para doador, no lugar da página provisória)](imagens/06-inicio-doador.png)

1. Destaque: a campanha ativa mais urgente que aceita o tipo do doador (a mais perto, em caso de empate), com distância, prazo e hemocentro.
2. "Agendar doação": abre a tela de agendar da campanha (Sprint 2).
3. "Tenho interesse": registra o interesse (artefato 3) e vira "Interesse registrado".
4. Outras campanhas para o tipo do doador, da mais urgente para a menos urgente.
5. Próxima doação possível: "Hoje" ou a contagem de dias, com a data (função do artefato 4) e o nível do doador.
6. Hemocentro mais próximo, com mapa, endereço, distância e telefone; "Ver todos os hemocentros" abre a tela 2.
7. Sino com o número de notificações não lidas (artefato 2).
8. Chamada para a pré-triagem.

**Tela 2 – Hemocentros perto de você (/hemocentros, só doador)**

![Tela 2 – Hemocentros perto de você (/hemocentros, só doador)](imagens/06-hemocentros-proximos.png)

1. Lista dos hemocentros do mais perto para o mais longe, com endereço, telefone, distância e número de campanhas ativas.
2. "Como chegar": abre a rota no Google Maps.
3. Sem localização: ordem alfabética, com um aviso para permitir.

**Estrutura de dados**

```text
O que a tela recebe (calculado; não cria coleção):
{
  "destaque": { "_id": "65f1a2b3c4e5f6a7b8c9d011", "nomeCampanha": "Estoque de O+ em nível crítico",
                "prioridade": "CRITICA", "distanciaKm": 4.2, "interesseRegistrado": false },
  "outras": [
    { "_id": "65f1a2b3c4e5f6a7b8c9d009", "nomeCampanha": "Estoque regular de A+ e O+", "prioridade": "MEDIA" }
  ],
  "proximaDoacao": { "podeDoar": true, "aPartirDe": "2026-11-02" },
  "hemocentroMaisProximo": { "_id": "65f1a2b3c4e5f6a7b8c9d002",
                             "nome": "Hemocentro Central de Belo Horizonte",
                             "distanciaKm": 2.9, "telefone": "(31) 3212-3456" }
}
```

> Junta campanhas (utils/campanhas.js), localização (localizacaoService.js), a próxima doação (artefato 4) e as interações (artefato 3). Substitui a página provisória de Início do doador; para o hemocentro, o Início passa a ser o painel (artefato 3).

> Sem permissão de localização, o destaque é escolhido só pela urgência e a distância aparece como "—", como na lista de campanhas. Lista pública de hemocentros sem CNPJ, e-mail ou senha: hemocentroService.listarHemocentrosPublicos().

**O que será implementado**

*Interface (telas)*

- InicioDoadorPage em /inicio para doador e rota /hemocentros.
- Componentes DestaqueCampanha, ProximaDoacao e HemocentroProximo.
- Apaga a página provisória (InicioProvisorio) junto com o painel do artefato 3.

*Funcionalidade (regras, dados e testes)*

- utils/inicio.js: escolherDestaque(campanhas, doador, distancias) e ordenarHemocentros(hemocentros, posicao), funções puras com testes.
- hemocentroService.listarHemocentrosPublicos(): sem login, CNPJ ou e-mail.
- "Tenho interesse" chama registrarInteracao (artefato 3); a próxima doação usa proximaDataElegivel (artefato 4).

**Critérios de aceite (como testar)**

- [ ] O destaque é sempre uma campanha ativa que aceita o tipo do doador; sem nenhuma, aparece um convite para ver todas.
- [ ] "Tenho interesse" soma 1 em Interesses no painel do hemocentro, uma vez por dia.
- [ ] Os hemocentros saem do mais perto para o mais longe; sem localização, em ordem alfabética, com aviso.
- [ ] A próxima doação no Início mostra a mesma data de Meus agendamentos.

### 7. Dados e equipe do hemocentro

**Membro:** João Pedro Oliveira Monteiro Moura · **Tipo:** CI · **Requisitos:** RF-05 (endereço e telefone dos hemocentros), base do RF-02 (enfermeiro para abrir horários)  
**No diagrama de classes:** Hemocentro (telefone, endereco, localColeta) aloca Funcionario e Enfermeiro

**Tela – Dados e equipe (/hemocentro/equipe, só hemocentro; item "Equipe" no menu)**

![Tela – Dados e equipe (/hemocentro/equipe, só hemocentro; item "Equipe" no menu)](imagens/07-equipe-hemocentro.png)

1. Telefone: máscara (00) 0000-0000 ou (00) 00000-0000. Aparece para o doador nos detalhes da campanha.
2. Endereço: ao mudar, as distâncias que o doador vê passam a usar o endereço novo.
3. CNPJ e e-mail de login aparecem, mas não são editáveis.
4. "Salvar alterações": grava só os campos alterados (PATCH) e fica habilitado só quando algo mudou.
5. "Adicionar": janela com nome, data de nascimento, registro (COREN para enfermeiro) e cargo.
6. Lista da equipe: nome, registro, cargo e "Remover", com confirmação.
7. Regra de remoção: enfermeiro com horários livres no futuro não pode ser removido; a mensagem diz quantos horários ele tem.

**Estrutura de dados**

```text
PATCH hemocentros/65f1a2b3c4e5f6a7b8c9d008
{
  "telefone": "(31) 3391-2200",
  "localColeta": "Térreo - Sala de Coleta",
  "funcionarios": [
    { "nome": "Rafael Nunes Teixeira", "dataNascimento": "1991-07-23T00:00:00.000Z",
      "registro": "COREN-MG 654321", "cargo": "ENFERMEIRO" },
    { "nome": "Paula Andrade", "dataNascimento": "1994-02-11T00:00:00.000Z",
      "registro": "COREN-MG 778899", "cargo": "ENFERMEIRO" }
  ]
}
```

> Segue a seção 5 da Documentação de Estrutura de Dados: funcionarios continua embutida no hemocentro, e o registro não se repete no mesmo hemocentro. Funções novas em hemocentroService.js: atualizarDadosHemocentro, adicionarFuncionario e removerFuncionario (só o próprio hemocentro).

> Fecha a pendência das Sprints 1 e 2: hoje o telefone e o local de coleta ficam vazios depois do cadastro, e só os hemocentros do seed têm enfermeiro para abrir horários.

**O que será implementado**

*Interface (telas)*

- Rota /hemocentro/equipe e item "Equipe" no menu do hemocentro.
- Formulário de dados, lista da equipe e janela de adicionar funcionário (componente Dialogo).
- Confirmação antes de remover.

*Funcionalidade (regras, dados e testes)*

- hemocentroService.js: atualizarDadosHemocentro, adicionarFuncionario e removerFuncionario.
- validarDadosHemocentro e validarFuncionario em validacoes.js (telefone com DDD, endereço, registro único, cargo do enum).
- Regra de remoção consultando horariosDisponiveis; testes de cada regra e da permissão.

**Critérios de aceite (como testar)**

- [ ] Telefone e local de coleta salvos aparecem nos detalhes da campanha para o doador.
- [ ] Um hemocentro recém-cadastrado adiciona um enfermeiro e já consegue abrir horários.
- [ ] Registro repetido no mesmo hemocentro é recusado, com mensagem.
- [ ] Enfermeiro com horários futuros não pode ser removido.
