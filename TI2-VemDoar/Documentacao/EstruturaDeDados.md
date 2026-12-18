# Documentação de Estrutura de Dados — Banco de Dados MongoDB

**Projeto:** VemDoar · Equipe 6 "O.K"  
**Módulo:** Modelagem de Coleções NoSQL  
**Versão:** 3, de 10/11/2026. Substitui a versão 2, usada na Sprint 2.  
**Base:** diagrama de classes (`DiagramaDeClasses.png`), código da Sprint 1 (`Codigo/frontend/src/services`) e planejamento da Sprint 2 (`Documentacao/Sprints/sprint2`).  

> **Obrigatório**: a tela não salva sem ele. **Opcional**: pode ficar `null`. **Sistema**: preenchido pela service ou pelo banco; o usuário não digita nem edita.
>
> Nas tabelas, **novo** marca um campo que não existia na versão 1 e **mudou** marca um campo que mudou de tipo, de preenchimento ou de papel.

PDF para imprimir: [`EstruturaDeDados.pdf`](EstruturaDeDados.pdf).

## 1. O que mudou desde a versão 1

| Coleção | O que mudou | Por quê | Situação |
|---|---|---|---|
| `doadores` | Novo: `cpf`; senha armazenada na coleção `users` do RESTHeart. | Cadastro com CPF único (RF-02) e login com senha (RF-03). A senha é guardada só como hash bcrypt. | Em uso |
| `doadores` | `telefone` e `pesoMenor50kg` passam a ser opcionais (`null` no cadastro). | O cadastro pede só o essencial. O telefone é preenchido no Perfil e o peso no Perfil ou na pré-triagem. Para agendar, o telefone continua obrigatório. | Em uso |
| `doadores` | Novo: `sexo` (opcional). | O intervalo entre doações é de 60 dias para homens e 90 para mulheres, com limite de 4 e 3 doações em 12 meses. Sem a resposta vale a regra mais cuidadosa (90 dias e 3 doações). | Sprint 3 |
| `hemocentros` | Novos: `cnpj` e `email`; senha armazenada na coleção `users` do RESTHeart. | O hemocentro tem cadastro e login próprios. | Em uso |
| `hemocentros` | `telefone` e `localColeta` passam a ser opcionais. | O formulário de cadastro não pede esses dados. Falta a tela para completá-los (seção 13). | Em uso |
| `hemocentros.funcionarios` | Sai `_id`; entra `dataNascimento`; `registro` passa a identificar o funcionário. | No diagrama, Funcionario herda nome e dataNascimento de Usuario. O registro profissional (ex.: COREN) já não se repete. | Sprint 2 |
| `campanhas` | Novo: `nomeCampanha`. | Título do card da campanha, definido no planejamento da Sprint 1. | Em uso |
| `campanhas` | `status` e `prioridade` não são salvos. | São calculados pelas datas, então nunca ficam desatualizados. | Em uso |
| `horariosDisponiveis` | Coleção nova. Antes era o objeto `horario` dentro do agendamento. | O hemocentro abre os horários antes de existir qualquer agendamento, e o horário volta a ficar livre quando um agendamento é cancelado. | Sprint 2 |
| `agendamentos` | Novo: `horarioDisponivelId`. `horario` vira texto "HH:mm". Sai `enfermeiroId`. | Liga o agendamento ao horário reservado. O diagrama define horario como String. O enfermeiro é o do horário. | Sprint 2 |
| `preTriagens` | Coleção nova. Antes era o objeto `preTriagem` dentro do agendamento. | No diagrama, a PreTriagem é do Doador, não do agendamento: o quiz é feito antes de agendar e pode ser refeito. As respostas não são salvas, só o resultado. | Sprint 2 |
| `interacoesCampanha` | Coleção nova (seção 15). | O painel do hemocentro precisa saber quantos doadores viram uma campanha e quantos se interessaram, o que não dá para calcular a partir de nenhuma coleção existente. | Sprint 3 |
| Todas | Convenções, regras de integridade e índices. | O MongoDB não confere sozinho as referências entre coleções nem os valores que não podem repetir. | Sprint 2 |

## 2. Visão geral das coleções

| Coleção | Classes do diagrama | Service | Situação |
|---|---|---|---|
| `doadores` | Doador (herda de Usuario) | `doadorService.js` | Em uso desde a Sprint 1 |
| `hemocentros` | Hemocentro, com Funcionario e Enfermeiro embutidos | `hemocentroService.js` | Em uso desde a Sprint 1 |
| `campanhas` | Campanha | `campanhaService.js` | Em uso desde a Sprint 1 |
| `horariosDisponiveis` | HorarioDisponivel | `horarioService.js` (novo) | Nova, Sprint 2 |
| `agendamentos` | Agendamento | `agendamentoService.js` (novo) | Existe vazia desde a Sprint 1; recebe dados na Sprint 2 |
| `preTriagens` | PreTriagem | `preTriagemService.js` (novo) | Nova, Sprint 2 |
| `interacoesCampanha` | — (ver seção 15) | `campanhaService.js` (grava) e `painelService.js` (lê) | Nova, Sprint 3 |

Os documentos podem ficar no banco em memória (`services/db/memoriaDb.js`) ou no MongoDB via RESTHeart (`services/db/restheartDb.js`), sem mudanças nas telas. O modo em memória é o padrão e é usado nos testes automáticos.

```mermaid
flowchart LR
  preTriagens["preTriagens (nova)"] -- doadorId --> doadores
  agendamentos -- doadorId --> doadores
  agendamentos -- campanhaId --> campanhas
  agendamentos -- horarioDisponivelId --> horariosDisponiveis["horariosDisponiveis (nova)"]
  interacoesCampanha["interacoesCampanha (nova)"] -- doadorId --> doadores
  interacoesCampanha -- campanhaId --> campanhas
  campanhas -- hemocentroId --> hemocentros
  horariosDisponiveis -- hemocentroId --> hemocentros
  horariosDisponiveis -. enfermeiroRegistro .-> funcionarios
  subgraph hemocentros
    funcionarios["funcionarios [ ] (embutida)"]
  end
```

