# Sprint 2: planejamento

**Projeto:** VemDoar · Trabalho Interdisciplinar 2 · ICEI PUC Minas · equipe 6 "O.K"  
**Foco da sprint:** sistema de agendamentos e quiz de pré-triagem (a prioridade do grupo depois das campanhas, entregues na Sprint 1).

Versão para entrega no modelo da PUC: [`PlanejamentoSprint2.pdf`](PlanejamentoSprint2.pdf). Este arquivo tem o mesmo conteúdo, para ler no GitHub.

## Sumário

1. [Dados gerais](#dados-gerais)
2. [Planejamento de trabalho](#planejamento-de-trabalho)
3. [Dependências e ordem de trabalho](#dependências-e-ordem-de-trabalho)
4. [Coleções e services novas](#coleções-e-services-novas)
5. [Combinados da equipe](#combinados-da-equipe)
6. [Projeto de implementação](#projeto-de-implementação) (uma seção por artefato)

## Dados gerais

| Código da equipe | Nome da equipe | Público-alvo | Proposta de solução |
|---|---|---|---|
| 6 | O.K | Doadores de 16 a 69 anos, Hemocentros | Plataforma de agendamento e engajamento na doação de sangue |

## Planejamento de trabalho

| ID | Artefato | Tipo | Membro | Requisitos |
|---|---|---|---|---|
| 1 | [Agendar doação](#1-agendar-doação) | CI | Leonardo Martins Macedo | RF-02 (agendamento rápido) |
| 2 | [Cadastrar horários disponíveis](#2-cadastrar-horários-disponíveis) | CI | Gabriel Mota Valério | RF-02 (base do agendamento) |
| 3 | [Confirmar, cancelar e concluir agendamentos](#3-confirmar-cancelar-e-concluir-agendamentos) | CI | Gabriel Sousa Aguiar | RF-11 (confirmação de presença), RNF-08 |
| 4 | [Meus agendamentos](#4-meus-agendamentos) | AI | Henrique Ignacio Ferreira Souza | RNF-10 (histórico acessível), RF-11 |
| 5 | [Quiz de pré-triagem](#5-quiz-de-pré-triagem) | CI | João Pedro Oliveira Monteiro Moura | RF-04 (quiz de pré-triagem), RNF-03, RNF-07 |
| 6 | [Perfil do doador](#6-perfil-do-doador) | CI | Igor Rodrigo Costa | RF-11 (telefone para confirmação), base do RF-04 |

CI = Cadastro de Informações · AI = Apresentação de Informação

**Escopo de cada membro:** Cada membro implementa o artefato inteiro: a interface (telas, rotas e componentes) e a funcionalidade (service, regras de negócio, validações, dados de exemplo e testes automáticos). Na Sprint 1, o login foi dividido entre duas pessoas (funcionalidade e interface); nesta sprint cada artefato tem um dono só.

## Dependências e ordem de trabalho

| Artefato | Precisa de | É usado por |
|---|---|---|
| 1. Agendar doação | 2 (horários livres) e 6 (telefone preenchido) | 3 e 4 |
| 2. Horários disponíveis | enfermeiro de exemplo no seed | 1 |
| 3. Confirmar, cancelar e concluir | 1 (agendamentos existentes) | 4 (situação) e cartão do doador (doações) |
| 4. Meus agendamentos | 1 | — |
| 5. Pré-triagem | doador logado (idade pela data de nascimento) | 1 (link) e 6 (peso) |
| 6. Perfil do doador | — | 1 (dados confirmados) e 5 (peso) |

**Ordem de trabalho:** Primeiro os artefatos que os outros usam: 2 (horários), 6 (perfil) e a base do agendamentoService (1). Em seguida as telas 1, 3 e 4, que dependem dos agendamentos. A pré-triagem (5) é independente e pode correr em paralelo.

## Coleções e services novas

| Coleção | Service | Quem usa |
|---|---|---|
| `agendamentos` | `agendamentoService.js` | Leonardo (criar), Gabriel Aguiar (mudar status), Henrique (listar e cancelar) |
| `horariosDisponiveis` | `horarioService.js` | Gabriel Mota |
| `preTriagens` | `preTriagemService.js` | João Pedro |
| `doadores (campos telefone e pesoMenor50kg)` | `doadorService.js` | Igor |

## Combinados da equipe

- Uma branch por artefato e Pull Request revisado por outro membro antes de entrar na main. Nada de push direto na main.
- Antes do Pull Request: npm run lint, npm test e npm run build sem erro, e testes da service nova (arquivo .test.js ao lado).
- No commit, conferir também os arquivos alterados (App.jsx, seed.js, enums.js), não só os novos.
- Coleções e campos novos seguem o diagrama de classes, usam os enums de constants/enums.js e entram na Documentação de Estrutura de Dados.
- Telas seguem o molde (Codigo/frontend/preview/telas.html) e o DESIGN.md, com os componentes de src/components.

## Projeto de implementação

Cada artefato tem o esboço da tela com os elementos numerados, a funcionalidade de cada elemento (o número da lista é o número no esboço) e a estrutura de dados em JSON, seguindo o diagrama de classes ([`DiagramaDeClasses.png`](../../DiagramaDeClasses.png)).

### 1. Agendar doação

**Membro:** Leonardo Martins Macedo · **Tipo:** CI · **Requisitos:** RF-02 (agendamento rápido)  
**No diagrama de classes:** `Doador.agendarDoacao(campanha, data, horario)`

**Tela 1 – Escolher dia e horário (/campanhas/:id/agendar)**

![Tela 1 – Escolher dia e horário (/campanhas/:id/agendar)](imagens/01-agendar-escolher-horario.png)

1. Resumo da campanha: tipo sanguíneo, nome, hemocentro, local de coleta e prioridade. A tela só abre para doador logado e para campanha ativa.
2. Escolha do dia: os dias entre hoje e o término da campanha em que o hemocentro tem horário livre. Dia sem horário livre aparece riscado, como "lotado", e não pode ser escolhido.
3. Escolha do horário: os horários livres do dia escolhido (HorarioDisponivel sem agendamento ativo). Horário já reservado aparece riscado. Trocar o dia limpa o horário escolhido.
4. Botão "Continuar": habilitado só com dia e horário escolhidos; mostra a escolha no próprio botão e abre a tela 2.
5. Botão "Voltar": volta para os detalhes da campanha sem salvar nada.
6. Caixa "Antes de agendar": leva à pré-triagem (artefato 5) e lista os cuidados para o dia da doação.

**Tela 2 – Confirmar agendamento (janela)**

<img src="imagens/01-agendar-confirmar.png" width="420" alt="Tela 2 – Confirmar agendamento (janela)">

1. Resumo do agendamento: dia, horário e local de coleta.
2. Dados do doador, somente leitura: nome, data de nascimento, CPF, tipo sanguíneo, telefone e e-mail, lidos da coleção doadores.
3. Link "Corrija no Perfil": abre o Perfil (artefato 6) sem perder o dia e o horário escolhidos.
4. Botão "Confirmar agendamento": faz o Create (POST) do agendamento com status PENDENTE. Antes de salvar, a service confere: (a) o horário continua livre; (b) o doador não tem outro agendamento PENDENTE ou CONFIRMADO; (c) o tipo sanguíneo do doador está entre os aceitos pela campanha (ou é DESCONHECIDO); (d) o telefone está preenchido. Se algo falhar, a mensagem diz o problema e como resolver. Depois de salvar, abre "Meus agendamentos" (artefato 4) com o aviso "Agendamento enviado".
5. Botão "Voltar": volta à tela 1 mantendo o dia e o horário.

**Estrutura de dados**

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d030",
  "doadorId": "65f1a2b3c4e5f6a7b8c9d010",
  "campanhaId": "65f1a2b3c4e5f6a7b8c9d003",
  "horarioDisponivelId": "65f1a2b3c4e5f6a7b8c9d020",
  "data": "2026-10-28T00:00:00.000Z",
  "horario": "09:00",
  "status": "PENDENTE"
}
```

> Documento salvo na coleção agendamentos, seguindo a classe Agendamento do diagrama (data, horario, status) mais as referências doadorId, campanhaId e horarioDisponivelId. status usa o enum StatusAgendamento (STATUS_AGENDAMENTO em constants/enums.js). data em ISO, à meia-noite UTC, como dataNascimento; horario como texto "HH:mm".

> Campos a acrescentar na Documentação de Estrutura de Dados: doadorId, campanhaId e horarioDisponivelId (String, obrigatórios). Service nova: agendamentoService.js (agendarDoacao), usada também pelos artefatos 3 e 4.

**O que será implementado**

*Interface (telas)*

- Rota /campanhas/:id/agendar, só para doador (RotaProtegida com perfis=[DOADOR]).
- Tela 1 (escolher dia e horário) e janela de confirmação (componente Dialogo, já existente).
- O botão "Agendar doação" dos detalhes da campanha, que hoje só mostra um aviso, passa a abrir a tela 1.
- Componentes novos em features/agendamentos/components: SeletorDia e SeletorHorario.

*Funcionalidade (regras, dados e testes)*

- agendamentoService.js (novo): listarDiasDisponiveis(campanhaId), listarHorariosLivres(campanhaId, dia) e agendarDoacao(dados, doador).
- As quatro regras da confirmação (horário livre, um agendamento ativo por vez, tipo sanguíneo aceito, telefone preenchido), com a mensagem de cada uma.
- Dois agendamentos de exemplo no seed.js, para as telas dos artefatos 3 e 4 terem dados desde o início.
- agendamentoService.test.js: um teste para cada regra e para o agendamento que dá certo.

**Critérios de aceite (como testar)**

- [ ] A partir da campanha, o doador agenda em quatro toques: dia, horário, "Continuar" e "Confirmar agendamento" (RNF-02).
- [ ] Depois de agendado, o horário deixa de aparecer como livre para outro doador.
- [ ] Com um agendamento PENDENTE ou CONFIRMADO, um segundo agendamento é recusado com a mensagem do motivo.
- [ ] Sem telefone no cadastro, a confirmação não salva e leva ao Perfil.

### 2. Cadastrar horários disponíveis

**Membro:** Gabriel Mota Valério · **Tipo:** CI · **Requisitos:** RF-02 (base do agendamento)  
**No diagrama de classes:** `Enfermeiro.adicionarHorarioDisponivel(horario)`

**Tela – Horários de atendimento (/hemocentro/horarios, só hemocentro)**

![Tela – Horários de atendimento (/hemocentro/horarios, só hemocentro)](imagens/02-horarios-disponiveis.png)

1. Campo "Dia": data do atendimento. Não aceita dia que já passou.
2. Campo "Das": hora de início, no formato HH:mm.
3. Campo "Até": hora de término; precisa ser depois de "Das".
4. "Duração de cada atendimento": 15, 30 ou 60 minutos. Define em quantos horários o intervalo é dividido.
5. "Enfermeiro responsável": um enfermeiro da lista funcionarios do hemocentro (cargo ENFERMEIRO). No diagrama, é o enfermeiro que disponibiliza o horário.
6. Prévia: quantos horários serão criados, antes de salvar.
7. Botão "Adicionar horários": faz o Create (POST) de cada horário na coleção horariosDisponiveis. Horário que se sobrepõe a outro já existente no mesmo dia não é criado, e a mensagem diz quais foram ignorados.
8. Navegação de dia: dia anterior e próximo; mostra os horários do dia escolhido.
9. Botão "Remover": faz o Delete de um horário livre. Horário reservado não tem o botão: para liberar, o agendamento precisa ser cancelado (artefato 3).
10. Contagem de horários livres e reservados do dia.

**Estrutura de dados**

```text
{
  "_id": "65f1a2b3c4e5f6a7b8c9d020",
  "hemocentroId": "65f1a2b3c4e5f6a7b8c9d002",
  "enfermeiroRegistro": "COREN-MG 123456",
  "data": "2026-10-28T00:00:00.000Z",
  "horaInicio": "09:00",
  "horaTermino": "09:30"
}

Enfermeiro, dentro de hemocentros.funcionarios:
{
  "nome": "Ana Paula Ribeiro",
  "dataNascimento": "1988-02-10T00:00:00.000Z",
  "registro": "COREN-MG 123456",
  "cargo": "ENFERMEIRO"
}
```

> Documento salvo na coleção horariosDisponiveis, seguindo a classe HorarioDisponivel do diagrama (data, horaInicio, horaTermino) mais hemocentroId e enfermeiroRegistro (o registro do Funcionario que atende).

> "Livre" ou "Reservado" não é salvo: é calculado (reservado = existe agendamento PENDENTE ou CONFIRMADO com este horarioDisponivelId), então nunca fica desatualizado. O cadastro de funcionários fica para a Sprint 3; nesta sprint, o enfermeiro de exemplo vem do seed. Service nova: horarioService.js.

**O que será implementado**

*Interface (telas)*

- Rota /hemocentro/horarios, só para hemocentro, e item "Horários" no menu do hemocentro (MenuNavegacao).
- Formulário "Adicionar horários" e lista dos horários do dia, com navegação entre dias.
- Confirmação antes de remover um horário (componente Dialogo).

*Funcionalidade (regras, dados e testes)*

- utils/horarios.js: gerarHorarios(dia, das, ate, duracao), função pura que divide o intervalo nos horários.
- horarioService.js (novo): adicionarHorarios(dados, hemocentro), listarHorariosDoDia(hemocentroId, dia) e removerHorario(id, hemocentro).
- validarHorarios em validacoes.js (dia futuro, término depois do início, duração permitida) e COLECAO.HORARIOS_DISPONIVEIS em enums.js.
- Enfermeiro de exemplo em hemocentros.funcionarios no seed.js. Testes em horarios.test.js e horarioService.test.js.

**Critérios de aceite (como testar)**

- [ ] De 08:00 às 12:00, com 30 minutos, cria exatamente 8 horários numa ação só.
- [ ] Horários que se sobrepõem a outros já existentes não são duplicados, e a mensagem diz quais foram ignorados.
- [ ] Horário reservado não pode ser removido, e outro hemocentro não remove horários que não são seus.
- [ ] Os horários criados aparecem na tela de agendar do doador (artefato 1).

### 3. Confirmar, cancelar e concluir agendamentos

**Membro:** Gabriel Sousa Aguiar · **Tipo:** CI · **Requisitos:** RF-11 (confirmação de presença), RNF-08  
**No diagrama de classes:** `Funcionario.confirmarAgendamento / cancelarAgendamento, Enfermeiro.concluirAgendamento`

**Tela 1 – Agendados da campanha (/campanhas/:id/agendados, a partir do painel "Lista de agendados")**

![Tela 1 – Agendados da campanha (/campanhas/:id/agendados, a partir do painel "Lista de agendados")](imagens/03-agendados.png)

1. Filtros: dia (os dias que têm agendamento) e situação (Todos, Pendentes, Confirmados, Concluídos, Cancelados).
2. Contadores por situação, atualizados a cada ação.
3. Tabela: horário, nome do doador, tipo sanguíneo, telefone e situação (selo com o enum StatusAgendamento). Vem de agendamentos da campanha com os dados públicos do doador (nunca CPF nem senha).
4. Botão "Confirmar" (só em PENDENTE): Update do status para CONFIRMADO.
5. Botão "Concluir doação" (só em CONFIRMADO, depois da coleta): abre a tela 2.
6. Botão "Cancelar" (em PENDENTE ou CONFIRMADO): pede confirmação, muda o status para CANCELADO e libera o horário para outro doador.

**Tela 2 – Concluir doação (janela)**

<img src="imagens/03-concluir-doacao.png" width="420" alt="Tela 2 – Concluir doação (janela)">

1. Orientação: concluir só depois que a coleta terminou.
2. Resumo do que muda: doações antes → depois, nível do doador e horário.
3. Botão "Concluir doação": Update do agendamento para CONCLUIDO e do doador (qtdDoacoes + 1 e rank recalculado). As duas gravações são feitas juntas: se uma falhar, a outra é desfeita.
4. Botão "Voltar": fecha a janela sem mudar nada.

**Estrutura de dados**

```text
Agendamento concluído (PATCH agendamentos/65f1a2b3c4e5f6a7b8c9d030):
{ "status": "CONCLUIDO" }

Doador atualizado (PATCH doadores/65f1a2b3c4e5f6a7b8c9d010):
{ "qtdDoacoes": 4, "rank": "PRATA" }

Mudanças de status permitidas:
{
  "PENDENTE":   ["CONFIRMADO", "CANCELADO"],
  "CONFIRMADO": ["CONCLUIDO", "CANCELADO"],
  "CONCLUIDO":  [],
  "CANCELADO":  []
}
```

> Só o hemocentro dono da campanha altera os agendamentos dela (mesma regra de editar e excluir campanha). CONCLUIDO e CANCELADO são finais.

> Nível por quantidade de doações (proposta a validar com o grupo, coerente com o doador de exemplo, que tem 3 doações e é PRATA): INICIANTE 0–1, PRATA 2–4, OURO 5–9, PLATINA 10–19, DIAMANTE 20–29, VETERANO 30 ou mais. Funções novas em agendamentoService.js: atualizarStatus e concluirDoacao.

**O que será implementado**

*Interface (telas)*

- Rota /campanhas/:id/agendados, só para o hemocentro dono da campanha.
- O painel "Lista de agendados" dos detalhes da campanha (Sprint 1) passa a mostrar os agendados reais e o link "Ver todos".
- Filtros por dia e situação, contadores, tabela com as ações e as janelas de concluir e de cancelar.

*Funcionalidade (regras, dados e testes)*

- Em agendamentoService.js: listarAgendadosDaCampanha(campanhaId, hemocentro), atualizarStatus(id, novoStatus, hemocentro) e concluirDoacao(id, hemocentro).
- A tabela de mudanças de status permitidas (ao lado), conferida antes de qualquer gravação.
- utils/rank.js: calcularRank(qtdDoacoes), função pura com as faixas de nível.
- Testes de cada mudança permitida e proibida, da conclusão (doações e nível) e da permissão do hemocentro.

**Critérios de aceite (como testar)**

- [ ] Uma mudança de status proibida (ex.: CANCELADO → CONFIRMADO) é recusada com mensagem.
- [ ] Concluir aumenta as doações e atualiza o nível do doador: o cartão do doador mostra o valor novo.
- [ ] Cancelar libera o horário, que volta a aparecer como livre na tela de agendar.
- [ ] Outro hemocentro não vê nem altera os agendados da campanha.

### 4. Meus agendamentos

**Membro:** Henrique Ignacio Ferreira Souza · **Tipo:** AI · **Requisitos:** RNF-10 (histórico acessível), RF-11  
**No diagrama de classes:** `Doador.visualizarAgendamentos(), Doador.cancelarAgendamento(agendamento)`

**Tela – Meus agendamentos (/agendamentos, só doador; item novo no menu)**

![Tela – Meus agendamentos (/agendamentos, só doador; item novo no menu)](imagens/04-meus-agendamentos.png)

1. Próximo agendamento: dia e horário em destaque, situação (Pendente ou Confirmado), campanha, hemocentro, local de coleta e endereço. Sem agendamento ativo, a caixa vira um convite para "Ver campanhas".
2. Botão "Como chegar": abre a rota no Google Maps, como nos detalhes da campanha.
3. Botão "Cancelar agendamento": pede confirmação e muda o status para CANCELADO, liberando o horário. Só aparece até o horário marcado.
4. Caixa "No dia da doação": orientações para o dia.
5. Histórico: agendamentos anteriores (concluídos e cancelados), do mais recente para o mais antigo, com data, campanha, hemocentro e situação.

**Estrutura de dados**

```text
O que a tela recebe (montado pela service a partir de agendamentos,
campanhas e hemocentros):
{
  "proximo": {
    "_id": "65f1a2b3c4e5f6a7b8c9d030",
    "data": "2026-10-28T00:00:00.000Z",
    "horario": "09:00",
    "status": "CONFIRMADO",
    "campanha": { "_id": "65f1a2b3c4e5f6a7b8c9d003", "nomeCampanha": "Estoque de O− em nível crítico",
                  "tiposSanguineosAceitos": ["O_NEGATIVO"] },
    "hemocentro": { "nome": "Hemocentro Central de Belo Horizonte",
                    "endereco": "Alameda Ezequiel Dias, 321 - Santa Efigênia, Belo Horizonte - MG",
                    "localColeta": "Bloco B - Sala de Coleta Principal" }
  },
  "historico": [
    { "_id": "65f1a2b3c4e5f6a7b8c9d031", "data": "2026-08-02T00:00:00.000Z", "horario": "10:30",
      "status": "CONCLUIDO", "campanha": { "nomeCampanha": "Semana do doador O+" },
      "hemocentro": { "nome": "Hemocentro Central de Belo Horizonte" } }
  ]
}

Cancelar (PATCH agendamentos/65f1a2b3c4e5f6a7b8c9d030): { "status": "CANCELADO" }
```

> Não cria coleção nova: lê agendamentos (filtro doadorId) e junta campanha e hemocentro, do mesmo jeito que listarCampanhasVisiveis junta o hemocentro de cada campanha. Funções novas em agendamentoService.js: listarAgendamentosDoDoador e cancelarAgendamento.

**O que será implementado**

*Interface (telas)*

- Rota /agendamentos, só para doador, e item "Agendamentos" no menu do doador (MenuNavegacao).
- Caixa do próximo agendamento, caixa de orientações, histórico e estado vazio ("Ver campanhas").
- Confirmação antes de cancelar (componente Dialogo).

*Funcionalidade (regras, dados e testes)*

- Em agendamentoService.js: listarAgendamentosDoDoador(doadorId), que junta campanha e hemocentro, e cancelarAgendamento(id, doador).
- Regra do cancelamento: só o próprio doador, só PENDENTE ou CONFIRMADO, só até o horário marcado.
- Separação entre próximo e histórico e a ordem do histórico (função pura, testada).
- Testes do cancelamento (permitido e proibido) e da montagem da lista.

**Critérios de aceite (como testar)**

- [ ] Logo depois de agendar (artefato 1), o agendamento aparece como próximo, com a situação Pendente.
- [ ] Cancelar muda para Cancelado, move o agendamento para o histórico e libera o horário.
- [ ] O histórico mostra concluídos e cancelados, do mais recente para o mais antigo.
- [ ] Sem agendamento ativo, a tela mostra o convite para ver as campanhas.

### 5. Quiz de pré-triagem

**Membro:** João Pedro Oliveira Monteiro Moura · **Tipo:** CI · **Requisitos:** RF-04 (quiz de pré-triagem), RNF-03, RNF-07  
**No diagrama de classes:** `Doador.responderPreTriagem(), PreTriagem.avaliarAptidao(idade, pesoMenor50kg, primeiraDoacao)`

**Tela 1 – Pergunta (/pre-triagem)**

![Tela 1 – Pergunta (/pre-triagem)](imagens/05-pre-triagem-pergunta.png)

1. Progresso: número da pergunta, total e barra.
2. Pergunta e explicação em linguagem simples, sem termos médicos sem explicação (RNF-03).
3. Opções de resposta (uma só). "Próxima pergunta" só habilita depois de responder.
4. Botão "Voltar": volta à pergunta anterior mantendo a resposta.
5. Botão "Próxima pergunta" (na última: "Ver resultado").

**Tela 2 – Resultado**

![Tela 2 – Resultado](imagens/05-pre-triagem-resultado.png)

1. Selo do resultado: "Possivelmente apto" ou "Inapto" (enum ResultadoPreTriagem).
2. Título e explicação do resultado.
3. Critérios conferidos (✓ / ✗). Quando inapto, cada ✗ diz o motivo e, se for temporário, quando poderá doar (ex.: tatuagem → depois de 12 meses).
4. Aviso fixo: o resultado é informativo e não substitui a triagem do hemocentro.
5. Botão "Ver campanhas para agendar" (só se possivelmente apto).
6. Botão "Refazer pré-triagem".

**Perguntas da pré-triagem** (a idade é calculada pela data de nascimento, não é perguntada):

1. Você já doou sangue antes?
2. Doou sangue nos últimos 2 meses (homens) ou 3 meses (mulheres)?
3. Você pesa 50 kg ou mais?
4. Dormiu pelo menos 6 horas nas últimas 24 horas?
5. Teve gripe, resfriado ou febre nos últimos 7 dias?
6. Fez tatuagem ou colocou piercing nos últimos 12 meses?
7. Ingeriu bebida alcoólica nas últimas 12 horas?
8. Está grávida ou amamentando? (com a opção "Não se aplica")

**Estrutura de dados**

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d040",
  "doadorId": "65f1a2b3c4e5f6a7b8c9d010",
  "data": "2026-10-25T14:32:00.000Z",
  "resultado": "POSSIVELMENTE_APTO"
}
```

> Documento salvo na coleção preTriagens, seguindo a classe PreTriagem do diagrama (data, resultado) mais doadorId. As respostas não são salvas, porque são dados de saúde (RNF-07): só o resultado. A resposta sobre peso atualiza doadores.pesoMenor50kg.

> Regra de avaliarAptidao: INAPTO se a idade (calculada pela dataNascimento) estiver fora de 16 a 69 anos, se pesoMenor50kg for true, se for a primeira doação com mais de 60 anos, ou se houver qualquer impedimento temporário (perguntas 2 e 4 a 8); senão, POSSIVELMENTE_APTO. As perguntas ficam numa lista no código, fácil de revisar. Service nova: preTriagemService.js.

**O que será implementado**

*Interface (telas)*

- Rota /pre-triagem, para doador logado, com as telas de pergunta e de resultado.
- Links para a pré-triagem a partir da tela de agendar (artefato 1) e do item "Quiz" do menu (hoje marcado como "em breve").
- Barra de progresso, opções de resposta e navegação Voltar/Próxima, com teclado.

*Funcionalidade (regras, dados e testes)*

- constants/perguntasPreTriagem.js: as 8 perguntas, com as opções e o impedimento de cada uma.
- utils/preTriagem.js: avaliarAptidao(respostas, doador), função pura que devolve o resultado e os motivos.
- preTriagemService.js (novo): salvarResultado(doador, resultado), que salva só o resultado e atualiza pesoMenor50kg do doador.
- Testes de avaliarAptidao: um caso por impedimento, os limites de idade (16, 60 na primeira doação, 69) e o caso apto.

**Critérios de aceite (como testar)**

- [ ] Cada impedimento leva a INAPTO e mostra o motivo; sem impedimento, POSSIVELMENTE_APTO.
- [ ] As respostas não ficam salvas em lugar nenhum: só o resultado, com a data.
- [ ] Responder "menos de 50 kg" atualiza o peso no Perfil (artefato 6).
- [ ] O aviso de que o resultado não substitui a triagem aparece sempre.

### 6. Perfil do doador

**Membro:** Igor Rodrigo Costa · **Tipo:** CI · **Requisitos:** RF-11 (telefone para confirmação), base do RF-04  
**No diagrama de classes:** `Doador: telefone, pesoMenor50kg, tipoSanguineo`

**Tela – Meu perfil (/perfil, só doador; item "Perfil" do menu)**

![Tela – Meu perfil (/perfil, só doador; item "Perfil" do menu)](imagens/06-perfil.png)

1. Resumo: inicial do nome, nome, ano de cadastro, nível (rank), quantidade de doações e tipo sanguíneo.
2. Campo "Nome completo": editável, com a mesma regra do cadastro (nome e sobrenome).
3. Dados da conta, somente leitura: e-mail (é o login), CPF e data de nascimento.
4. Campo "Telefone": máscara (00) 00000-0000. Obrigatório para agendar, porque o hemocentro liga para confirmar.
5. "Peso": duas opções, "50 kg ou mais" e "Menos de 50 kg". Salva só pesoMenor50kg (true/false), como no diagrama; o peso exato não é guardado.
6. "Tipo sanguíneo": editável só se estiver DESCONHECIDO ("Não sei" no cadastro). Depois de definido, só o hemocentro altera.
7. Botão "Salvar alterações": valida e faz o Update (PATCH) só dos campos alterados. Fica desabilitado enquanto nada mudou.
8. Mensagem de resultado: "Perfil atualizado." ou o erro embaixo do campo com problema.

**Estrutura de dados**

```text
PATCH doadores/65f1a2b3c4e5f6a7b8c9d010
{
  "nome": "Maria Fernanda Souza",
  "telefone": "(31) 98765-4321",
  "pesoMenor50kg": false
}
```

> telefone e pesoMenor50kg ficam null no cadastro (Sprint 1) e são preenchidos aqui. O campo "Gênero" do molde não entra, porque não existe no diagrama de classes. Função nova em doadorService.js: atualizarPerfil (a mesma validação do cadastro).

**O que será implementado**

*Interface (telas)*

- Rota /perfil, só para doador; o item "Perfil" do menu (hoje "em breve") passa a funcionar.
- Caixa de resumo, formulário de dados pessoais e dados da conta somente leitura.
- Máscara do telefone enquanto digita e mensagem de sucesso ou de erro por campo.

*Funcionalidade (regras, dados e testes)*

- Em doadorService.js: atualizarPerfil(id, dados, usuario), que salva só os campos alterados (PATCH).
- validarPerfil em validacoes.js (nome completo, telefone com DDD, peso, tipo só se DESCONHECIDO) e formatarTelefone em mascaras.js.
- Nunca altera e-mail, CPF, data de nascimento, senhaHash, rank nem qtdDoacoes, mesmo que venham nos dados.
- Testes de validarPerfil, formatarTelefone e atualizarPerfil (inclusive a tentativa de mudar campos proibidos).

**Critérios de aceite (como testar)**

- [ ] O telefone salvo aparece na janela de confirmação do agendamento (artefato 1).
- [ ] Tipo sanguíneo já definido não pode ser trocado pelo doador.
- [ ] E-mail, CPF e data de nascimento aparecem, mas não são editáveis.
- [ ] "Salvar alterações" só habilita quando algo mudou.
