# Sprint 3: relatório de entrega

**Projeto:** VemDoar · Trabalho Interdisciplinar 2 · ICEI PUC Minas · equipe 6 "O.K"
**Desenvolvimento:** 08/11/2026 a 15/11/2026 · **Integração na `main`:** 15/11/2026

Este documento registra o que a Sprint 3, a última do projeto, entregou: quem fez cada parte (a partir dos
Pull Requests e dos commits de cada membro), o que precisou ser ajustado para juntar as partes, como testar
cada funcionalidade e o que fica como próximo passo. O planejamento da sprint está em
[`Sprint3.md`](Sprint3.md) (PDF no modelo da PUC: [`PlanejamentoSprint3.pdf`](PlanejamentoSprint3.pdf)).

![Início do doador: campanha crítica para o tipo sanguíneo dele, próxima doação, conquistas e hemocentro mais próximo](imagens/entrega/02-inicio-doador.png)

## Sumário

1. [Entregas](#entregas)
2. [Requisitos atendidos](#requisitos-atendidos)
3. [Telas](#telas)
4. [Quem fez o quê](#quem-fez-o-quê)
5. [Integração](#integração)
6. [Ajustes depois da integração](#ajustes-depois-da-integração)
7. [Como testar](#como-testar)
8. [Fechamento do projeto](#fechamento-do-projeto)
9. [Próximos passos](#próximos-passos)

---

## Entregas

Os 7 artefatos planejados estão na `main` e funcionando, no banco em memória e no MongoDB.

| # | Artefato | Tipo | Responsável | Status | Onde está |
|---|---|---|---|---|---|
| 1 | Banco de dados real: MongoDB e RESTHeart | CI | Leonardo Martins Macedo | ✅ | `Codigo/restheart/` · `restheartDb.js`, `authService.js`, `scripts/configurar-mongo.mjs` |
| 2 | Notificações e lembretes | AI | Gabriel Mota Valério | ✅ | `/notificacoes` e sino do menu · `notificacaoService.js`, `utils/notificacoes.js` |
| 3 | Painel do hemocentro | AI | Gabriel Sousa Aguiar | ✅ | `/inicio` do hemocentro · `painelService.js`, `utils/painel.js` |
| 4 | Depois da doação: impacto, conquistas e próxima doação | AI | Henrique Ignacio Ferreira Souza | ✅ | `/agendamentos` e `/conquistas` · `impactoService.js`, `utils/proximaDoacao.js`, `utils/conquistas.js` |
| 5 | Quizzes informativos | AI | João Pedro Oliveira Monteiro Moura | ✅ | `/quiz` e `/quiz/:id` · `constants/quizzes.js`, `utils/quiz.js` |
| 6 | Início do doador | AI | Igor Rodrigo Costa | ✅ | `/inicio` do doador e `/hemocentros` · `utils/inicio.js`, `listarHemocentrosPublicos` |
| 7 | Dados e equipe do hemocentro | CI | João Pedro Oliveira Monteiro Moura | ✅ | `/hemocentro/equipe` · `hemocentroService.js` |

CI = Cadastro de Informações · AI = Apresentação de Informação

**Qualidade do código na `main` (15/11/2026):** 554 testes automáticos passando em 31 arquivos (eram 370
no fim da Sprint 2), lint sem avisos, build sem erros, e todas as telas do doador e do hemocentro abertas
no navegador, no computador e em 360 px de largura, sem erros no console.

---

## Requisitos atendidos

Com a Sprint 3, todos os requisitos da documentação têm uma tela ou regra que os atende.

| ID | Requisito | Onde é atendido | Sprint |
|---|---|---|---|
| RF-01 | Notificação de campanha urgente | Sino e `/notificacoes`; destaque no Início | 3 |
| RF-02 | Agendamento rápido | Agendar doação e horários do hemocentro | 2 |
| RF-03 | Feedback pós-doação | Caixa de impacto e convite para agendar em Meus agendamentos | 3 |
| RF-04 | Quiz de pré-triagem | `/pre-triagem` | 2 |
| RF-05 | Busca de hemocentros próximos | `/hemocentros` e "Hemocentro mais próximo" no Início | 3 |
| RF-06 | Conteúdo educativo | Quatro quizzes em `/quiz` | 3 |
| RF-07 | Criação de campanha | `/campanhas/nova` | 1 |
| RF-08 | Compartilhamento de campanha | "Compartilhar" nos detalhes da campanha | 1 |
| RF-09 | Painel de acompanhamento | Painel do hemocentro; "Tenho interesse" no Início | 3 |
| RF-10 | Campanha por tipo sanguíneo | Tipos aceitos na campanha | 1 |
| RF-11 | Confirmação de presença | Lembrete com "Vou comparecer"; selo "Presença confirmada" nos agendados | 2 e 3 |
| RF-12 | Funil de mobilização | Funil do painel: visualizações → interesses → agendamentos → doações | 3 |
| RF-13 | Lembrete de próxima doação | Notificações "faltam 10 dias" e "já pode doar"; Início e Meus agendamentos | 3 |
| RF-14 | Impacto pós-doação | Doações no hemocentro no mês e pessoas que podem ser ajudadas | 3 |
| RF-15 | Espaço de reconhecimento | Níveis e seis selos em `/conquistas`, no menu e no Início | 3 |
| RNF-01 | Tempo de resposta da notificação | Busca ao abrir o app e a cada 30 segundos | 3 |
| RNF-02 | Usabilidade do agendamento | Dia, horário e confirmação | 2 |
| RNF-03 | Clareza de linguagem | Explicação e fonte em cada resposta dos quizzes | 2 e 3 |
| RNF-04 | Acessibilidade | Teclado, contraste e leitor de tela; telas a partir de 360 px | 1 a 3 |
| RNF-05 | Atualização em tempo real | Painel atualiza a cada 30 segundos, sem recarregar | 3 |
| RNF-06 | Disponibilidade | Dados no servidor (MongoDB); publicação preparada (`vercel.json` e `render.yaml`) | 3 |
| RNF-07 | Segurança de dados | Senha com hash no servidor, token, permissões por perfil, bloqueio de tentativas | 1 a 3 |
| RNF-08 | Confiabilidade | Dados no MongoDB, índices únicos, erros 401/403/409 tratados | 3 |
| RNF-09 | Precisão da próxima data | 60 ou 90 dias e limite anual, com testes nos limites | 3 |
| RNF-10 | Histórico acessível | Meus agendamentos | 2 |

Dois requisitos ficam atendidos dentro do escopo combinado no planejamento: as notificações (RF-01 e
RNF-01) chegam com o VemDoar aberto, sem push nem e-mail, e a disponibilidade (RNF-06) está preparada,
mas a publicação na internet ainda não foi ativada.

---

## Telas

Prints da aplicação rodando com os dados de exemplo (navegador em 1440 px; celular em 390 px).

### Início do doador (Igor)

A campanha ativa mais urgente para o tipo sanguíneo do doador fica em destaque, com distância e prazo.
Ao lado, a próxima doação possível, o resumo das conquistas e o hemocentro mais próximo.

![Início do doador](imagens/entrega/02-inicio-doador.png)

| Hemocentros perto de você | No celular |
|---|---|
| ![Lista de hemocentros do mais perto para o mais longe](imagens/entrega/07-hemocentros-proximos.png) | <img src="imagens/entrega/15-celular-inicio.png" width="220" alt="Início do doador no celular"> |

### Notificações e lembretes (Gabriel Mota)

O sino do menu mostra quantas notificações não foram lidas. O lembrete aparece 24 horas antes do
agendamento, com o botão "Vou comparecer"; o hemocentro passa a ver "Presença confirmada".

| Lembrete | Presença confirmada (hemocentro) |
|---|---|
| ![Notificação de lembrete com o botão Vou comparecer](imagens/entrega/03-notificacoes.png) | ![Lista de agendados com o selo Presença confirmada](imagens/entrega/11-agendados-presenca.png) |

### Painel do hemocentro (Gabriel Sousa Aguiar)

Resumo do dia, funil de cada campanha com as porcentagens entre as etapas e tabela das campanhas. Os
números se atualizam a cada 30 segundos.

![Painel do hemocentro com o funil da campanha](imagens/entrega/10-painel-hemocentro.png)

### Impacto, conquistas e próxima doação (Henrique)

Depois que o hemocentro conclui a doação, o doador vê o impacto, a data da próxima doação (60 dias para
homens, 90 para mulheres) e quantas doações ainda cabem no ano. As conquistas mostram o nível e os selos.

| Meus agendamentos | Conquistas |
|---|---|
| ![Caixa de impacto e próxima doação](imagens/entrega/08-impacto-proxima-doacao.png) | ![Tela de conquistas com o nível e os selos](imagens/entrega/09-conquistas.png) |

### Quizzes informativos (João Pedro)

Quatro quizzes, com 33 perguntas no total. Cada resposta mostra na hora se acertou, com a explicação e a
fonte. A pré-triagem continua no fim da lista.

| Lista de quizzes | Pergunta respondida |
|---|---|
| ![Lista com os quatro quizzes](imagens/entrega/05-quizzes.png) | ![Pergunta do quiz Verdade ou mito com a explicação](imagens/entrega/06-quiz-pergunta.png) |

### Dados e equipe do hemocentro (João Pedro)

Telefone, endereço e local de coleta, mostrados ao doador nos detalhes da campanha, e a equipe com os
enfermeiros que abrem horários.

![Tela de dados e equipe do hemocentro](imagens/entrega/13-dados-e-equipe.png)

### Horários em calendário e perfil com sexo

O calendário mostra, em cada dia do mês, quantos horários estão livres e reservados. No Perfil, o campo
"Sexo" (opcional) define o intervalo entre doações.

| Horários de atendimento | Perfil |
|---|---|
| ![Calendário com os horários livres e reservados](imagens/entrega/12-horarios-calendario.png) | ![Perfil do doador com o campo Sexo](imagens/entrega/14-perfil-sexo.png) |

---

## Quem fez o quê

### Leonardo Martins Macedo (artefato 1: banco de dados)

- `services/db/restheartDb.js`: as cinco funções do `db` (find, findOne, insertOne, updateOne e
  deleteOne) pelo RESTHeart, com conversão de `$oid` e `$date` e tratamento de 401 (sessão expirou), 403
  (sem permissão) e 409 (valor repetido).
- Login pelo servidor (`POST /token`), sessão no `sessionStorage` (F5 não desloga mais), "Sua sessão
  expirou" e bloqueio de tentativas pelo servidor (429).
- `Codigo/restheart/docker-compose.yml` e `acl.json` (permissões por perfil), e
  `scripts/configurar-mongo.mjs`: coleções, índices únicos, permissões, contas de teste e dados de exemplo
  (`npm run seed:mongo`).
- "Tentar de novo" nas telas quando o servidor cai, roteiro de teste no MongoDB e a Documentação de
  Estrutura de Dados em PDF.
- Integração da sprint (seção abaixo), calendário de horários, conquistas no menu e no Início, diagrama
  de classes, arquivos de publicação (`vercel.json` e `render.yaml`) e documentação final.

### Gabriel Mota Valério (artefato 2: notificações)

- `NotificacoesPage`, `CartaoNotificacao`, `SinoNotificacoes` e `useNotificacoes` (busca ao abrir e a
  cada 30 segundos).
- `notificacaoService.js` e `utils/notificacoes.js`: lembrete 24 horas antes, campanha urgente compatível a
  até 20 km, "faltam 10 dias" e "já pode doar"; lidas e não lidas por `notificacoesLidasEm`.
- `agendamentoService.confirmarPresenca` e o selo "Presença confirmada" na tabela de agendados.
- Enum `TIPO_NOTIFICACAO`, testes de cada tipo e campos novos na Estrutura de Dados.

### Gabriel Sousa Aguiar (artefato 3: painel do hemocentro)

- `PainelHemocentroPage` com `ResumoPainel`, `FunilCampanha`, `TabelaCampanhasPainel` e
  `IndicadorAtualizacao`.
- `painelService.js` e `utils/painel.js`: resumo do dia, funil e campanhas com números.
- `campanhaService.registrarInteracao` (uma visualização ou interesse por doador por dia) e a coleção
  `interacoesCampanha`, com índice único e permissões no MongoDB.
- Testes de contagem, do limite por dia e da permissão do hemocentro.

### Henrique Ignacio Ferreira Souza (artefato 4: depois da doação)

- `ImpactoDoacao`, `CaixaProximaDoacao` e `NivelDoador` em Meus agendamentos; `ConquistasPage` e
  `ConquistaItem`.
- `utils/proximaDoacao.js` (60 ou 90 dias e limite anual de 4 ou 3 doações, com testes nos limites),
  `utils/conquistas.js` e `impactoService.js`.
- Campo "Sexo" no Perfil (enum `SEXO`) e na validação do perfil.

### João Pedro Oliveira Monteiro Moura (artefatos 5 e 7: quizzes e equipe)

- `QuizzesPage` e `QuizPage`, com `constants/quizzes.js` (quatro quizzes, 33 perguntas com explicação e
  fonte) e `utils/quiz.js` (correção, acertos e melhor resultado no navegador).
- Ajustes na pré-triagem (`PreTriagemPage`, `ResultadoPreTriagem`).
- `EquipePage`, `DadosHemocentroForm`, `ListaEquipe` e as janelas de adicionar e remover funcionário.
- `hemocentroService`: `atualizarDadosHemocentro`, `adicionarFuncionario`, `removerFuncionario` e
  `contarHorariosFuturos` (avisa, antes de remover um enfermeiro, quantos horários futuros ele tem), com
  testes.

### Igor Rodrigo Costa (artefato 6: Início do doador)

- `InicioDoadorPage` com `DestaqueCampanha`, `ProximaDoacao` e `HemocentroProximo`; `HemocentrosPage`.
- `utils/inicio.js` (`escolherDestaque` e `ordenarHemocentros`) e `useDadosInicio`, com testes.
- `hemocentroService.listarHemocentrosPublicos` (sem CNPJ, e-mail ou senha) e
  `campanhaService.interesseRegistradoHoje`.
- Troca da página provisória de Início pelo Início do doador e pelo painel do hemocentro.

---

## Integração

Em 15/11 o painel (artefato 3) já estava na `main`, e os artefatos 2, 4, 5, 6 e 7 estavam em quatro Pull
Requests abertos (#22 a #25). As partes foram juntadas na branch `integracao-sprint3`, nesta ordem:
Henrique → Gabriel Mota → João Pedro → Igor, porque os artefatos 2 e 6 usam a próxima doação do
artefato 4. Problemas encontrados e o que foi feito:

| Problema | O que foi feito |
|---|---|
| Conflitos em `App.jsx`, `enums.js`, `Icone.jsx`, `MenuNavegacao.jsx`, `validacoes.js` e READMEs: cada branch tinha sido criada antes das outras entrarem | Mantidas as rotas, enums, ícones e itens de menu de todos |
| O Início (artefato 6) trazia cópias próprias das notificações e da próxima doação, porque as originais ainda não estavam prontas. A `proximaDataElegivel` da cópia recebia `(doador, agendamentos)`; a do Henrique, `(datas, sexo)` | Ficaram as versões oficiais (Gabriel Mota e Henrique). O Início passou a usar a função do Henrique e mostra a mesma data de Meus agendamentos |
| O cálculo de próxima doação das notificações era provisório e não contava o limite anual | Passou a usar `utils/proximaDoacao.js` |
| Rota `/notificacoes` duplicada, ícone `sino` duplicado e item "Notificações" no menu ao lado do sino | Uma rota, um ícone e só o sino |
| Um `package.json` com Tailwind e um `package-lock.json` soltos fora de `Codigo/frontend` | Removidos; o projeto não usa Tailwind |
| Os testes de "Vou comparecer" escritos junto com o Início esperavam códigos de erro diferentes dos da função oficial | Testes ajustados para os códigos oficiais |
| No MongoDB, o painel mostrava "Não foi possível carregar o painel" (403 em `interacoesCampanha`). O script de configuração parava ao rodar pela segunda vez: tentava apagar um índice ainda inexistente, o RESTHeart respondia 500 e as permissões novas nunca eram gravadas | O script passou a consultar os índices antes de apagar; agora pode rodar quantas vezes for preciso, e as 21 permissões são aplicadas |

Testes automáticos: **370 → 554**.

---

## Ajustes depois da integração

Pedidos da equipe depois de ver tudo junto:

- **Conquistas mais fáceis de achar:** item "Conquistas" no menu, cartão "Suas conquistas" no Início
  (nível, barra, próxima conquista e os seis selos) e a tela de conquistas refeita com selos ilustrados,
  "Próxima conquista" com barra de progresso e convite para a próxima doação.
- **Calendário nos horários do hemocentro:** grade do mês com livres e reservados em cada dia; clicar
  num dia abre os horários dele.
- **Nova ilustração** na tela de boas-vindas, em alta resolução.
- **Publicação preparada:** `Codigo/frontend/vercel.json` (site na Vercel) e `render.yaml` (RESTHeart no
  Render, com o banco no MongoDB Atlas).
- **Diagrama de classes** atualizado (`DiagramaDeClasses.png`), gerado por `Documentacao/gerar-diagrama.py`.

---

## Como testar

### Rodar

```bash
cd Codigo/frontend
npm install
npm run dev        # abre em http://localhost:5173
```

Sem `.env`, os dados ficam em memória (F5 restaura os dados de exemplo). Para testar no MongoDB:

```bash
cd Codigo/restheart
docker compose up -d
cd ../frontend
npm run seed:mongo                 # cria coleções, permissões e dados de exemplo
```

e crie `Codigo/frontend/.env` com `VITE_FONTE_DADOS=restheart`. Para não marcar o "Não sou um robô" a cada
login, acrescente `VITE_RECAPTCHA_ATIVO=false`.

| Perfil | Onde entrar | E-mail | Senha |
|---|---|---|---|
| Doador (O+, 3 doações) | `/login` | `carlos.silva@email.com` | `doador123` |
| Doadora (O−, agendamento amanhã) | `/login` | `maria.souza@email.com` | `doadora123` |
| Hemocentro (Belo Horizonte) | `/hemocentro/login` | `contato@hemocentrobh.org` | `hemocentro123` |
| Hemocentro (Contagem) | `/hemocentro/login` | `contato@hemocentrocontagem.org` | `hemocentro123` |

### Roteiro

**Início do doador (artefato 6)**
1. Entre como Maria. O destaque é a campanha crítica de O−; permita a localização para ver a distância.
2. Clique em "Tenho interesse": vira "Interesse registrado".
3. "Ver todos os hemocentros" abre a lista, do mais perto para o mais longe.

**Notificações (artefato 2)**
1. Ainda como Maria, o sino mostra 1. Abra: o lembrete do agendamento de amanhã.
2. Clique em "Vou comparecer". Saia, entre como hemocentro de Belo Horizonte e abra os agendados da
   campanha de O−: aparece "Presença confirmada".
3. Volte como Maria e clique em "Marcar todas como lidas": o contador zera e continua zerado depois de
   sair e entrar.

**Painel (artefato 3)**
1. Como hemocentro de Belo Horizonte, o Início é o painel. Escolha a campanha de O− no funil.
2. Em outra janela, entre como doador e abra essa campanha: em até 30 segundos o painel soma uma
   visualização, sem recarregar. Abrir de novo no mesmo dia não soma.
3. Entre como hemocentro de Contagem: ele não vê os números das campanhas de Belo Horizonte.

**Depois da doação (artefato 4)**
1. Entre como Carlos e abra "Agendamentos": a caixa de impacto da última doação e a próxima doação
   (09/01/2027, 60 dias para homens).
2. No Perfil, troque o sexo para "Prefiro não informar": a data passa a contar 90 dias.
3. "Conquistas" no menu: nível Prata e quatro dos seis selos.

**Quizzes (artefato 5)**
1. Como doador, "Quiz" no menu. Escolha "Verdade ou mito" e responda só com o teclado (Tab, setas e
   Enter).
2. Cada resposta mostra se acertou, a explicação e a fonte. No fim, "Jogar de novo" e "Voltar aos
   quizzes", onde aparece o melhor resultado.

**Dados e equipe (artefato 7)**
1. Como hemocentro, "Equipe" no menu. Troque o telefone e salve: ele aparece para o doador nos detalhes
   da campanha.
2. Adicione um enfermeiro: ele passa a aparecer em "Horários" para abrir atendimentos.

**Banco de dados (artefato 1)**
- Siga o roteiro de [`Codigo/restheart/README.md`](../../../Codigo/restheart/README.md#roteiro-de-teste-com-o-mongodb-ligado):
  sessão que sobrevive ao F5, sessão expirada, bloqueio de tentativas, valor repetido e servidor fora do
  ar com "Tentar de novo".

### Testes automáticos

```bash
cd Codigo/frontend
npm test           # 554 testes
npm run lint       # verificação do código
npm run build      # versão final
```

---

## Fechamento do projeto

| Item | Onde está | Situação |
|---|---|---|
| Pitch deck (slides) | [`Divulgacao/Apresentacao/`](../../../Divulgacao/Apresentacao/) | ✅ |
| Roteiro da apresentação | [`Divulgacao/Apresentacao/RoteiroApresentacao.md`](../../../Divulgacao/Apresentacao/RoteiroApresentacao.md) | ✅ |
| Roteiro do vídeo de divulgação | [`Divulgacao/Video/RoteiroVideo.md`](../../../Divulgacao/Video/RoteiroVideo.md) | ✅ roteiro · vídeo a gravar |
| Diagrama de classes atualizado | [`DiagramaDeClasses.png`](../../DiagramaDeClasses.png) | ✅ |
| Documentação de Estrutura de Dados (versão 3) | [`EstruturaDeDados.md`](../../EstruturaDeDados.md) | ✅ |
| README com as instruções do MongoDB | [`README.md`](../../../README.md) | ✅ |
| Ensaio da apresentação em outro computador, no MongoDB | — | A fazer |

---

## Próximos passos

- **Notificações com o app fechado:** push e e-mail precisam de um servidor próprio, fora do escopo da
  disciplina.
- **Publicar:** ativar o MongoDB Atlas, o RESTHeart no Render e o site na Vercel (passo a passo no
  [README](../../../README.md#-deploy)), trocando antes a senha do administrador e a chave dos tokens.
- **Campanhas criadas por familiares** (persona Fernanda): hoje só o hemocentro cria campanhas.
- **Impacto por tipo sanguíneo:** o RF-14 pede as doações do mesmo tipo no hemocentro; como o doador só
  pode ler o próprio cadastro, o número mostra as doações do hemocentro no mês, de qualquer tipo
  (decisão registrada em `impactoService.js`).
- **Piloto com um hemocentro** para medir quantos doadores voltam.