Cada seta sai do campo que guarda o `_id` (ou o `registro`) do documento apontado e vale "muitos para um". Caixa dentro de caixa é uma lista embutida no mesmo documento.

## 3. Convenções usadas em todas as coleções

| Assunto | Regra | Exemplo |
|---|---|---|
| Nomes | Coleções e campos em português e em camelCase, iguais aos do diagrama de classes. Coleções no plural. | `horariosDisponiveis`, `dataNascimento` |
| Identificador | `_id` é o ObjectId gerado pelo MongoDB (24 caracteres hexadecimais). Campos que apontam para outra coleção terminam em `Id` e guardam esse valor como texto. | `"campanhaId": "65f1a2b3c4e5f6a7b8c9d003"` |
| Data sem hora | Meia-noite UTC. Para mostrar, leia em UTC (`timeZone: "UTC"` ou `getUTCDate()`): no horário de Brasília o dia apareceria um dia antes. | `"2026-10-28T00:00:00.000Z"` |
| Data com hora | ISO 8601 em UTC. A tela converte para o horário de Brasília. | `"2026-10-24T11:00:00.000Z"` (8h em Brasília) |
| Hora | Texto "HH:mm", 24 horas. O MongoDB não tem um tipo só para hora. | `"09:00"`, `"13:30"` |
| Enums | Texto em maiúsculas, exatamente como em `constants/enums.js`. | `"O_NEGATIVO"`, `"PENDENTE"` |
| Não preenchido | Campo opcional ainda vazio é salvo como `null`; ele não some do documento. | `"telefone": null` |
| Datas no RESTHeart | Envie a data como `{"$date": ...}` para o MongoDB guardar como Date, e não como texto. | `{"$date": "2026-10-28T00:00:00.000Z"}` |
| Dados sensíveis | Senha armazenada somente na coleção RESTHeart `users`. As respostas da pré-triagem não são salvas. CPF e CNPJ aparecem só para o próprio dono. | — |

## 4. Coleção: `doadores`

### 4.1 Nome e finalidade

- **Coleção:** `doadores`
- **Classe do diagrama:** Doador (herda nome e dataNascimento de Usuario)
- **Finalidade:** Guardar os dados cadastrais e de login do doador, o perfil de doação (tipo sanguíneo e peso) e o engajamento (nível e quantidade de doações).
- **Quem grava:** `doadorService.js`. Cadastro e login: Leonardo (Sprint 1). Perfil: Igor (Sprint 2). Conclusão da doação, que atualiza `qtdDoacoes` e `rank`: Gabriel Aguiar (Sprint 2).

### 4.2 Estrutura do documento

| Campo | Tipo de dado | Preenchimento | Finalidade e regras |
|---|---|---|---|
| `_id` | ObjectId | Sistema | Identificador único do doador, gerado pelo banco. |
| `nome` | String | Obrigatório | Nome completo, com nome e sobrenome (herdado de Usuario). Espaços repetidos são removidos. |
| `cpf` **(novo)** | String | Obrigatório | Só os 11 números, sem ponto e traço. Dígitos verificadores conferidos. Único: não pode haver duas contas com o mesmo CPF. Não pode ser alterado. |
| `dataNascimento` | Date | Obrigatório | Data sem hora (herdada de Usuario). No cadastro, a idade precisa estar entre 16 e 69 anos; de 16 a 17 anos a tela avisa que é preciso autorização do responsável. Não pode ser alterada. |
| `email` | String | Obrigatório | E-mail de contato e login. Salvo em minúsculas. Único. |
| `telefone` **(mudou)** | String | Opcional | Celular com DDD, no formato "(31) 99887-7665". Fica `null` no cadastro e é preenchido no Perfil. É exigido para agendar, porque o hemocentro liga para confirmar. |
| `tipoSanguineo` | String (enum TipoSanguineo) | Obrigatório | A_POSITIVO, A_NEGATIVO, B_POSITIVO, B_NEGATIVO, AB_POSITIVO, AB_NEGATIVO, O_POSITIVO, O_NEGATIVO ou DESCONHECIDO ("Não sei" no cadastro). O doador só pode trocá-lo enquanto for DESCONHECIDO. |
| `pesoMenor50kg` **(mudou)** | Boolean | Opcional | `true` se pesa menos de 50 kg, o que impede a doação. Fica `null` até o doador responder no Perfil ou na pré-triagem. O peso exato não é guardado. |
| `sexo` **(novo)** | String (enum Sexo) | Opcional | MASCULINO ou FEMININO. Fica `null` (ou ausente) para quem escolhe "Prefiro não informar" no Perfil. Só serve para o intervalo entre doações (`utils/proximaDoacao.js`). |
| `rank` | String (enum RankDoador) | Sistema | Nível do doador: INICIANTE, PRATA, OURO, PLATINA, DIAMANTE ou VETERANO. Começa em INICIANTE e é recalculado a cada doação concluída (faixas abaixo). |
| `qtdDoacoes` | Number (Integer) | Sistema | Doações concluídas. Começa em 0 e soma 1 quando um agendamento do doador vira CONCLUIDO. |
| `notificacoesLidasEm` **(novo, Sprint 3)** | Date | Opcional | Hora em que o doador clicou em "Marcar todas como lidas". Fica ausente até a primeira vez. Uma notificação é lida quando foi criada até essa hora. As notificações em si não são salvas: são calculadas a cada abertura (`notificacaoService.js`). |

### 4.3 Regras

**Faixas de nível (rank)**

| Nível | INICIANTE | PRATA | OURO | PLATINA | DIAMANTE | VETERANO |
|---|---|---|---|---|---|---|
| Doações concluídas | 0 a 1 | 2 a 4 | 5 a 9 | 10 a 19 | 20 a 29 | 30 ou mais |

