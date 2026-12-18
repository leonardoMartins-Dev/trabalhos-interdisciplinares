# Documentação do Projeto RecyGo

* **Projeto:** RecyGo, reciclagem gamificada em condomínios
* **Disciplina:** Trabalho Interdisciplinar 1: Aplicações Web, Engenharia de Software, ICEI, PUC Minas (1º semestre de 2026)
* **Equipe:** Ana Ayla Pires Reis, Henrique Ignacio Ferreira Souza, José Venâncio de Carvalho Freitas, Leonardo Avila, Leonardo Martins Macedo e Patrick da Lomba Fernandes de Souza
* **Professores:** Isabela Borlido, Ricardo Bruno e Luiz Carlos

A documentação está organizada assim:

1. [Contexto](#contexto): problema, objetivos, justificativa e público-alvo
2. [Requisitos](#requisitos)
3. [Projeto da Interface](#projeto-da-interface): fluxo de telas
4. [Metodologia](#metodologia)
5. [Solução Implementada](#solução-implementada): funcionalidades, estruturas de dados e API
6. [Entregas das Sprints](#entregas-das-sprints)
7. [Referências](#referências)

---

# Contexto

## Problema

A coleta seletiva depende de um gesto que acontece dentro de casa: separar o lixo reciclável. Em
condomínios residenciais, mesmo quando há lixeiras separadas e um dia de coleta definido, a adesão costuma
ser baixa e irregular. Três fatores pesam nisso:

* **Falta de retorno:** o morador separa o material e não vê resultado nenhum, nem para ele, nem para o
  condomínio.
* **Falta de incentivo:** não há nada que diferencie quem recicla de quem não recicla, e o hábito se perde.
* **Falta de visibilidade para a gestão:** o síndico não sabe quem participa, o que é mais reciclado ou quem
  deixou de reciclar, e por isso não consegue agir.

## Objetivos

**Objetivo geral:** desenvolver um software que incentive e facilite a prática da reciclagem em condomínios
residenciais por meio de gamificação, registro de materiais e visibilidade do impacto ambiental individual e
coletivo.

**Objetivos específicos:**

1. Permitir que o morador registre cada reciclagem (material, peso e ponto de coleta) em poucos cliques.
2. Converter as reciclagens em pontos, ranking do condomínio e conquistas, para estimular a participação
   contínua.
3. Mostrar ao morador o próprio impacto: quilos reciclados, CO₂ evitado e sequência de dias ativos.
4. Dar ao síndico um painel com a participação de cada morador e um alerta para quem parou de reciclar.
5. Permitir que cada condomínio configure os materiais aceitos, os pontos de coleta e os horários.

## Justificativa

A gamificação usa elementos de jogos (pontos, ranking, conquistas) para engajar pessoas em atividades que
não são jogos. Num condomínio, onde os moradores se conhecem e dividem os mesmos espaços, a comparação com
os vizinhos e o reconhecimento público são um incentivo natural. Somar isso ao registro de cada reciclagem
cria o retorno que hoje não existe e entrega ao síndico dados para agir, em vez de depender de campanhas
pontuais.

## Público-alvo

* **Moradores de condomínios residenciais**, de diferentes idades e familiaridade com tecnologia. A
  interface precisa ser direta: registrar uma reciclagem não pode tomar mais que alguns segundos.
* **Síndicos e gestores de condomínio**, responsáveis por organizar a coleta seletiva, que precisam de uma
  visão consolidada da participação dos moradores.

---

# Requisitos

## Requisitos funcionais

| ID | Requisito | Responsável | Sprint |
|---|---|---|---|
| RF-01 | O sistema deve permitir que o morador faça login com e-mail e senha e seja levado à tela do seu perfil | Ana Ayla | 1 e 2 |
| RF-02 | O sistema deve permitir que o morador crie uma conta informando o código do condomínio e o apartamento | Patrick Souza | 1 e 2 |
| RF-03 | O sistema deve permitir cadastrar um condomínio (dados, endereço, coleta, materiais e responsável) e gerar um código único | Henrique Ignacio | 1 |
| RF-04 | O sistema deve oferecer uma página central para escolher entre cadastrar condomínio ou morador | Henrique Ignacio | 2 |
| RF-05 | O sistema deve exibir ao morador um painel com pontos, quilos no mês, posição no ranking, CO₂ evitado, sequência de dias, reciclagem por tipo e atividade recente | José Venâncio | 1 |
| RF-06 | O sistema deve permitir registrar uma reciclagem informando material, peso e ponto de coleta, mostrando os pontos e o CO₂ antes de salvar | Leonardo Avila | 1 |
| RF-07 | O sistema deve exibir o ranking do condomínio com pódio, classificação completa e as conquistas do usuário | Leonardo Martins | 1 e 2 |
| RF-08 | O sistema deve exibir ao síndico um painel com indicadores do condomínio e a lista de moradores | José Venâncio | 2 |
| RF-09 | O sistema deve alertar o síndico sobre moradores sem reciclagem há mais de 7 dias | José Venâncio | 2 |
| RF-10 | O sistema deve permitir ao síndico adicionar moradores e desativar ou reativar contas | José Venâncio | 2 |
| RF-11 | O sistema deve impedir o login de contas desativadas pelo síndico | José Venâncio | 2 |

## Requisitos não funcionais

| ID | Requisito | Como foi atendido |
|---|---|---|
| RNF-01 | A aplicação deve usar Node.js e JSON Server como back-end (exigência da disciplina) | `codigo/index.js` com JSON Server 0.17 |
| RNF-02 | As telas de acesso e de cadastro devem funcionar no computador e no celular | Layouts responsivos no login, nos cadastros e no hub (os painéis foram pensados para o computador) |
| RNF-03 | O registro de uma reciclagem deve ser concluído em uma única tela | Material, peso e ponto de coleta no mesmo formulário |
| RNF-04 | Os formulários devem validar os dados antes de enviar | Validação de e-mail, senha, CPF, telefone e campos obrigatórios |

---

# Projeto da Interface

## Fluxo de telas

```mermaid
flowchart TD
    A["/ (página inicial)"] --> L["Login"]
    L -->|Criar conta| CU["Cadastro de morador<br/>(código do condomínio)"]
    CU --> L
    H["Hub de cadastros<br/>/modulos/Cadastros/"] -->|Condomínio| CC["Cadastro de condomínio<br/>4 etapas + código único"]
    CC --> H
    H -->|Faça login| L
    L -->|perfil morador| D["Meu Painel"]
    L -->|perfil síndico| DS["Painel do Síndico"]
    D <--> R["Registrar reciclagem"]
    D <--> RK["Ranking"]
    R <--> RK
    DS --> M["Adicionar morador /<br/>desativar ou reativar conta"]
```

O menu lateral das telas do morador leva ao painel, ao registro de reciclagem, ao ranking e ao botão de
sair. O hub de cadastros é acessado pelo endereço `/modulos/Cadastros/index.html`.

---

# Metodologia

O projeto foi desenvolvido em **duas sprints**. Em cada uma, cada membro ficou responsável por um artefato
(uma funcionalidade completa) e entregou uma *Orientação de Avaliação* com as telas e os cenários de teste.

* **Organização do código:** uma pasta por funcionalidade em `codigo/public/modulos/`, o que permitiu que
  cada membro trabalhasse sem conflitar com os outros.
* **Versionamento:** Git e GitHub, com uma branch por membro (por exemplo `S1-Ana`, `S1-Jose`,
  `Leonardo`) e integração na `master` por Pull Request.
* **Integração de dados:** na Sprint 1 algumas telas usavam dados fictícios no próprio JavaScript; na
  Sprint 2 todas passaram a ler e gravar na API do JSON Server.

## Ferramentas

| Ambiente | Plataforma |
|---|---|
| Repositório de código | GitHub |
| Editor de código | Visual Studio Code (com Live Server) |
| Back-end e API | Node.js + JSON Server |
| Documentação das entregas | Microsoft Word |

---

# Solução Implementada

## Funcionalidades

### Login

Autentica o usuário pelos dados de `/usuarios`, mostra mensagens de erro (campos vazios, e-mail ou senha
incorretos, servidor fora do ar, conta desativada) e salva a sessão em `sessionStorage`. O morador é levado
ao *Meu Painel* e o síndico ao *Painel do Síndico*.

* **Responsável:** Ana Ayla
* **Estrutura de dados:** [Usuários](#usuários)
* **Acesso:** abra `http://localhost:3000`

![Tela de login](images/01-login.png)

### Cadastro de morador

O morador informa nome, e-mail, telefone (opcional), apartamento, senha e o **código do condomínio**. O botão
*Buscar* confirma o condomínio antes de criar a conta, que já nasce vinculada a ele.

* **Responsável:** Patrick Souza
* **Estrutura de dados:** [Usuários](#usuários) e [Condomínios](#condomínios)
* **Acesso:** na tela de login, clique em *Criar conta*

![Cadastro de morador](images/02-cadastro-usuario.png)

### Hub de cadastros e cadastro de condomínio

O hub é a porta de entrada para cadastrar um condomínio ou um morador. O cadastro de condomínio tem quatro
etapas com barra de progresso:

1. **Dados do condomínio:** tipo (residencial, casas, misto ou comercial), nome, CNPJ, torres e unidades.
2. **Endereço:** CEP, logradouro, número, bairro, cidade e UF.
3. **Coleta e materiais:** pontos de coleta, dias da semana, horário e os materiais aceitos, cada um com sua
   pontuação por quilo.
4. **Responsável:** nome, CPF, e-mail, telefone, cargo e senha do síndico.

Ao concluir, o sistema gera o **código único** do condomínio (iniciais do nome + ano, como `C1-2026`), salva o
condomínio e cria a conta do síndico.

* **Responsável:** Henrique Ignacio
* **Estrutura de dados:** [Condomínios](#condomínios) e [Usuários](#usuários)
* **Acesso:** `http://localhost:3000/modulos/Cadastros/index.html`

| Hub de cadastros | Etapa 1 do cadastro de condomínio |
| :---: | :---: |
| ![Hub de cadastros](images/03-hub-cadastros.png) | ![Cadastro de condomínio](images/04-cadastro-condominio.png) |

### Meu Painel (morador)

Resumo do morador: pontos acumulados, quilos reciclados no mês, posição no ranking do condomínio, CO₂ evitado
(estimado por um fator para cada material), sequência de dias com reciclagem, barras de reciclagem por tipo
e as cinco atividades mais recentes.

* **Responsável:** José Venâncio
* **Estrutura de dados:** [Coletas](#coletas)
* **Acesso:** entre como morador (por exemplo `ana@recygo.com` / `123456`)

![Painel do morador](images/05-painel-morador.png)

### Registrar reciclagem

O morador escolhe um dos seis materiais, informa o peso e o ponto de coleta. Um resumo ao lado mostra, antes
de salvar, os pontos e o CO₂ evitado. Ao registrar, a coleta é gravada em `/coletas` e passa a contar no
painel e no ranking.

| Material | Pontos por kg |
|---|---|
| Plástico | 50 |
| Papel / Papelão | 40 |
| Metal / Lata | 70 |
| Vidro | 35 |
| Eletrônicos | 120 |
| Tetra Pak | 45 |

* **Responsável:** Leonardo Avila
* **Estrutura de dados:** [Coletas](#coletas)
* **Acesso:** como morador, clique no ícone de reciclagem do menu lateral

![Registrar reciclagem](images/06-registrar-reciclagem.png)

### Ranking do condomínio

Pódio com os três moradores com mais pontos, classificação completa (do 4º em diante) com barra
proporcional e destaque para o usuário logado. As conquistas são calculadas a partir das coletas:

| Conquista | Regra |
|---|---|
| 🌿 Iniciante Verde | Pelo menos uma reciclagem registrada |
| ♻️ Reciclador Fiel | Cinco reciclagens ou mais |
| 🔥 N dias | Sequência de cinco dias ou mais com reciclagem |
| 🏆 Top 1 | Primeiro lugar no ranking do condomínio |
| 🌍 100 kg | Cem quilos reciclados ou mais |

* **Responsável:** Leonardo Martins
* **Estrutura de dados:** [Usuários](#usuários) e [Coletas](#coletas)
* **Acesso:** como morador, clique no ícone de gráfico do menu lateral

![Ranking](images/07-ranking.png)

### Painel do Síndico

Indicadores do condomínio (moradores cadastrados, quilos no mês, material mais reciclado e moradores ativos
no mês), alerta de moradores sem reciclagem há mais de 7 dias e a lista de moradores com apartamento, total
reciclado, materiais, último registro e status. O síndico pode adicionar moradores e desativar ou reativar
contas; uma conta desativada não consegue entrar no sistema.

* **Responsável:** José Venâncio
* **Estrutura de dados:** [Usuários](#usuários) e [Coletas](#coletas)
* **Acesso:** entre como síndico (`jose@gmail.com` / `12345678`)

| Painel do síndico | Adicionar morador |
| :---: | :---: |
| ![Painel do síndico](images/08-painel-sindico.png) | ![Adicionar morador](images/09-adicionar-morador.png) |

## Estruturas de Dados

Os dados ficam em dois arquivos: `codigo/db/db.json` (usuários e coletas, servidos pelo JSON Server) e
`codigo/db/condominios.json` (condomínios, servidos pelas rotas extras do `index.js`).

### Usuários

Moradores e síndicos. O campo `role` define o perfil (`user` ou `sindico`) e `ativo` controla o acesso.

```json
{
  "id": 1,
  "nome": "Ana Maria Costa",
  "email": "ana@recygo.com",
  "senha": "123456",
  "apartamento": "304",
  "condominioId": "condo_1779059689170",
  "condominioNome": "Condominio Teste",
  "role": "user",
  "ativo": true,
  "criadoEm": "2026-01-15T10:00:00Z"
}
```

### Coletas

Cada reciclagem registrada. Os pontos são calculados na hora do registro (peso × pontos por kg do material).

```json
{
  "id": 1,
  "usuarioId": 1,
  "condominioId": "condo_1779059689170",
  "material": "Plastico",
  "kg": 2.5,
  "pontos": 125,
  "data": "2026-06-07T14:32:00Z"
}
```

### Condomínios

Dados do condomínio, endereço, responsável, configuração da coleta e materiais aceitos. O `codigo_unico` é o
que o morador digita no cadastro.

```json
{
  "id": "condo_1779059689170",
  "codigo_unico": "C1-2026",
  "nome": "Condominio Teste",
  "tipo": "Residencial",
  "cnpj": null,
  "num_torres": 2,
  "total_unidades": 34,
  "qr_code_url": "https://recygo.app/qr/C1-2026",
  "endereco": {
    "cep": "32015-210",
    "logradouro": "rua",
    "numero": "123",
    "complemento": "bloco 1",
    "bairro": "buritis",
    "cidade": "belo horizonte",
    "uf": "MG"
  },
  "responsavel": {
    "nome": "Jose",
    "cpf": "123.456.789-09",
    "email": "jose@gmail.com",
    "telefone": "(31) 99999-9999",
    "cargo": "Síndico"
  },
  "pontos_coleta": [
    { "id": "pc_001", "nome": "Terreo", "capacidade_litros": 500, "tipo_acesso": "Livre", "ativo": true }
  ],
  "coleta_config": {
    "dias_semana": ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"],
    "horario_inicio": "07:00",
    "horario_fim": "09:00"
  },
  "materiais_aceitos": [
    { "nome": "Plástico", "pts_por_kg": 50, "ativo": true },
    { "nome": "Papel / Papelão", "pts_por_kg": 40, "ativo": true },
    { "nome": "Metal / Lata", "pts_por_kg": 70, "ativo": true },
    { "nome": "Vidro", "pts_por_kg": 35, "ativo": true },
    { "nome": "Eletrônicos", "pts_por_kg": 120, "ativo": true }
  ],
  "criado_em": "2026-05-17T23:14:49.170Z"
}
```

## Módulos e APIs

| Endpoint | Métodos | Origem |
|---|---|---|
| `/usuarios` | `GET`, `POST`, `PATCH` | JSON Server (`db.json`) |
| `/coletas` | `GET`, `POST` | JSON Server (`db.json`) |
| `/condominios` | `GET`, `POST` | Rotas extras em `index.js` (`condominios.json`) |

O JSON Server aceita filtros na URL, usados nas telas: `/usuarios?email=...` (login),
`/coletas?usuarioId=1` (painel do morador) e `/coletas?condominioId=...` (ranking e painel do síndico).

**Bibliotecas e serviços:**

* [JSON Server 0.17](https://www.npmjs.com/package/json-server/v/0.17.4): API REST a partir de um arquivo JSON
* [Express](https://expressjs.com/): base do JSON Server, usada nas rotas extras
* [Tailwind CSS](https://tailwindcss.com/) (CDN): estilos do hub, do cadastro de condomínio e do ranking
* [Google Fonts](https://fonts.google.com/): DM Sans, Syne, Inter, Outfit e DM Mono

---

# Entregas das Sprints

As *Orientações de Avaliação* de cada membro, com as telas e os cenários de teste, estão em
[`entregas/`](entregas/):

| Sprint | Artefato | Responsável | Documento |
|---|---|---|---|
| 1 | Tela de login | Ana Ayla | [Sprint1-Login-AnaAyla.docx](entregas/Sprint1-Login-AnaAyla.docx) |
| 1 | Cadastro de usuários | Patrick Souza | [Sprint1-CadastroUsuarios-PatrickSouza.docx](entregas/Sprint1-CadastroUsuarios-PatrickSouza.docx) |
| 1 | Cadastro de condomínios | Henrique Ignacio | [Sprint1-CadastroCondominios-HenriqueIgnacio.docx](entregas/Sprint1-CadastroCondominios-HenriqueIgnacio.docx) |
| 1 | Painel do morador | José Venâncio | [Sprint1-DashboardMorador-JoseVenancio.docx](entregas/Sprint1-DashboardMorador-JoseVenancio.docx) |
| 1 | Registro de reciclagens | Leonardo Avila | [Sprint1-RegistroReciclagens-LeonardoAvila.docx](entregas/Sprint1-RegistroReciclagens-LeonardoAvila.docx) |
| 1 | Ranking dos usuários | Leonardo Martins | [Sprint1-Ranking-LeonardoMartins.docx](entregas/Sprint1-Ranking-LeonardoMartins.docx) |
| 2 | Login com validação no `db.json` | Ana Ayla | [Sprint2-Login-AnaAyla.docx](entregas/Sprint2-Login-AnaAyla.docx) |
| 2 | Cadastro de usuários gravando no `db.json` | Patrick Souza | [Sprint2-CadastroUsuarios-PatrickSouza.docx](entregas/Sprint2-CadastroUsuarios-PatrickSouza.docx) |
| 2 | Hub de cadastros | Henrique Ignacio | [Sprint2-HubCadastros-HenriqueIgnacio.docx](entregas/Sprint2-HubCadastros-HenriqueIgnacio.docx) |
| 2 | Painel do síndico | José Venâncio | [Sprint2-DashboardSindico-JoseVenancio.docx](entregas/Sprint2-DashboardSindico-JoseVenancio.docx) |

---

# Referências

* MDN Web Docs. **Fetch API**. Disponível em: https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API.
* MDN Web Docs. **Window.sessionStorage**. Disponível em: https://developer.mozilla.org/pt-BR/docs/Web/API/Window/sessionStorage.
* TYPICODE. **JSON Server** (v0.17.4). Disponível em: https://www.npmjs.com/package/json-server/v/0.17.4.
* TAILWIND LABS. **Tailwind CSS: Play CDN**. Disponível em: https://tailwindcss.com/docs/installation/play-cdn.
