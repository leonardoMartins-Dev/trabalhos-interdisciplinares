# VemDoar: guia do código

Este guia é para a equipe toda. Ele explica **como rodar o projeto**, **como o código está organizado**,
**o que é cada pasta** e **onde cada um faz a sua parte**. Leia uma vez inteiro; depois use o
[sumário](#sumário) para consultar.

O VemDoar é uma plataforma de agendamento e engajamento na doação de sangue
(Trabalho Interdisciplinar 2, ICEI PUC Minas, equipe 6 "O.K").

| | |
|---|---|
| **Frontend** | React 19 + Vite 8 (JavaScript), React Router 7 |
| **Dados na Sprint 1** | Em memória, dentro do próprio React (não precisa instalar banco) |
| **Dados depois** | MongoDB, acessado pelo RESTHeart v9 |
| **Qualidade** | oxlint (procura erros no código) + Vitest (testes automáticos) |
| **Base** | Mesmo padrão do projeto do professor, o SecureLoginPUC_React |

## Sumário

1. [Como rodar o projeto](#1-como-rodar-o-projeto)
2. [A arquitetura em 1 minuto](#2-a-arquitetura-em-1-minuto)
3. [Mapa das pastas](#3-mapa-das-pastas)
4. [Cada parte em detalhe](#4-cada-parte-em-detalhe)
5. [Exemplo: o caminho de um cadastro](#5-exemplo-o-caminho-de-um-cadastro)
6. [Onde fazer cada coisa](#6-onde-fazer-cada-coisa)
7. [Sprint 1: quem faz o quê e onde](#7-sprint-1-quem-faz-o-quê-e-onde)
8. [Passo a passo: criando a sua funcionalidade](#8-passo-a-passo-criando-a-sua-funcionalidade)
9. [Componentes prontos para usar](#9-componentes-prontos-para-usar)
10. [Login e sessão nas suas telas](#10-login-e-sessão-nas-suas-telas)
11. [Padrões que todo mundo segue](#11-padrões-que-todo-mundo-segue)
12. [Banco de dados: hoje e depois](#12-banco-de-dados-hoje-e-depois)
13. [Testes e lint](#13-testes-e-lint)
14. [Git: trabalhando em grupo](#14-git-trabalhando-em-grupo)
15. [Problemas comuns](#15-problemas-comuns)
16. [Delegação de funções e priorização](#16-delegação-de-funções-e-priorização)

---

## 1. Como rodar o projeto

### O que precisa ter instalado

| Programa | Versão | Como conferir | Onde baixar |
|---|---|---|---|
| **Node.js** (já vem com o npm) | 20.19 ou mais nova, ou 22.12 ou mais nova (recomendado: 22 ou 24 LTS) | `node -v` | https://nodejs.org |
| **Git** | qualquer recente | `git --version` | https://git-scm.com |
| Editor | recomendado: VS Code | | https://code.visualstudio.com |

Não precisa instalar MongoDB nem Java nesta sprint.

### Passo a passo (primeira vez)

```bash
# 1. Baixar o repositório
git clone https://github.com/leonardoMartins-Dev/trabalhos-interdisciplinares.git
cd trabalhos-interdisciplinares/TI2-VemDoar/Codigo/frontend

# 2. Instalar as dependências (cria a pasta node_modules; demora um pouco)
npm install

# 3. Criar o arquivo de configuração (opcional: sem ele o projeto usa os valores padrão)
cp .env.example .env          # Mac / Linux / Git Bash
copy .env.example .env        # Windows (Prompt de Comando)

# 4. Rodar
npm run dev
```

O terminal mostra o endereço, normalmente **http://localhost:5173**. Abra no navegador.
Para parar o servidor: **Ctrl + C** no terminal.

Nas próximas vezes, basta `cd Codigo/frontend` e `npm run dev`.
Depois de um `git pull`, rode `npm install` de novo (alguém pode ter adicionado uma dependência).

### O que você deve ver

- `/`: boas-vindas, onde a pessoa escolhe se é doador ou hemocentro.
- `/cadastro` e `/login`: cadastro e login do **doador** (painel vermelho à esquerda, formulário à direita).
- `/hemocentro/cadastro` e `/hemocentro/login`: cadastro e login do **hemocentro**.
- Depois do login você cai em `/inicio` (página provisória), que leva para as **Campanhas**.

| `/` boas-vindas | `/cadastro` doador |
|---|---|
| ![Tela de boas-vindas com os botões "Sou Doador" e "Sou Hemocentro"](../Documentacao/Sprints/sprint1/imagens/01-boas-vindas.png) | ![Cadastro do doador com o cartão sendo montado ao vivo](../Documentacao/Sprints/sprint1/imagens/02-cadastro-doador.png) |
| **`/campanhas` doador** | **`/campanhas/nova` hemocentro** |
| ![Lista de campanhas ativas com distância e mapa](../Documentacao/Sprints/sprint1/imagens/05-campanhas-doador.png) | ![Formulário de criar campanha com a prévia do card](../Documentacao/Sprints/sprint1/imagens/09-criar-campanha.png) |

Todas as telas, com explicação: [`Sprint1.md` → Telas](../Documentacao/Sprints/sprint1/Sprint1.md#telas).

**Contas de teste** (já existem quando a aplicação abre):

| Perfil | Onde entrar | E-mail | Senha |
|---|---|---|---|
| Doador | `/login` | `carlos.silva@email.com` | `doador123` |
| Doadora | `/login` | `maria.souza@email.com` | `doadora123` |
| Hemocentro | `/hemocentro/login` | `contato@hemocentrobh.org` | `hemocentro123` |
| Outro hemocentro | `/hemocentro/login` | `contato@hemocentrocontagem.org` | `hemocentro123` |

O passo a passo para testar cada funcionalidade da Sprint 1 está em
[`Documentacao/Sprints/sprint1/Sprint1.md`](../Documentacao/Sprints/sprint1/Sprint1.md#como-testar).

**Molde visual de todas as telas** (Igor, inclusive as das próximas sprints): com o `npm run dev`
rodando, abra http://localhost:5173/preview/telas.html e escolha a tela no canto de baixo.

![Molde do Igor aberto na tela de detalhes do hemocentro](../Documentacao/Sprints/sprint1/imagens/15-molde-igor.png)

> **Os dados ficam na memória.** Ao recarregar a página (F5), tudo o que foi cadastrado some e o banco
> volta só com a conta de teste. Isso é esperado na Sprint 1.

### Comandos

Todos rodam dentro de `Codigo/frontend`.

| Comando | O que faz |
|---|---|
| `npm run dev` | Roda o projeto em modo desenvolvimento. Ao salvar um arquivo, a tela atualiza sozinha |
| `npm test` | Roda todos os testes automáticos (arquivos `*.test.js`) uma vez |
| `npm run test:watch` | Roda os testes e fica repetindo a cada arquivo salvo |
| `npm run lint` | Procura erros comuns no código (variável não usada, hook no lugar errado...) |
| `npm run build` | Gera a versão final, otimizada, na pasta `dist/` |
| `npm run preview` | Abre a versão gerada pelo `build`, para conferir antes de publicar |

### Configuração (`frontend/.env`)

| Variável | Padrão | Para quê |
|---|---|---|
| `VITE_FONTE_DADOS` | `memoria` | De onde vêm os dados: `memoria` ou `restheart` |
| `VITE_RESTHEART_URL` | `http://localhost:8080` | Endereço do RESTHeart (só com `restheart`) |
| `VITE_MEMORIA_LATENCIA_MS` | `300` | Atraso falso do banco em memória, para ver os estados de "carregando" |
| `VITE_RECAPTCHA_ATIVO` | `true` | `false` desliga o "Não sou um robô" do login (útil para testar rápido) |
| `VITE_RECAPTCHA_SITE_KEY` | (vazio) | Chave do Google reCAPTCHA. Vazio = chave de teste (mostra um aviso vermelho) |

- Depois de mudar o `.env`, **pare e rode `npm run dev` de novo**.
- O `.env` não vai para o Git; o modelo versionado é o `.env.example`.
- **Nunca coloque senha ou chave secreta no `.env`**: tudo que começa com `VITE_` vai parar no navegador.

---

## 2. A arquitetura em 1 minuto

O projeto é organizado em **camadas**. Cada camada só conversa com a de baixo:

```
 ┌───────────────────────────────────────────────────────────────────────────┐
 │  NAVEGADOR (tudo isto é React, roda no computador de quem acessa)         │
 │                                                                           │
 │   main.jsx          liga tudo: fontes, estilos, rotas e o login           │
 │      │                                                                    │
 │   App.jsx           ROTAS: qual página aparece em cada endereço (/login)  │
 │      │                                                                    │
 │   PÁGINAS           features/*/pages/ e pages/                            │
 │      │              montam a tela juntando componentes                    │
 │      │                                                                    │
 │   COMPONENTES       features/*/components/ e components/                  │
 │      │              formulários, campos, botões; reagem ao usuário        │
 │      │                                                                    │
 │   SERVICES          services/*.js                                         │
 │      │              regras de negócio: validar, conferir repetidos,       │
 │      │              gerar hash da senha, montar o documento               │
 │      │                                                                    │
 │   DB                services/db/index.js                                  │
 │      ├──▶ memoriaDb.js     Sprint 1: guarda tudo numa lista na memória    │
 │      └──▶ restheartDb.js   ou: ──────HTTP──▶ RESTHeart ──▶ MongoDB         │
 └───────────────────────────────────────────────────────────────────────────┘

 Usados por todas as camadas:
   AuthProvider   quem está logado (envolve a aplicação inteira)
   constants/     enums da documentação (O_POSITIVO, INICIANTE...)
   utils/         máscaras e validações
   styles/        cores, fontes e espaços (tokens)
   config/        leitura do .env
```

### As 3 regras de ouro

1. **Tela nunca fala com o banco.** Página e componente chamam uma *service*; só a service chama o `db`.
   Isso é o que permite trocar a memória pelo MongoDB sem mexer em nenhuma tela.
2. **Os dados seguem a [Documentação de Estrutura de Dados](../Documentacao/EstruturaDeDados.md)**
   (PDF em `Documentacao/EstruturaDeDados.pdf`): mesmos nomes de campos e os enums de
   `src/constants/enums.js`. Lá estão as seis coleções (inclusive `horariosDisponiveis` e `preTriagens`, da
   Sprint 2), os campos calculados, as regras entre coleções e os índices. As entidades e as ligações entre
   elas estão no diagrama de classes ([`DiagramaDeClasses.png`](../Documentacao/DiagramaDeClasses.png)).
3. **O visual usa as peças prontas**: componentes de `src/components/` e as variáveis de
   `src/styles/tokens.css`. Assim todas as telas ficam com a mesma cara.

### Por que uma pasta por funcionalidade (`features/`)?

Cada membro trabalha na sua pasta (`features/campanhas`, `features/hemocentros`...). Isso evita que
duas pessoas mexam no mesmo arquivo ao mesmo tempo (menos conflito no Git) e deixa fácil achar o código
de cada funcionalidade. O que é usado por todos fica fora de `features/` (`components/`, `services/`,
`utils/`...).

---

## 3. Mapa das pastas

### O repositório

```
TI2-VemDoar/
├── README.md            apresentação do projeto, equipe e como rodar
├── render.yaml          publicação do RESTHeart no Render
├── Codigo/              todo o código (detalhado logo abaixo)
├── Documentacao/        introdução, problema, personas e requisitos (README.md e
│   │                    Documentação-VemDoar .docx/.pdf), estrutura de dados, diagrama
│   │                    de classes (DiagramaDeClasses.png) e modelos de ata de acordo
│   └── Sprints/
│       ├── sprint1/     planejamento (PDF), relatório Sprint1.md (o que foi entregue,
│       │                quem fez e como testar) e imagens/ (prints das telas)
│       ├── sprint2/     planejamento (PlanejamentoSprint2.pdf e Sprint2.md, com o mesmo
│       │                conteúdo) e imagens/ (wireframes de cada artefato)
│       └── sprint3/     planejamento, relatório final e imagens/ (prints da entrega)
├── Divulgacao/
│   ├── Apresentacao/    pitch deck (PDF e PPTX) e roteiro da apresentação
│   └── Video/           vídeo de divulgação e roteiro
├── LICENSE              licença do repositório (CC BY 4.0)
└── CITATION.cff         dados para citar o projeto
```

Quase todo o trabalho de programação acontece em `Codigo/frontend/src/`.

### Dentro de `Codigo/`

```
Codigo/
├── README.md                    este guia
├── restheart/
│   └── README.md                como subir MongoDB + RESTHeart (para depois da Sprint 1)
└── frontend/                    a aplicação React: é aqui que todo mundo programa
    ├── index.html               a única página HTML; o React desenha tudo dentro dela
    ├── package.json             nome do projeto, comandos (npm run ...) e dependências
    ├── package-lock.json        versões exatas instaladas (vai para o Git; não edite na mão)
    ├── vite.config.js           configuração do Vite (servidor e build) e dos testes
    ├── .oxlintrc.json           regras do lint
    ├── .env.example             modelo das configurações (copie para .env)
    ├── .gitignore               o que não vai para o Git (node_modules, dist, .env)
    ├── DESIGN.md                cores, fontes, componentes e regras visuais
    ├── PRODUCT.md               resumo do produto: usuários, princípios, restrições
    ├── README.md                resumo curto com os comandos e as contas de teste
    ├── preview/                 MOLDE VISUAL das telas (Igor): HTML estático, não faz parte do app
    │   ├── telas.html           todas as telas do Figma (doador, hemocentro, quiz, perfil...)
    │   └── preview.js           carrega as fontes e os estilos no molde
    ├── public/
    │   └── favicon.svg          ícone da aba do navegador
    └── src/                     TODO o código da aplicação
        ├── main.jsx             ponto de entrada
        ├── App.jsx              as rotas da aplicação
        │
        ├── config/
        │   ├── env.js           lê as variáveis do .env (com valores padrão)
        │   └── recaptchaConfig.js   chave e idioma do reCAPTCHA
        │
        ├── constants/
        │   └── enums.js         enums da documentação + nomes das coleções e perfis
        │
        ├── styles/
        │   ├── tokens.css       variáveis de cor, fonte, espaço, sombra, movimento
        │   ├── base.css         estilo global: reset, fonte padrão, foco, seleção
        │   └── app.css, listas.css, fluxos.css, tokens-app.css
        │                        estilos do molde do Igor (usados só em preview/ por enquanto)
        │
        ├── components/          PEÇAS REUTILIZÁVEIS (todo mundo pode usar)
        │   ├── Campo.jsx        rótulo + input (ou textarea) + dica/erro
        │   ├── CampoSenha.jsx   campo de senha com o botão de olho
        │   ├── Botao.jsx        botão (principal, secundário, link, perigo) com "carregando"
        │   ├── Mensagem.jsx     caixa de erro / sucesso / aviso
        │   ├── Dialogo.jsx      janela por cima da tela (editar, confirmar exclusão...)
        │   ├── MenuNavegacao.jsx (+ .css)   barra de cima das telas logadas (Henrique)
        │   ├── Logo.jsx         marca VemDoar (e a gota)
        │   ├── Icone.jsx        ícones em SVG
        │   └── ui.css           estilos desses componentes
        │
        ├── utils/               FUNÇÕES DE APOIO (não desenham nada na tela), cada uma com .test.js
        │   ├── mascaras.js      formatarCpf, formatarCnpj, formatarData, datas do datetime-local
        │   ├── validacoes.js    regras do cadastro, do login e do formulário de campanha
        │   ├── campanhas.js     status, prioridade, prazo, ordem, filtro e quem vê o quê (Henrique)
        │   ├── distancia.js     distância em km entre dois pontos (Henrique)
        │   ├── inicio.js        campanha em destaque e ordenação de hemocentros (Sprint 3)
        │   ├── notificacoes.js  montagem, leitura e contador de notificações (Sprint 3)
        │   └── proximaDoacao.js intervalo e elegibilidade estimada para doar (Sprint 3)
        │
        ├── services/            CAMADA DE DADOS (regras de negócio + acesso ao banco), cada uma com .test.js
        │   ├── README.md        explicação da camada e modelo para criar a sua service
        │   ├── doadorService.js     cadastro e busca de doadores (Leonardo)
        │   ├── authService.js       login de doador e hemocentro (Leonardo, João Pedro)
        │   ├── hemocentroService.js cadastro, busca e listagem pública sanitizada (João Pedro, Sprint 3)
        │   ├── campanhaService.js   criar, listar, ver, editar e excluir campanhas
        │   ├── notificacaoService.js notificações atuais e leitura do doador (Sprint 3)
        │   ├── localizacaoService.js posição do doador e endereço → coordenadas (Henrique)
        │   └── db/
        │       ├── index.js         escolhe o banco pelo .env (memória ou RESTHeart)
        │       ├── memoriaDb.js     banco em memória (Sprint 1)
        │       ├── restheartDb.js   banco MongoDB pelo RESTHeart (ativado pela configuração)
        │       └── seed.js          dados que já existem quando a aplicação abre
        │
        ├── features/            UMA PASTA POR FUNCIONALIDADE (cada uma tem README)
        │   ├── auth/            Leonardo: login e sessão
        │   │   ├── AuthProvider.jsx     guarda quem está logado
        │   │   ├── authContext.js       hook useAuth()
        │   │   ├── RotaProtegida.jsx    bloqueia página para quem não está logado
        │   │   ├── components/LoginForm.jsx (+ .css)
        │   │   └── pages/AcessoPage.jsx (+ .css)   tela com abas Cadastro / Login
        │   ├── doadores/        Leonardo: cadastro · Igor: perfil e início (Sprint 3)
        │   │   ├── components/
        │   │   │   ├── CadastroDoadorForm.jsx (+ .css)
        │   │   │   ├── SeletorTipoSanguineo.jsx (+ .css)
        │   │   │   ├── CartaoDoador.jsx (+ .css)
        │   │   │   └── TermosDialog.jsx (+ .css)
        │   │   └── pages/       PerfilPage, InicioDoadorPage e HemocentrosPage
        │   ├── notificacoes/    notificações, sino e confirmação de presença (Sprint 3)
        │   ├── hemocentros/     João Pedro: cadastro e login · Gabriel Mota: horários (pages/HorariosPage)
        │   │   ├── components/CadastroHemocentroForm.jsx (+ .css)
        │   │   └── pages/AcessoHemocentroPage.jsx
        │   ├── campanhas/       Gabriel Mota, Henrique, Gabriel Aguiar (detalhes no README da pasta)
        │   │   ├── pages/       CampanhasPage (lista + filtro), DetalheCampanhaPage, CadastroCampanhaPage
        │   │   ├── components/  card, carimbo, selo, mapa, filtro, campos, diálogos de editar/excluir...
        │   │   ├── useFormularioCampanha.js
        │   │   └── useDistancias.js
        │   ├── agendamentos/    agendar (Leonardo), agendados do hemocentro (Gabriel Aguiar), meus agendamentos (Henrique)
        │   └── quiz/            pré-triagem (João Pedro)
        │
        └── pages/               PÁGINAS GERAIS (não pertencem a uma funcionalidade)
            ├── BoasVindas.jsx (+ .css)         tela inicial: doador ou hemocentro (João Pedro)
            └── NaoEncontrada.jsx               página de erro 404
```

Pastas que **não** aparecem no Git (são geradas): `node_modules/` (dependências, criada pelo
`npm install`) e `dist/` (criada pelo `npm run build`).

---

## 4. Cada parte em detalhe

### `main.jsx`: ponto de entrada

É o primeiro arquivo que roda. Carrega as fontes e os estilos globais e monta a aplicação dentro de:
`BrowserRouter` (para as rotas funcionarem) → `AuthProvider` (para todas as telas saberem quem está
logado) → `App`. Quase nunca precisa mexer aqui.

### `App.jsx`: rotas

Diz qual página aparece em cada endereço. **Cada membro adiciona aqui as rotas das suas telas**
(já tem um comentário marcando o lugar de cada um).

| Rota | Página | Precisa de login? |
|---|---|---|
| `/` | `BoasVindas` (doador ou hemocentro) | não |
| `/cadastro` | `AcessoPage` na aba Cadastro (doador) | não |
| `/login` | `AcessoPage` na aba Login (doador) | não |
| `/hemocentro/cadastro` | `AcessoHemocentroPage` na aba Cadastro | não |
| `/hemocentro/login` | `AcessoHemocentroPage` na aba Login | não |
| `/inicio` | `InicioProvisorio` | sim |
| `/campanhas` | `CampanhasPage`: lista + filtro | sim |
| `/campanhas/nova` | `CadastroCampanhaPage`: criar campanha | sim, **só hemocentro** |
| `/campanhas/:id` | `DetalheCampanhaPage`: detalhes; editar e excluir para o hemocentro dono | sim |
| `/campanhas/:id/agendar` | `AgendarDoacaoPage`: escolher dia e horário e confirmar (só doador) | sim, **só doador** |
| `/hemocentro/horarios` | `HorariosPage`: abrir e remover horários de atendimento | sim, **só hemocentro** |
| `/perfil` | `PerfilPage`: nome, telefone, peso e tipo sanguíneo do doador | sim, **só doador** |
| `/agendamentos` | `MeusAgendamentosPage`: próximo agendamento, cancelar, histórico, impacto e próxima doação (Henrique) | sim, **só doador** |
| `/conquistas` | `ConquistasPage`: nível e conquistas do doador (Henrique) | sim, **só doador** |
| `/pre-triagem` | `PreTriagemPage`: quiz de pré-triagem e resultado (João Pedro) | sim, **só doador** |
| `/campanhas/:id/agendados` | `AgendadosPage`: confirmar, cancelar e concluir os agendados da campanha (Gabriel Aguiar) | sim, **só o hemocentro dono** |
| qualquer outra | `NaoEncontrada` (404) | não |

```jsx
<Route path="/minha-tela" element={<MinhaPage />} />                          {/* pública */}
<Route path="/minha-tela" element={<RotaProtegida><MinhaPage /></RotaProtegida>} />  {/* só logado */}
```

### `features/`: as funcionalidades

Cada funcionalidade tem a mesma organização:

```
features/nome-da-funcionalidade/
├── README.md       responsável, o que entra, dados usados, o que reaproveitar
├── components/     pedaços de tela só desta funcionalidade (formulários, cards...)
└── pages/          as telas completas, que vão nas rotas do App.jsx
```

Um componente que só a sua funcionalidade usa fica em `features/<sua>/components/`. Se mais de uma
funcionalidade precisar dele, ele sobe para `src/components/`.

### `components/`: peças compartilhadas

Campo, botão, mensagem, logo e ícones, usados em todas as telas. Detalhes e exemplos na
[seção 9](#9-componentes-prontos-para-usar). Mudou um componente daqui? Ele muda em **todas** as telas:
avise o grupo.

### `services/`: regras de negócio e acesso ao banco

É a única camada que lê e grava dados. Uma service por coleção (ou por assunto):

| Service | Funções | Responsável |
|---|---|---|
| `doadorService.js` | `cadastrarDoador`, `emailJaCadastrado`, `cpfJaCadastrado`, `buscarDoadorPorId`, `buscarDoadorPorEmail` | Leonardo |
| `authService.js` | `autenticar` (doador e hemocentro, e o bloqueio por tentativas) | Leonardo, João Pedro |
| `hemocentroService.js` | `cadastrarHemocentro`, `buscarHemocentroPorId`, `buscarHemocentroPorEmail`, `emailJaCadastrado`, `cnpjJaCadastrado` | João Pedro |
| `campanhaService.js` | `cadastrarCampanha`, `listarCampanhas` (Gabriel Mota) · `listarCampanhasVisiveis`, `buscarCampanhaVisivel` (Henrique) · `buscarCampanha`, `atualizarCampanha`, `excluirCampanha`, `listarAgendamentosDaCampanha` (Gabriel Aguiar) | Gabriel Mota, Henrique, Gabriel Aguiar |
| `localizacaoService.js` | `obterPosicaoAtual`, `geocodificarEndereco` | Henrique |

Toda service:
- recebe os dados como vieram da tela;
- **valida de novo** (nunca confia só na tela, como um back-end faria);
- monta o documento **no formato da documentação**;
- chama o `db`;
- devolve para a tela só o que pode aparecer (nunca `senhaHash`).

Modelo pronto para copiar em [`frontend/src/services/README.md`](frontend/src/services/README.md).
Cada service tem no topo um comentário explicando o que faz e **o que muda quando o MongoDB for ligado**.

### `services/db/`: o "banco"

| Arquivo | O que é |
|---|---|
| `index.js` | Exporta o `db`. Lê `VITE_FONTE_DADOS` e escolhe `memoriaDb` ou `restheartDb` |
| `memoriaDb.js` | Banco em memória com `find`, `findOne`, `insertOne`, `updateOne`, `deleteOne` |
| `restheartDb.js` | As mesmas 5 funções pelo RESTHeart (MongoDB), com o token da sessão e o tratamento de 401, 403, 409 e 429 |
| `seed.js` | Dados de exemplo carregados ao abrir. **Cada um coloca aqui os exemplos da sua coleção** |

As 5 funções são iguais nos dois bancos e todas usam `await`:

```js
import db from "./db";
import { COLECAO } from "../constants/enums";

const lista  = await db.find(COLECAO.CAMPANHAS, { hemocentroId: "65f1..." }); // lista
const um     = await db.findOne(COLECAO.DOADORES, { email: "maria@email.com" }); // ou null
const salvo  = await db.insertOne(COLECAO.CAMPANHAS, { descricao: "..." });    // ganha _id
const editado = await db.updateOne(COLECAO.CAMPANHAS, salvo._id, { descricao: "nova" });
const apagou = await db.deleteOne(COLECAO.CAMPANHAS, salvo._id);              // true/false
```

Limitação do banco em memória: o filtro só compara igualdade (`{ campo: valor }`). Para filtros por
data, lista ou texto parcial, use `db.find(colecao)` e filtre a lista com `.filter()` na sua service.

### `utils/`: funções de apoio

Funções "puras": recebem um valor e devolvem outro, sem desenhar nada. São fáceis de testar.

- `mascaras.js`: `somenteDigitos`, `formatarCpf` (000.000.000-00), `formatarCnpj`, `formatarData`
  (DD/MM/AAAA), `isoParaDataHoraLocal` / `dataHoraLocalParaIso` (ida e volta do campo de data e hora).
- `validacoes.js`: `cpfValido`, `cnpjValido`, `emailValido`, `nomeCompletoValido`, `lerDataBR` (texto → Date),
  `calcularIdade`, `normalizarEmail`, `validarCadastroDoador`, `validarCadastroHemocentro`,
  `validarCampanha`, `validarLogin`...
- `campanhas.js`: tudo o que é calculado de uma campanha (status, prioridade, prazo, título), a ordem da
  lista, o filtro e as regras de quem vê, edita e exclui.
- `distancia.js`: distância em linha reta entre o doador e o hemocentro.
- `proximaDoacao.js`: `proximaDataElegivel` e `doacoesRestantesNoAno` (60 dias e 4 por ano para homens,
  90 dias e 3 por ano para mulheres e para quem não informou o sexo).
- `conquistas.js`: `calcularConquistas` e `progressoDoNivel` (nada é salvo, tudo vem das doações concluídas).
- `meusAgendamentos.js`: próximo agendamento × histórico, regra de cancelar e rótulos de data da tela
  Meus agendamentos.

Precisa de uma máscara de telefone ou de uma validação de CNPJ? Coloque aqui, seguindo o mesmo jeito.

### `constants/enums.js`: os enums da documentação

| Constante | Valores |
|---|---|
| `TIPO_SANGUINEO` | `A_POSITIVO` ... `O_NEGATIVO`, `DESCONHECIDO` |
| `TIPOS_SANGUINEOS` | a mesma lista com rótulo para a tela ("A+", "O−") |
| `RANK_DOADOR` / `ROTULO_RANK` | `INICIANTE`, `PRATA`, `OURO`, `PLATINA`, `DIAMANTE`, `VETERANO` |
| `STATUS_AGENDAMENTO` | `PENDENTE`, `CONFIRMADO`, `CANCELADO`, `CONCLUIDO` |
| `RESULTADO_PRE_TRIAGEM` | `POSSIVELMENTE_APTO`, `INAPTO` |
| `CARGO_FUNCIONARIO` | `ENFERMEIRO`, `FUNCIONARIO` |
| `PERFIL` | `doador`, `hemocentro` (quem está logado) |
| `COLECAO` | `doadores`, `hemocentros`, `campanhas`, `agendamentos` |

### `config/`

`env.js` lê o `.env` e entrega os valores com padrão (`CONFIG.FONTE_DADOS`, `CONFIG.RESTHEART_URL`...).
Precisa de uma configuração nova? Acrescente no `.env.example` **e** no `env.js`.

### `styles/`

- `tokens.css`: variáveis de cor (`--cor-sangue`, `--cor-tinta`...), fonte (`--fonte-display`,
  `--fonte-texto`), tamanhos, espaços (`--esp-4` = 16px), cantos, sombras e duração das animações.
- `base.css`: estilo global (reset, fonte do corpo, anel de foco, seleção de texto, classe `.sr-only`
  para texto só de leitor de tela, respeito a quem desliga animações).

- `app.css`, `listas.css`, `fluxos.css`, `tokens-app.css`: estilos do **molde de telas do Igor**
  (`frontend/preview/telas.html`). Hoje só o molde usa; servem de referência para as telas das próximas
  sprints (Início, Quiz, Perfil, Notificações).

Mudar algo aqui muda o projeto inteiro: combine com o grupo (Igor/design). Regras em
[`frontend/DESIGN.md`](frontend/DESIGN.md).

### `pages/`

Páginas que não pertencem a uma funcionalidade: o 404, as boas-vindas (`/`, do João Pedro) e a
`InicioProvisorio`, que mostra o cartão do doador e leva para as campanhas. Quando a tela de Início
existir, o login passa a levar para ela e esta página é apagada.

### `restheart/`

MongoDB e RESTHeart: `docker-compose.yml` (sobe os dois) e `acl.json` (permissões por perfil). As coleções,
os índices e os dados de exemplo são criados por `frontend/scripts/configurar-mongo.mjs`. Veja
[`restheart/README.md`](restheart/README.md).

---

## 5. Exemplo: o caminho de um cadastro

Seguir um clique do começo ao fim é o melhor jeito de entender como as camadas conversam:

1. A pessoa abre **`/cadastro`**. O `App.jsx` mostra `AcessoPage` com `aba="cadastro"`.
2. `AcessoPage` desenha o painel vermelho e o **`CadastroDoadorForm`**.
3. Enquanto a pessoa digita, o formulário aplica as **máscaras** (`utils/mascaras.js`) e, ao sair de
   cada campo, mostra o erro usando as **validações** (`utils/validacoes.js`).
4. Clique em **Concluir cadastro**: o formulário valida tudo e chama
   **`doadorService.cadastrarDoador(form)`**.
5. A **service** valida de novo, confere se e-mail e CPF já existem (`db.findOne`), gera o hash bcrypt
   da senha, monta o documento no formato da coleção `doadores` e chama **`db.insertOne`**.
6. O **`db`** (`db/index.js`) aponta para **`memoriaDb`**, que guarda o documento com um `_id` novo.
7. A service devolve `{ ok: true, doador }` (sem a senha). O formulário avisa a página, que leva a
   pessoa para **`/login`** com o e-mail já preenchido.
8. No login, o `LoginForm` chama `useAuth().entrar(...)` → **`authService.autenticar`** busca o doador
   pelo e-mail e compara a senha com o hash → o **`AuthProvider`** guarda o usuário → a pessoa vai para
   `/inicio`, que a **`RotaProtegida`** deixa abrir.

Com `VITE_FONTE_DADOS=restheart`, só o passo 6 muda: o `db` passa a ser o `restheartDb`, que manda um
`POST /doadores` para o RESTHeart.

---

## 6. Onde fazer cada coisa

| Quero... | Onde | Como |
|---|---|---|
| Criar uma tela nova | `features/<sua>/pages/NomePage.jsx` | e adicionar a rota no `App.jsx` |
| Adicionar ou mudar uma rota | `src/App.jsx` | `<Route path="..." element={...} />` |
| Exigir login numa página | `src/App.jsx` | envolver com `<RotaProtegida>` |
| Página só para hemocentro | `src/App.jsx` | `<RotaProtegida perfis={[PERFIL.HEMOCENTRO]}>` |
| Saber quem está logado | na sua página/componente | `const { usuario } = useAuth()` |
| Salvar ou buscar dados | `src/services/<assunto>Service.js` | a service chama o `db`; a tela chama a service |
| Usar um enum (tipo, status, rank) | `src/constants/enums.js` | `import { TIPO_SANGUINEO } from ...` |
| Criar um campo novo numa coleção | sua service | e **atualizar a [Documentação de Estrutura de Dados](../Documentacao/EstruturaDeDados.md)** |
| Colocar dados de exemplo | `src/services/db/seed.js` | na lista da sua coleção |
| Validar um campo | `src/utils/validacoes.js` | função que devolve a mensagem de erro ou `null` |
| Criar uma máscara (telefone...) | `src/utils/mascaras.js` | igual a `formatarCpf` |
| Usar campo, botão, mensagem | `src/components/` | ver [seção 9](#9-componentes-prontos-para-usar) |
| Componente só da minha funcionalidade | `features/<sua>/components/` | com o `.css` ao lado |
| Componente usado por várias telas | `src/components/` | avise o grupo |
| Mudar cor, fonte ou espaço do projeto | `src/styles/tokens.css` | combine com o grupo antes |
| Estilizar o meu componente | arquivo `.css` ao lado dele | usando `var(--...)` dos tokens |
| Adicionar um ícone | `src/components/Icone.jsx` | novo item em `CAMINHOS` (SVG 24×24) |
| Criar uma configuração nova | `.env.example` + `src/config/env.js` | nome começando com `VITE_` |
| Escrever um teste | ao lado do arquivo testado | `nome.test.js` (ver `doadorService.test.js`) |
| Mudar os textos dos Termos | `features/doadores/components/TermosDialog.jsx` | texto provisório |
| Ligar o MongoDB | `restheart/README.md` + `services/db/restheartDb.js` | passo a passo nos dois |

---

## 7. Sprint 1: quem faz o quê e onde

Tudo entregue e integrado na `main` em 25/10/2026. O relatório completo (o que cada um fez, como foi a
integração e o passo a passo para testar) está em [`Documentacao/Sprints/sprint1/Sprint1.md`](../Documentacao/Sprints/sprint1/Sprint1.md).

| # | Requisito / Artefato | Tipo | Membro | Onde fica | Status |
|---|---|---|---|---|---|
| 1 | Cadastrar Campanha | CI | Gabriel Mota Valério | `features/campanhas/pages/CadastroCampanhaPage.jsx` + `cadastrarCampanha` | ✅ feito |
| 2 | Cadastro de Usuários (Doador) | CI | Leonardo Martins | `features/doadores/` + `services/doadorService.js` | ✅ feito |
| 3 | Sistema de Login | CI | Leonardo Martins | `features/auth/` + `services/authService.js` | ✅ feito |
| 4 | Frontend Login | AI | Igor | `features/auth/` (tela) + `frontend/preview/telas.html` (molde de todas as telas) | ✅ feito |
| 5 | Ver Campanhas | AI | Henrique Ignacio Ferreira Souza | `features/campanhas/pages/CampanhasPage.jsx` e `DetalheCampanhaPage.jsx` | ✅ feito |
| 6 | Editar e Deletar Campanhas | CI | Gabriel Sousa Aguiar | `features/campanhas/components/EditarCampanhaDialog.jsx` e `ExcluirCampanhaDialog.jsx` | ✅ feito |
| 7 | Filtrar Campanhas | AI | Gabriel Sousa Aguiar | `features/campanhas/components/FiltroCampanhas.jsx` + `filtrarCampanhas` | ✅ feito |
| 8 | Registrar Hemocentro | CI | João Pedro Oliveira | `features/hemocentros/` + `services/hemocentroService.js` | ✅ feito |

CI = Cadastro de Informações · AI = Apresentação de Informação

Cada pasta tem um README com o formato dos dados e o que foi feito:
[campanhas](frontend/src/features/campanhas/README.md) ·
[hemocentros](frontend/src/features/hemocentros/README.md) ·
[auth (login)](frontend/src/features/auth/README.md) ·
[doadores](frontend/src/features/doadores/README.md).

Para as próximas telas, copie ideias das que já existem: o layout com painel vermelho e abas está em
`features/auth/pages/AcessoPage.jsx`, um formulário completo com validação em
`features/campanhas/pages/CadastroCampanhaPage.jsx`, e o visual de todas as telas planejadas no molde
`frontend/preview/telas.html`.

---

## 8. Passo a passo: criando a sua funcionalidade

O exemplo abaixo é **fictício** ("avisos"), só para mostrar o caminho; troque pelos nomes da sua parte.

**1. Crie a branch** (ver [seção 14](#14-git-trabalhando-em-grupo)): `git checkout -b feat/avisos`

**2. Service** em `src/services/avisoService.js`:

```js
import db from "./db";

const COLECAO_AVISOS = "avisos"; // no projeto real, use COLECAO de constants/enums.js

export async function listarAvisos() {
  return db.find(COLECAO_AVISOS);
}

export async function criarAviso({ titulo }) {
  if (!titulo?.trim()) {
    return { ok: false, erros: { titulo: "Informe o título." } };
  }
  const salvo = await db.insertOne(COLECAO_AVISOS, { titulo: titulo.trim() });
  return { ok: true, aviso: salvo };
}
```

O retorno `{ ok: true, ... }` / `{ ok: false, erros: { campo: "mensagem" } }` é o mesmo padrão do
`doadorService`: o formulário mostra cada erro embaixo do campo certo.

**3. Página** em `src/features/avisos/pages/AvisosPage.jsx`:

```jsx
import { useEffect, useState } from "react";
import { listarAvisos } from "../../../services/avisoService";

export default function AvisosPage() {
  const [avisos, setAvisos] = useState(null); // null = carregando

  useEffect(() => {
    listarAvisos().then(setAvisos);
  }, []);

  if (!avisos) return <p role="status">Carregando avisos…</p>;
  if (avisos.length === 0) return <p>Nenhum aviso por enquanto.</p>;

  return (
    <ul>
      {avisos.map((aviso) => (
        <li key={aviso._id}>{aviso.titulo}</li>
      ))}
    </ul>
  );
}
```

**4. Rota** em `src/App.jsx`:

```jsx
import AvisosPage from "./features/avisos/pages/AvisosPage";
// ...
<Route path="/avisos" element={<RotaProtegida><AvisosPage /></RotaProtegida>} />
```

**5. Visual:** use `Campo`, `Botao`, `Mensagem` (seção 9) e as variáveis de `tokens.css` no seu `.css`.

**6. Teste** em `src/services/avisoService.test.js` (veja a [seção 13](#13-testes-e-lint)).

**7. Antes de subir:** `npm run lint` e `npm test` sem erros, e confira a tela no navegador e no celular
(no navegador: F12 → ícone de celular).

---

## 9. Componentes prontos para usar

Todos ficam em `src/components/`. Qualquer outra prop que você passar vai direto para o elemento HTML
(`name`, `value`, `onChange`, `placeholder`, `autoComplete`...).

| Componente | Props principais | Para quê |
|---|---|---|
| `Campo` | `label`, `erro`, `dica`, `aviso`, `acessorio`, `multilinha`, `inputClassName` | Rótulo + input + mensagem embaixo. Com `erro`, fica vermelho e o leitor de tela lê o erro. Com `multilinha`, vira `<textarea>` |
| `CampoSenha` | as mesmas do `Campo` | Campo de senha com o botão de olho (mostrar/ocultar) |
| `Botao` | `variante` (`"primario"`, `"secundario"`, `"link"`, `"perigo"`), `carregando`, `larguraTotal`, `type` | Botão. `carregando` mostra o indicador e bloqueia cliques repetidos. `"perigo"` só para confirmar algo que apaga |
| `Mensagem` | `tipo` (`"erro"`, `"sucesso"`, `"info"`, `"espera"`), `titulo` | Caixa de aviso no topo do formulário |
| `Dialogo` | `aberto`, `titulo`, `onFechar`, `travado`, `tamanho` (`"md"`, `"sm"`) | Janela por cima da tela. Fecha com X, Esc ou clique fora; `travado` impede fechar enquanto salva. Exemplos: `EditarCampanhaDialog`, `ExcluirCampanhaDialog` |
| `MenuNavegacao` | (nenhuma) | Barra de cima das telas logadas: marca, Início, Campanhas, inicial do usuário e Sair |
| `Logo` | `variante` (`"padrao"` no fundo branco, `"clara"` no fundo vermelho) | Marca VemDoar |
| `Icone` | `nome`, `tamanho` | Ícones: `olho`, `olhoFechado`, `alerta`, `info`, `sucesso`, `check`, `ponto`, `relogio`, `fechar`, `sair`, `filtro`, `local`, `voltar`, `compartilhar`, `editar`, `lixeira`, `mais` |

Exemplo de formulário usando todos:

```jsx
import Botao from "../../../components/Botao";
import Campo from "../../../components/Campo";
import Mensagem from "../../../components/Mensagem";

<form onSubmit={handleSubmit} noValidate>
  {falhou && <Mensagem tipo="erro" titulo="Não foi possível salvar.">Tente de novo.</Mensagem>}

  <Campo
    label="Título da campanha"
    name="titulo"
    value={form.titulo}
    onChange={handleChange}
    erro={erros.titulo}
    dica="Aparece no card da campanha."
  />

  <Botao type="submit" larguraTotal carregando={salvando}>
    {salvando ? "Salvando…" : "Salvar campanha"}
  </Botao>
</form>
```

Também existem, dentro das funcionalidades:
- `CartaoDoador` (`features/doadores/components/`): nome, tipo sanguíneo, nível e doações. Serve para telas de perfil.
- `CartaoCampanha`, `CarimboTipo` e `SeloPrioridade` (`features/campanhas/components/`): o card de uma
  campanha. Servem para a tela de Início (campanhas perto de você) e para notificações.

---

## 10. Login e sessão nas suas telas

```jsx
import { useAuth } from "../../auth/authContext";

const { usuario, sair } = useAuth();
// usuario = null (ninguém logado)
//         ou { _id, nome, email, perfil: "doador" | "hemocentro" }
```

- **Página só para quem está logado:** `<RotaProtegida>` no `App.jsx`. Quem não estiver logado vai para
  `/login` e, depois de entrar, volta para a página que tentou abrir.
- **Página só para um perfil:** `<RotaProtegida perfis={[PERFIL.HEMOCENTRO]}>`. Sem login, vai para
  `/hemocentro/login`; logado como doador, volta para `/inicio`.
- **Mostrar algo diferente por perfil:** `usuario.perfil === PERFIL.DOADOR`.
- **Botão de sair:** já está no `MenuNavegacao`. Se fizer outro, chame `sair()` e `navigate(...)` dentro
  de `startTransition` (veja o comentário em `MenuNavegacao.jsx`): sem isso, o hemocentro cai no login do doador.
- **A sessão some ao recarregar a página** (igual ao banco em memória). Depois do F5 é preciso entrar de novo.
- **Login de hemocentro:** funcionando em `/hemocentro/login` (João Pedro).

---

## 11. Padrões que todo mundo segue

### Dados

1. **Nomes de campos** exatamente como na Documentação de Estrutura de Dados
   (`tipoSanguineo`, `qtdDoacoes`, `hemocentroId`...).
2. **Enums** sempre pelas constantes de `constants/enums.js`, nunca digitando o texto.
3. **`_id`** é gerado pelo banco. Para ligar coleções, guarde o `_id` da outra (`doadorId`, `campanhaId`).
4. **Datas** salvas em ISO (`"1998-03-21T00:00:00.000Z"`); a tela mostra `21/03/1998`.
5. **E-mail** salvo sem espaços e em minúsculas (`normalizarEmail`).
6. **Senha nunca em texto**: só o hash bcrypt, no campo `senhaHash`.
7. Criou um campo novo? **Atualize a documentação** e avise o grupo.

Campos acrescentados pelo grupo que ainda precisam entrar na documentação: `cpf` e `senhaHash`
(doadores); `cnpj`, `email` e `senhaHash` (hemocentros); `nomeCampanha` (campanhas).
`status` e `prioridade` da campanha **não** são salvos: são calculados pelas datas em `utils/campanhas.js`.

### Código

| Assunto | Padrão | Exemplo |
|---|---|---|
| Idioma | nomes e comentários em português | `cadastrarDoador`, `tipoSanguineo` |
| Componentes | um por arquivo, `PascalCase.jsx`, com o `.css` ao lado | `CadastroDoadorForm.jsx` + `.css` |
| Funções e variáveis | `camelCase` | `buscarDoadorPorEmail` |
| Constantes fixas | `MAIUSCULAS_COM_UNDERLINE` | `MAX_TENTATIVAS` |
| Classes CSS | começam pelo nome do componente: `bloco__parte--variante` | `.campo__rotulo`, `.botao--primario` |
| Cores e espaços | sempre as variáveis | `color: var(--cor-tinta)`, `gap: var(--esp-4)` |
| Acesso a dados | `async`/`await`, sempre pela service | `await cadastrarDoador(form)` |
| Comentários | explicam o **porquê**, não o óbvio | "o RESTHeart responde 409 quando o índice único barra" |

### Visual (resumo do [`DESIGN.md`](frontend/DESIGN.md))

- O vermelho-sangue (`--cor-sangue`) é para a **ação principal** e para regiões inteiras (painel).
  Não use como enfeite.
- Todo campo tem **rótulo visível** em cima, e todo erro tem **ícone + texto** (não só cor).
- Mensagem de erro diz **o problema e como resolver** ("O CPF tem 11 números.").
- Teste no celular: as telas devem funcionar a partir de 360px de largura.
- Nunca invente números ou parceiros ("mais de 50 hemocentros") sem fonte real.

---

## 12. Banco de dados: hoje e depois

### Banco em memória (padrão)

`VITE_FONTE_DADOS=memoria` mantém os testes automáticos e o desenvolvimento sem Docker.
`resetar()` restaura perfis e contas do seed; recarregar a aplicação reinicia os dados em memória.

### MongoDB pelo RESTHeart

Para executar localmente, instale Docker Desktop e Node.js 20.19+ ou 22.12+, depois:

```sh
cd Codigo/restheart
docker compose up -d
cd ../frontend
npm install
npm run mongo:configurar
```

Copie `.env.example` para `.env`, ajuste `VITE_FONTE_DADOS=restheart` e execute `npm run dev`.
O script cria coleções, índices, ACL e contas de teste. `npm run mongo:reiniciar` recria os dados.
O guia completo está em [`restheart/README.md`](restheart/README.md).
---

## 13. Testes e lint

```bash
npm test             # roda todos os testes uma vez
npm run test:watch   # fica repetindo a cada arquivo salvo
npm run lint         # procura erros comuns
```

- Os testes ficam **ao lado do arquivo testado**, com `.test.js` no nome.
- Hoje existem **112 testes** em 9 arquivos:

  | Arquivo | O que testa |
  |---|---|
  | `services/doadorService.test.js` | cadastro do doador, e-mail e CPF repetidos |
  | `services/authService.test.js` | login, mensagem genérica, bloqueio por tentativas |
  | `services/hemocentroService.test.js` | cadastro e login do hemocentro, CNPJ |
  | `services/campanhaService.test.js` | lista e detalhes por perfil, criar, editar, excluir, permissões |
  | `services/localizacaoService.test.js` | GPS e endereço → coordenadas (sem rede) |
  | `utils/validacoes.test.js` | regras do cadastro, do login e da campanha |
  | `utils/campanhas.test.js` | status, prioridade, prazo, ordem, filtro, quem vê e quem edita |
  | `utils/distancia.test.js` | distância em km |
  | `utils/proximaDoacao.test.js` | 60 e 90 dias, limite em 12 meses, quem nunca doou |
  | `utils/conquistas.test.js` | conquistas por quantidade, emergência, semestres seguidos, nível |
  | `services/impactoService.test.js` | última doação, impacto no mês, próxima doação, conquistas, permissão |
  | `utils/mascaras.test.js` | máscaras e datas do campo de data e hora |
- Teste principalmente as **services e as validações** (são funções, fáceis de testar).
- Nos testes o banco em memória responde na hora (sem o atraso de 300 ms) e pode ser zerado com `resetar()`.

Modelo de teste de service:

```js
import { beforeEach, describe, expect, it } from "vitest";
import { resetar } from "./db/memoriaDb";
import { criarAviso } from "./avisoService";

beforeEach(() => resetar()); // cada teste começa com o banco limpo (só o seed)

describe("criarAviso", () => {
  it("recusa título vazio", async () => {
    const resultado = await criarAviso({ titulo: "  " });
    expect(resultado.ok).toBe(false);
    expect(resultado.erros.titulo).toBeDefined();
  });
});
```

---

## 14. Git: trabalhando em grupo

```bash
git checkout main
git pull                              # pega o que os outros subiram
cd Codigo/frontend && npm install     # se alguém adicionou dependência

git checkout -b feat/criar-campanha   # uma branch por artefato
# ... programa, testa ...
git add .
git commit -m "Cria formulário de campanha"
git push -u origin feat/criar-campanha
```

Depois abra um **Pull Request** no GitHub para a `main` e peça para alguém revisar antes de juntar.

- Faça `git pull` na `main` com frequência e traga para a sua branch (`git merge main`).
- Arquivos que todo mundo mexe: `App.jsx`, `seed.js`, `enums.js`. Se der conflito neles, normalmente
  é para **manter as duas partes** (a sua rota e a do colega).
- Vão para o Git: código, `package.json`, `package-lock.json`, `.env.example`.
- **Não** vão para o Git (já estão no `.gitignore`): `node_modules/`, `dist/`, `.env`.

### O que aprendemos na Sprint 1 (evite repetir)

- **Suba também os arquivos que você ALTEROU, não só os novos.** No VS Code (Source Control), confira a
  lista "Changes" antes do commit: `App.jsx`, `seed.js` e `Icone.jsx` alterados ficaram de fora uma vez,
  e as telas subiram sem funcionar.
- **Nome de arquivo: maiúsculas e minúsculas importam.** No Mac e no Windows, `campanhaservice.js` e
  `campanhaService.js` são o mesmo arquivo; no Git e no Linux, são dois. Use sempre o nome do guia
  (`camelCase`). Para renomear só a caixa, use `git mv nome-antigo NomeNovo`, não o Finder/Explorer.
- **Antes de subir:** `npm run lint`, `npm test` e `npm run build` sem erro.
- **Nada de push direto na `main`:** abra Pull Request, para alguém ver antes de juntar.
- **Dependência nova se instala dentro de `Codigo/frontend`.** Rodar `npm install algo` em outra pasta
  cria um `package.json` solto, e no computador dos outros a biblioteca não existe.

---

## 15. Problemas comuns

| Problema | Causa | Solução |
|---|---|---|
| `npm: command not found` / `'npm' não é reconhecido` | Node.js não instalado | Instale o Node.js (https://nodejs.org) e abra um terminal novo |
| `Vite requires Node.js version 20.19+ or 22.12+` | Node antigo | Atualize o Node.js |
| `Failed to resolve import "..."` depois de um `git pull` | Dependência nova não instalada | `npm install` em `Codigo/frontend` |
| `Port 5173 is in use` / abriu na 5174 | Outro `npm run dev` aberto | Feche o outro terminal ou use o endereço que o terminal mostrar |
| Tela em branco | Erro no código | Abra o console do navegador (F12 → Console) e leia o erro em vermelho |
| Meus cadastros sumiram | Banco em memória | Normal: o F5 zera tudo. Use a conta de teste ou o `seed.js` |
| Recarreguei e voltei para o login | A sessão também fica em memória | Normal na Sprint 1: entre de novo. Navegue pelos links, sem F5 |
| A distância das campanhas aparece "—" | O navegador não deu a localização | Permita a localização (ícone ao lado do endereço) e recarregue |
| `/campanhas/nova` volta para o Início | Entrou como doador | Só hemocentro cria campanha: saia e entre em `/hemocentro/login` |
| Mudei o `.env` e nada mudou | O Vite só lê o `.env` ao iniciar | Pare (Ctrl + C) e rode `npm run dev` de novo |
| reCAPTCHA com aviso vermelho "for testing purposes only" | Chave de teste do Google | Normal em desenvolvimento. Para desligar: `VITE_RECAPTCHA_ATIVO=false` |
| Login mostra "Aguarde 30 s" | 5 senhas erradas seguidas | Espere a contagem ou recarregue a página |
| "Sem conexão com o servidor" ou "Tentar de novo" em todas as telas | `VITE_FONTE_DADOS=restheart` com o Docker desligado | Suba o banco (`docker compose up -d` em `Codigo/restheart`) ou volte para `VITE_FONTE_DADOS=memoria` no `.env` |
| `npm run dev` ou `npm test` dá erro de `package.json` / `Missing script` | Rodou fora da pasta do frontend | Entre em `Codigo/frontend` antes (`cd Codigo/frontend`) |

---

## 16. Delegação de funções e priorização

### Delegação de Funções

Igor Costa -> FrontEnd & Design
Gabriel Mota -> PO & Backend
Gabriel Sousa Aguiar -> Frontend
João Pedro Oliveira Monteiro Moura-> Integrações & UX
Leonardo Martins -> Backend + focado em banco de dados
Henrique -> Backend auxiliar

### Priorização das funcionalidades

- Sistema de Campanhas (criar / se cadastrar / analisar)
- Quizzes educativos
- Sistema de agendamentos para as campanhas funcionais

---

### Outros documentos

| Documento | Conteúdo |
|---|---|
| [`frontend/src/services/README.md`](frontend/src/services/README.md) | Camada de dados e modelo de service |
| [`frontend/DESIGN.md`](frontend/DESIGN.md) | Cores, fontes, componentes e regras visuais |
| [`restheart/README.md`](restheart/README.md) | Como ligar o MongoDB pelo RESTHeart |
| `frontend/src/features/*/README.md` | O que entra na pasta de cada funcionalidade |
| `Documentacao/` (raiz do repositório) | Documentação do projeto: introdução, personas e requisitos |
| [`../Documentacao/Sprints/sprint1/Sprint1.md`](../Documentacao/Sprints/sprint1/Sprint1.md) | O que foi entregue na Sprint 1, quem fez cada parte e como testar |
| `frontend/preview/telas.html` | Molde visual de todas as telas (abra com o `npm run dev` rodando) |
| [`../Documentacao/DiagramaDeClasses.png`](../Documentacao/DiagramaDeClasses.png) | Diagrama de classes UML |