Proposta do planejamento da Sprint 2, a validar com o grupo. O doador de exemplo (3 doações, PRATA) já segue estas faixas. A conta fica em `utils/rank.js` (`calcularRank`).

- O Perfil altera só `nome`, `telefone`, `pesoMenor50kg`, `sexo` e, enquanto for DESCONHECIDO, `tipoSanguineo`. `cpf`, `dataNascimento`, `email`, `rank` e `qtdDoacoes` nunca mudam pelo Perfil, mesmo que venham nos dados enviados.

### 4.4 Exemplos preenchidos (JSON)

Doador com o perfil completo (conta de teste do seed: carlos.silva@email.com / doador123):

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d001",
  "nome": "Carlos Eduardo Silva",
  "cpf": "52998224725",
  "dataNascimento": "1995-04-12T00:00:00.000Z",
  "email": "carlos.silva@email.com",
  "telefone": "(31) 99887-7665",
  "tipoSanguineo": "O_POSITIVO",
  "pesoMenor50kg": false,
  "sexo": "MASCULINO",
  "rank": "PRATA",
  "qtdDoacoes": 3
}
```

Doadora logo depois do cadastro: telefone e peso ainda em null:

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d010",
  "nome": "Maria Fernanda Souza",
  "cpf": "18374629509",
  "dataNascimento": "1998-03-21T00:00:00.000Z",
  "email": "maria.souza@email.com",
  "telefone": null,
  "tipoSanguineo": "O_NEGATIVO",
  "pesoMenor50kg": null,
  "sexo": null,
  "rank": "INICIANTE",
  "qtdDoacoes": 0
}
```

### 4.5 Relações entre os dados

- **Enums como texto** (`tipoSanguineo` e `rank`): ficam direto no documento, como na versão 1.
- **Histórico de doações**: não fica numa lista dentro do doador, porque ela cresceria sem limite. As doações são os documentos de `agendamentos` com o `doadorId` do doador e status CONCLUIDO.
- **`qtdDoacoes` e `rank` são um resumo** guardado no doador, para o cartão e o Perfil não precisarem contar os agendamentos a cada tela. São gravados na mesma operação que conclui o agendamento (seção 10).
- **Pré-triagens**: ficam em `preTriagens` e apontam para o doador pelo `doadorId`.
- **Login**: as credenciais ficam na coleção `users` do RESTHeart, separadas dos perfis. Ver seção 14.

## 5. Coleção: `hemocentros`

### 5.1 Nome e finalidade

- **Coleção:** `hemocentros`
- **Classe do diagrama:** Hemocentro, com Funcionario e Enfermeiro embutidos em `funcionarios`
- **Finalidade:** Guardar os dados institucionais e de login de cada unidade, o endereço de atendimento e a equipe (funcionários e enfermeiros).
- **Quem grava:** `hemocentroService.js`. Cadastro e login: João Pedro (Sprint 1). Enfermeiro de exemplo no seed: Gabriel Mota (Sprint 2). Cadastro de funcionários pela tela: Sprint 3.

### 5.2 Estrutura do documento

| Campo | Tipo de dado | Preenchimento | Finalidade e regras |
|---|---|---|---|
| `_id` | ObjectId | Sistema | Identificador único do hemocentro. |
| `nome` | String | Obrigatório | Nome oficial da unidade (mínimo de 3 caracteres). |
| `cnpj` **(novo)** | String | Obrigatório | 14 caracteres sem pontuação. Aceita também o CNPJ alfanumérico (letras maiúsculas nas 12 primeiras posições). Dígitos verificadores conferidos. Único. |
| `email` **(novo)** | String | Obrigatório | E-mail institucional e login. Salvo em minúsculas. Único. |
| `telefone` **(mudou)** | String | Opcional | Central de atendimento, mostrada nos detalhes da campanha. Fica `null` no cadastro. |
| `endereco` | String | Obrigatório | Endereço completo da unidade (mínimo de 8 caracteres). Também é convertido em coordenadas para mostrar a distância até o doador. |
| `localColeta` **(mudou)** | String | Opcional | Bloco, sala ou posto de coleta. Fica `null` no cadastro. |
| `funcionarios` | List&lt;Object&gt; | Opcional | Equipe da unidade. Começa como lista vazia `[]`. |
| `funcionarios.nome` | String | Obrigatório | Nome completo (herdado de Usuario). |
| `funcionarios.dataNascimento` **(novo)** | Date | Obrigatório | Data sem hora (herdada de Usuario). |
| `funcionarios.registro` **(mudou)** | String | Obrigatório | Registro profissional (COREN para enfermeiro) ou matrícula. Identifica o funcionário e não se repete no mesmo hemocentro. É o valor guardado em `horariosDisponiveis.enfermeiroRegistro`. |
| `funcionarios.cargo` | String (enum CargoFuncionario) | Obrigatório | ENFERMEIRO ou FUNCIONARIO. |

**Saiu desta coleção:**

- `funcionarios._id`: o `registro` já identifica o funcionário dentro do hemocentro.

### 5.3 Campos calculados (não ficam no banco)

| Campo | Valores | Como é calculado |
|---|---|---|
| latitude e longitude | números | A tela converte o `endereco` em coordenadas pelo Nominatim (OpenStreetMap) e guarda só na memória do navegador (`localizacaoService.js`). Ver seção 13. |

### 5.4 Regras

- **Quem entra no sistema é a conta do hemocentro**, uma por unidade. As ações que o diagrama dá ao Funcionario (criar, editar e excluir campanha; confirmar e cancelar agendamento) e ao Enfermeiro (adicionar horário; concluir agendamento) são feitas por essa conta. O enfermeiro aparece nos dados como responsável pelo horário.

### 5.5 Exemplo preenchido (JSON)

Hemocentro com a equipe preenchida (conta de teste do seed: contato@hemocentrobh.org / hemocentro123):

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d002",
  "nome": "Hemocentro Central de Belo Horizonte",
  "cnpj": "11222333000181",
  "email": "contato@hemocentrobh.org",
  "telefone": "(31) 3212-3456",
  "endereco": "Alameda Ezequiel Dias, 321 - Santa Efigênia, Belo Horizonte - MG",
  "localColeta": "Bloco B - Sala de Coleta Principal",
  "funcionarios": [
    {
      "nome": "Ana Paula Ribeiro",
      "dataNascimento": "1988-02-10T00:00:00.000Z",
      "registro": "COREN-MG 123456",
      "cargo": "ENFERMEIRO"
    },
    {
      "nome": "Roberto Souza",
      "dataNascimento": "1990-07-15T00:00:00.000Z",
      "registro": "ADM-987",
      "cargo": "FUNCIONARIO"
    }
  ]
}
```

### 5.6 Relações entre os dados

- **`funcionarios` é embutida** no documento do hemocentro: a equipe de uma unidade é pequena e é sempre consultada junto com ela.
- **Campanhas e horários ficam em coleções próprias** e apontam para o hemocentro pelo `hemocentroId`, porque crescem sem limite.
- **O que as telas de campanha recebem**: só `_id`, `nome`, `endereco`, `telefone` e `localColeta`. `email` e `cnpj` nunca saem da service; a senha não pertence ao perfil.

## 6. Coleção: `campanhas`

### 6.1 Nome e finalidade

- **Coleção:** `campanhas`
- **Classe do diagrama:** Campanha
- **Finalidade:** Guardar as campanhas de doação de cada hemocentro: nome, apelo aos doadores, período e tipos sanguíneos procurados.
- **Quem grava:** `campanhaService.js` (Sprint 1). Criar: Gabriel Mota. Ver: Henrique. Editar e excluir: Gabriel Aguiar.

### 6.2 Estrutura do documento

| Campo | Tipo de dado | Preenchimento | Finalidade e regras |
|---|---|---|---|
| `_id` | ObjectId | Sistema | Identificador único da campanha. |
| `hemocentroId` | String (referência) | Sistema | O hemocentro logado que criou a campanha. Nunca muda, nem na edição. |
| `nomeCampanha` **(novo)** | String | Obrigatório | Título do card, de 5 a 90 caracteres. |
| `descricao` | String | Obrigatório | Apelo aos doadores: por que o estoque está baixo, horários e orientações. De 20 a 800 caracteres. |
| `dataInicio` | Date | Obrigatório | Data e hora do início. |
| `dataTermino` | Date | Obrigatório | Data e hora do término, depois do início. Ao criar, precisa estar no futuro; ao editar, não, para poder corrigir uma campanha encerrada. |
| `tiposSanguineosAceitos` | List&lt;String&gt; (enum TipoSanguineo) | Obrigatório | Tipos procurados: pelo menos um, nunca DESCONHECIDO. Salvos na ordem do enum. |

### 6.3 Campos calculados (não ficam no banco)

Calculados a cada tela a partir das datas, em `utils/campanhas.js`. O planejamento da Sprint 1 previa salvar status e prioridade, mas calculados eles nunca ficam desatualizados: ninguém precisa "encerrar" uma campanha à mão.

| Campo | Valores | Como é calculado |
|---|---|---|
| status | AGENDADA, ATIVA, ENCERRADA | Antes de `dataInicio`: AGENDADA. Depois de `dataTermino`: ENCERRADA. Entre as duas: ATIVA. |
| prioridade | CRITICA, ALTA, MEDIA (só campanha ATIVA) | Faltam até 72 horas: CRITICA. Até 168 horas (7 dias): ALTA. Mais que isso: MEDIA. |
| prazo | texto | "48 horas", "5 dias", "Começa em 4 dias" ou "Encerrada em 22/10/2026". |

### 6.4 Regras

- Na lista, o doador vê as campanhas ATIVAS de todos os hemocentros, da mais urgente para a menos urgente. Pelo link compartilhado, abre qualquer campanha. O hemocentro vê todas as suas.
- Só o hemocentro que criou a campanha pode editá-la ou excluí-la.
- **A partir da Sprint 2**: campanha com agendamento PENDENTE ou CONFIRMADO não pode ser excluída (seção 10). Hoje `excluirCampanha` não confere isso porque a coleção `agendamentos` ainda está vazia.

### 6.5 Exemplo preenchido (JSON)

Campanha ativa do Hemocentro Central:

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d003",
  "hemocentroId": "65f1a2b3c4e5f6a7b8c9d002",
  "nomeCampanha": "Estoque de O− em nível crítico",
  "descricao": "O Hemocentro Central está com falta crítica de sangue O−. Este tipo é essencial em emergências, porque pode ser recebido por qualquer paciente. Cada doação pode ajudar até quatro pessoas.",
  "dataInicio": "2026-10-24T11:00:00.000Z",
  "dataTermino": "2026-10-31T21:00:00.000Z",
  "tiposSanguineosAceitos": ["O_NEGATIVO"]
}
```

### 6.6 Relações entre os dados

- **`hemocentroId`**: referência à coleção `hemocentros`. Permite listar as campanhas sem repetir os dados do hemocentro em cada uma.
- **`tiposSanguineosAceitos`**: lista simples de textos dentro da própria campanha.
- **Agendamentos**: a campanha não guarda a lista de agendados; cada agendamento aponta para ela pelo `campanhaId`.

## 7. Coleção: `horariosDisponiveis` (nova)

### 7.1 Nome e finalidade

- **Coleção:** `horariosDisponiveis`
- **Classe do diagrama:** HorarioDisponivel
- **Finalidade:** Guardar os horários de atendimento que o hemocentro abre para doação. Cada documento é a vaga de um doador.
- **Quem grava:** `horarioService.js` (novo). Gabriel Mota, Sprint 2 (artefato 2 do planejamento).

### 7.2 Estrutura do documento

| Campo | Tipo de dado | Preenchimento | Finalidade e regras |
|---|---|---|---|
| `_id` | ObjectId | Sistema | Identificador único do horário. |
| `hemocentroId` | String (referência) | Sistema | O hemocentro logado que abriu o horário. |
| `enfermeiroRegistro` | String | Obrigatório | `registro` de um funcionário com cargo ENFERMEIRO do mesmo hemocentro: o enfermeiro que disponibiliza e acompanha o atendimento. |
| `data` | Date | Obrigatório | Dia do atendimento, sem hora. Não aceita dia que já passou. |
| `horaInicio` | String "HH:mm" | Obrigatório | Hora de início. |
| `horaTermino` | String "HH:mm" | Obrigatório | Hora de término, depois do início. A tela cria vários horários de uma vez, dividindo um intervalo (ex.: 08:00 às 12:00) em atendimentos de 15, 30 ou 60 minutos. |

### 7.3 Campos calculados (não ficam no banco)

| Campo | Valores | Como é calculado |
|---|---|---|
| situação | livre ou reservado | Reservado quando existe agendamento PENDENTE ou CONFIRMADO com `horarioDisponivelId` igual ao `_id` do horário. Quando o agendamento é cancelado, o horário volta a ficar livre sem nenhuma gravação aqui. |

### 7.4 Regras

- Dois horários do mesmo hemocentro não podem se sobrepor no mesmo dia. Os que se sobrepõem não são criados, e a tela diz quais foram ignorados.
- Horário reservado não pode ser removido nem alterado: para liberá-lo, o agendamento precisa ser cancelado.
- Só o hemocentro dono remove os seus horários.

### 7.5 Exemplo preenchido (JSON)

Horário das 9h às 9h30 no Hemocentro Central:

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d020",
  "hemocentroId": "65f1a2b3c4e5f6a7b8c9d002",
  "enfermeiroRegistro": "COREN-MG 123456",
  "data": "2026-10-28T00:00:00.000Z",
  "horaInicio": "09:00",
  "horaTermino": "09:30"
}
```

### 7.6 Relações entre os dados

- **Por que uma coleção própria** (na versão 1 era o objeto `horario` dentro do agendamento): o horário existe antes de qualquer agendamento, porque o hemocentro abre a agenda primeiro, e continua existindo depois de um cancelamento. Dentro do hemocentro também não serve: são dezenas de horários por dia, uma lista sem limite.
- **`hemocentroId`**: referência a `hemocentros`. **`enfermeiroRegistro`**: aponta para um item da lista embutida `hemocentros.funcionarios`; a service confere se o registro existe e é de um ENFERMEIRO.
- **Agendamentos** apontam para o horário pelo `horarioDisponivelId`.
- O horário é do hemocentro, e não de uma campanha: qualquer campanha ativa do mesmo hemocentro usa os mesmos horários.

## 8. Coleção: `agendamentos`

### 8.1 Nome e finalidade

- **Coleção:** `agendamentos`
- **Classe do diagrama:** Agendamento
- **Finalidade:** Registrar a reserva de um horário por um doador, para doar em uma campanha, e acompanhar a situação até a doação.
- **Quem grava:** `agendamentoService.js` (novo, Sprint 2). Criar: Leonardo. Confirmar, cancelar e concluir: Gabriel Aguiar. Meus agendamentos e cancelamento pelo doador: Henrique.

### 8.2 Estrutura do documento

| Campo | Tipo de dado | Preenchimento | Finalidade e regras |
|---|---|---|---|
| `_id` | ObjectId | Sistema | Identificador único do agendamento. |
| `doadorId` | String (referência) | Sistema | O doador logado que agendou. |
| `campanhaId` | String (referência) | Obrigatório | Campanha ATIVA que aceita o tipo sanguíneo do doador (ou doador com tipo DESCONHECIDO). |
| `horarioDisponivelId` **(novo)** | String (referência) | Obrigatório | O horário reservado. Precisa estar livre no momento de salvar. |
| `data` **(mudou)** | Date | Sistema | Dia da doação, sem hora. Copiado do horário reservado. |
| `horario` **(mudou)** | String "HH:mm" | Sistema | Hora de início, copiada do horário reservado. Na versão 1 era um objeto com horaInicio e horaTermino; agora segue o diagrama (horario: String). |
| `status` | String (enum StatusAgendamento) | Sistema | PENDENTE, CONFIRMADO, CANCELADO ou CONCLUIDO. Começa em PENDENTE e só muda pelas transições da tabela abaixo. |
| `presencaConfirmadaEm` **(novo, Sprint 3)** | Date | Opcional | Hora em que o doador clicou em "Vou comparecer" no lembrete (RF-11). Só o próprio doador grava, só com o agendamento PENDENTE ou CONFIRMADO e só até o horário. Não muda o `status`: o hemocentro vê "Presença confirmada" nos agendados. |

**Saiu desta coleção:**

- `enfermeiroId`: o enfermeiro que acompanha é o do horário reservado (`horariosDisponiveis.enfermeiroRegistro`).
- `preTriagem`: virou a coleção `preTriagens` (seção 9).

### 8.3 Regras

**Mudanças de status permitidas**

| De | Para | Quem muda e o que acontece |
|---|---|---|
| PENDENTE | CONFIRMADO | O hemocentro dono da campanha, depois de falar com o doador. |
| PENDENTE ou CONFIRMADO | CANCELADO | O hemocentro, ou o próprio doador até o horário marcado. O horário volta a ficar livre. |
| CONFIRMADO | CONCLUIDO | O hemocentro, depois da coleta. Soma 1 em `doadores.qtdDoacoes` e recalcula `rank`. |
| CONCLUIDO ou CANCELADO | — | Situações finais: não mudam mais. |

- Ao criar, a service confere: o horário continua livre; o doador não tem outro agendamento PENDENTE ou CONFIRMADO; o tipo sanguíneo do doador é aceito pela campanha (ou é DESCONHECIDO); o telefone do doador está preenchido.
- Agendamento não é apagado: cancelado ou concluído, ele fica como histórico do doador.
- O próprio doador pode preencher `presencaConfirmadaEm` em agendamento PENDENTE ou CONFIRMADO até o horário marcado. A confirmação não altera o status.

### 8.4 Exemplo preenchido (JSON)

Agendamento recém-criado pela doadora do exemplo da seção 4 (depois de preencher o telefone no Perfil):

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

### 8.5 Relações entre os dados

- **`doadorId`, `campanhaId` e `horarioDisponivelId`**: referências às coleções `doadores`, `campanhas` e `horariosDisponiveis`.
- **`data` e `horario` são cópias** do horário reservado, para listar e ordenar os agendamentos sem buscar o horário de cada um. A cópia não fica desatualizada, porque um horário reservado não pode ser alterado.
- **Telas que juntam dados**: "Meus agendamentos" junta a campanha e o hemocentro. A lista de agendados do hemocentro junta só os dados públicos do doador (nome, tipo sanguíneo e telefone), nunca o CPF nem a senha.

## 9. Coleção: `preTriagens` (nova)

### 9.1 Nome e finalidade

- **Coleção:** `preTriagens`
- **Classe do diagrama:** PreTriagem
- **Finalidade:** Guardar o resultado de cada quiz de pré-triagem respondido pelo doador.
- **Quem grava:** `preTriagemService.js` (novo). João Pedro, Sprint 2 (artefato 5 do planejamento).

### 9.2 Estrutura do documento

| Campo | Tipo de dado | Preenchimento | Finalidade e regras |
|---|---|---|---|
| `_id` | ObjectId | Sistema | Identificador único da pré-triagem. |
| `doadorId` | String (referência) | Sistema | O doador logado que respondeu. |
| `data` | Date | Sistema | Data e hora em que o quiz foi concluído. |
| `resultado` | String (enum ResultadoPreTriagem) | Sistema | POSSIVELMENTE_APTO ou INAPTO, calculado por `avaliarAptidao`. |

### 9.3 Regras

- **As respostas não são salvas**, porque são dados de saúde (RNF-07): só o resultado e a data. A resposta sobre o peso atualiza `doadores.pesoMenor50kg`.
- `avaliarAptidao` dá INAPTO se a idade (pela `dataNascimento`) estiver fora de 16 a 69 anos, se `pesoMenor50kg` for `true`, se for a primeira doação com mais de 60 anos ou se houver um impedimento temporário (doação recente, pouco sono, gripe ou febre, tatuagem recente, álcool, gravidez). Senão, POSSIVELMENTE_APTO.
- O resultado é informativo e não substitui a triagem feita no hemocentro. Vale a pré-triagem mais recente.

### 9.4 Exemplo preenchido (JSON)

Pré-triagem da doadora do exemplo da seção 4:

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d040",
  "doadorId": "65f1a2b3c4e5f6a7b8c9d010",
  "data": "2026-10-25T14:32:00.000Z",
  "resultado": "POSSIVELMENTE_APTO"
}
```

### 9.5 Relações entre os dados

- **Por que uma coleção própria** (na versão 1 era o objeto `preTriagem` dentro do agendamento): no diagrama, a PreTriagem é do Doador (um doador realiza zero ou mais pré-triagens) e não tem ligação com Agendamento. O quiz é feito antes de agendar, pode ser refeito e pode existir sem agendamento nenhum.
- **`doadorId`**: referência a `doadores`. A pré-triagem não fica dentro do doador porque cada vez que o quiz é refeito entra um documento novo, uma lista sem limite.

## 10. Integridade entre coleções

O MongoDB não tem chave estrangeira: ele aceita um `campanhaId` que aponta para uma campanha apagada. Quem garante as regras abaixo é a service de cada coleção e, com o RESTHeart, as permissões e os índices da seção 11.

| Situação | O que acontece | Quem garante |
|---|---|---|
| Hemocentro tenta editar ou excluir campanha de outro | Recusado: "Só o hemocentro que criou a campanha pode alterá-la." | `campanhaService` (em uso) |
| Cadastro com e-mail, CPF ou CNPJ repetido | Recusado, com a mensagem embaixo do campo. | `doadorService`, `hemocentroService` (em uso) e índices únicos |
| Excluir campanha com agendamento PENDENTE ou CONFIRMADO | Recusado. Agendamentos concluídos e cancelados continuam no histórico do doador, e a tela mostra "Campanha removida" quando a campanha não existe mais. | `campanhaService` (Sprint 2) |
| Remover horário reservado | Recusado. | `horarioService` (Sprint 2) |
| Cancelar agendamento | O horário volta a ficar livre, porque a situação do horário é calculada. | `agendamentoService` (Sprint 2) |
| Concluir agendamento | `status` CONCLUIDO no agendamento e `qtdDoacoes` e `rank` no doador são gravados juntos. Se uma gravação falhar, a outra é desfeita. | `agendamentoService` (Sprint 2) |
| Dois doadores reservam o mesmo horário ao mesmo tempo | A service confere antes de salvar. No MongoDB, o índice único parcial da seção 11 barra o segundo (o RESTHeart responde 409). | `agendamentoService` e índice |
| Doador abre a mesma campanha várias vezes no mesmo dia | Conta uma visualização só. A service confere antes de salvar; no MongoDB, o índice único da seção 11 barra a repetição (o RESTHeart responde 409, que a service trata como "já registrada"). | `campanhaService.registrarInteracao` e índice |
| Hemocentro quer ver os números de uma campanha de outro | Recusado: a `painelService` só calcula o funil das campanhas do próprio hemocentro. | `painelService` (Sprint 3) |
| Excluir a conta de um doador ou hemocentro | Não existe na aplicação. | — |

## 11. Índices

Índices deixam as buscas rápidas, e os índices únicos impedem valores repetidos mesmo com dois cadastros ao mesmo tempo. `npm run mongo:configurar` cria todos os índices desta seção, inclusive os índices parciais de users.

| Coleção | Campos | Tipo | Para quê |
|---|---|---|---|
| `doadores` | `email` | único | Login e cadastro sem e-mail repetido. |
| `doadores` | `cpf` | único | Cadastro sem CPF repetido. |
| `hemocentros` | `email` | único | Login do hemocentro. |
| `hemocentros` | `cnpj` | único | Cadastro sem CNPJ repetido. |
| `campanhas` | `hemocentroId` | comum | Lista de campanhas do hemocentro. |
| `campanhas` | `dataTermino` | comum | Lista do doador (só campanhas que ainda não terminaram). |
| `horariosDisponiveis` | `hemocentroId` + `data` | comum | Horários de um dia. |
| `agendamentos` | `doadorId` | comum | Meus agendamentos. |
| `agendamentos` | `campanhaId` | comum | Agendados da campanha. |
| `agendamentos` | `horarioDisponivelId` | único parcial* | Um horário tem no máximo um agendamento ativo. |
| `agendamentos` | `doadorId` | único parcial* | Um doador tem no máximo um agendamento ativo. |
| `preTriagens` | `doadorId` + `data` (decrescente) | comum | Pré-triagem mais recente do doador. |
| `users` | `perfil_unico` (`perfilId`) | único parcial (`perfilId` existe) | Não associa mais de uma conta ao mesmo perfil. |
| `users` | `cpf_unico` (`cpf`) | único parcial (`cpf` existe) | Não repete CPF nas contas de doadores. |
| `users` | `cnpj_unico` (`cnpj`) | único parcial (`cnpj` existe) | Não repete CNPJ nas contas de hemocentros. |

| `users` | `perfil_unico` (`perfilId`) | único parcial (`perfilId` existe) | Não associa mais de uma conta ao mesmo perfil. |
| `users` | `cpf_unico` (`cpf`) | único parcial (`cpf` existe) | Não repete CPF nas contas de doadores. |
| `users` | `cnpj_unico` (`cnpj`) | único parcial (`cnpj` existe) | Não repete CNPJ nas contas de hemocentros. |
| `interacoesCampanha` | `campanhaId` + `doadorId` + `tipo` + `dia` | único | Uma interação por doador, campanha, tipo e dia. Por começar em `campanhaId`, também serve à busca de todas as interações de uma campanha (painel do hemocentro). |
| `users` | `perfil_unico` (`perfilId`) | único parcial (`perfilId` existe) | Não associa mais de uma conta ao mesmo perfil. |
| `users` | `cpf_unico` (`cpf`) | único parcial (`cpf` existe) | Não repete CPF nas contas de doadores. |
| `users` | `cnpj_unico` (`cnpj`) | único parcial (`cnpj` existe) | Não repete CNPJ nas contas de hemocentros. |


\* Único parcial: vale só para os documentos com status PENDENTE ou CONFIRMADO, então agendamentos cancelados e concluídos podem repetir o horário e o doador. Usar `$in` em índice parcial exige MongoDB 6 ou mais novo; o `Codigo/restheart/README.md` já instala o 7. No `mongosh`, dentro do banco `restheart`:

```js
const ativo = { status: { $in: ["PENDENTE", "CONFIRMADO"] } };

db.agendamentos.createIndex({ horarioDisponivelId: 1 },
  { name: "horario_ativo_unico", unique: true, partialFilterExpression: ativo });

db.agendamentos.createIndex({ doadorId: 1 },
  { name: "doador_ativo_unico", unique: true, partialFilterExpression: ativo });
```

## 12. Diferenças em relação ao diagrama de classes

O banco segue o diagrama de classes (`DiagramaDeClasses.png`), com as diferenças abaixo. Na Sprint 3 o diagrama foi atualizado com os campos novos (`cpf`, `cnpj`, `email` do hemocentro, `nomeCampanha`, `sexo`, `notificacoesLidasEm` e `presencaConfirmadaEm`), a classe `InteracaoCampanha` e os enums novos; ele é gerado por `Documentacao/gerar-diagrama.py`.

| Classe | No diagrama | No banco | Por quê |
|---|---|---|---|
| Usuario | Classe abstrata com nome e dataNascimento. | Não vira coleção: os campos ficam em `doadores` e em `hemocentros.funcionarios`. | Classe abstrata não tem objetos próprios. |
| Doador | Sem CPF e sem senha. | Mais `cpf`; autenticação separada em `users`. | Cadastro e login. |
| Hemocentro | nome, telefone, endereco, localColeta. | Mais `cnpj`, `email` e `funcionarios`; autenticação separada em `users`. | Cadastro e login próprios; equipe embutida. |
| Funcionario e Enfermeiro | Classes com métodos próprios. | Itens de `hemocentros.funcionarios`, diferenciados por `cargo`. | As ações são feitas pela conta do hemocentro. |
| Campanha | Sem nome e sem status. | Mais `nomeCampanha`; status e prioridade calculados. | Título do card; dados que nunca ficam desatualizados. |
| HorarioDisponivel | horaInicio e horaTermino do tipo Time. | Texto "HH:mm", mais `hemocentroId` e `enfermeiroRegistro`. | O MongoDB não tem tipo só de hora; as associações viram referências. |
| Agendamento | data, horario e status. | Mais `doadorId`, `campanhaId` e `horarioDisponivelId`. | Associações "realiza" e "possui" e o horário reservado. |
| PreTriagem | data e resultado. | Mais `doadorId`. | Associação "realiza" com Doador. |

## 13. Decisões a validar com o grupo

**Login decidido:** as senhas ficam na coleção `users` do RESTHeart; os documentos de perfil não contêm senha.

1. **Faixas de nível** (seção 4.3): confirmar os limites de cada rank antes da Sprint 2 terminar.
2. **Telefone e local de coleta do hemocentro**: ficam `null` depois do cadastro. Falta uma tela para o hemocentro completá-los.
3. **Login**: manter `senhaHash` nas coleções ou passar para a coleção `users` do RESTHeart, como recomenda o `Codigo/restheart/README.md`.
4. **Coordenadas do hemocentro**: guardar `latitude` e `longitude` no cadastro, em vez de consultar o Nominatim a cada visita (`localizacaoService.js`).
5. **Excluir campanha com agendamentos**: confirmar a regra da seção 10.
6. **Cadastro de funcionários e enfermeiros** pela tela do hemocentro (Sprint 3). Até lá, o enfermeiro de exemplo vem do seed.



## 14. Conta de autenticação do RESTHeart

A senha não é campo de `doadores` nem de `hemocentros`. O RESTHeart recebe a senha em texto somente
no cadastro e a guarda como hash bcrypt na coleção própria `users`. O `_id` da conta é o e-mail.

```json
{
  "_id": "carlos.silva@email.com",
  "password": "$2a$...",
  "roles": ["doador"],
  "perfilId": "65f1a2b3c4e5f6a7b8c9d001",
  "cpf": "52998224725"
}
```

Contas de hemocentro usam `roles: ["hemocentro"]`, `perfilId` e `cnpj` no lugar de `cpf`. Essa
coleção é administrada pelo RESTHeart; usuários da aplicação não podem consultá-la.


## 15. Coleção: `interacoesCampanha` (nova na versão 3)

### 15.1 Nome e finalidade

- **Coleção:** `interacoesCampanha`
- **Classe do diagrama:** nenhuma. É um registro de uso, e não um objeto do domínio. No diagrama, o painel é a ação `Funcionario.acompanhar` as campanhas que o Hemocentro promove; recomenda-se anotar a coleção no diagrama.
- **Finalidade:** Registrar que um doador abriu os detalhes de uma campanha (visualização) ou demonstrou interesse nela (clicou em "Tenho interesse" ou abriu a tela de agendar). Alimenta as duas primeiras etapas do funil de mobilização do painel do hemocentro (RF-09 e RF-12).
- **Quem grava:** `campanhaService.registrarInteracao` (Gabriel Sousa Aguiar). **Quem lê:** `painelService.js` (Gabriel Sousa Aguiar).

### 15.2 Estrutura do documento

| Campo | Tipo de dado | Preenchimento | Finalidade e regras |
|---|---|---|---|
| `_id` | ObjectId | Sistema | Identificador único da interação. |
| `campanhaId` | String (referência) | Sistema | A campanha que o doador abriu. Precisa existir na hora de gravar. |
| `doadorId` | String (referência) | Sistema | O doador logado. Com o RESTHeart, o ACL impõe o `doadorId` do próprio perfil. |
| `tipo` | String (enum TipoInteracao) | Sistema | `VISUALIZACAO` ou `INTERESSE`. |
| `dia` | Date | Sistema | O dia da interação, sem hora (meia-noite UTC), no fuso de quem usava. Define o limite de uma por dia. |

**Enum novo `TIPO_INTERACAO`** (`constants/enums.js`): `VISUALIZACAO` (abriu os detalhes da campanha) e `INTERESSE` (clicou em "Tenho interesse" no Início ou abriu a tela de agendar).

### 15.3 Campos calculados (não ficam no banco)

O funil e o resumo do painel não são salvos: a `painelService` calcula a cada busca, então nunca ficam desatualizados.

| Número | Como é calculado |
|---|---|
| Visualizações | Interações `VISUALIZACAO` da campanha. |
| Interesses | Interações `INTERESSE` da campanha. |
| Agendamentos | Agendamentos da campanha que não estão `CANCELADO`. |
| Doações concluídas | Agendamentos da campanha com `status` `CONCLUIDO`. |
| Agendados hoje | Agendamentos das campanhas do hemocentro, com `data` de hoje, que não estão `CANCELADO`. |
| Esperando confirmação | Agendamentos `PENDENTE` das campanhas do hemocentro. |
| Doações no mês | Agendamentos `CONCLUIDO` com `data` no mês de hoje. O agendamento não guarda a hora em que foi concluído, então vale o dia marcado. |
| Horários livres na semana | Horários do hemocentro, de hoje a daqui a 6 dias, que ainda não começaram e não têm agendamento `PENDENTE` ou `CONFIRMADO`. |

### 15.4 Regras

- Uma interação por doador, campanha, tipo e dia: abrir a campanha dez vezes no mesmo dia conta uma visualização. Quem garante é a service e, no MongoDB, o índice único da seção 11.
- Como o limite é por dia, um doador que volta em outro dia conta de novo. Os números do funil são, portanto, **interações**, e não doadores diferentes.
- Só o doador gera interação. O hemocentro que abre a própria campanha não conta.
- A interação não é apagada nem alterada: o histórico dos números do painel depende dela.

### 15.5 Exemplo preenchido (JSON)

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d050",
  "campanhaId": "65f1a2b3c4e5f6a7b8c9d003",
  "doadorId": "65f1a2b3c4e5f6a7b8c9d001",
  "tipo": "VISUALIZACAO",
  "dia": "2026-11-08T00:00:00.000Z"
}
```

### 15.6 Relações entre os dados

- **`campanhaId` e `doadorId`**: referências às coleções `campanhas` e `doadores`.
- **Telas que juntam dados**: o painel do hemocentro junta as interações com os agendamentos da mesma campanha para montar o funil. Nenhuma tela mostra quem foi o doador de cada interação: só as contagens saem da service.
