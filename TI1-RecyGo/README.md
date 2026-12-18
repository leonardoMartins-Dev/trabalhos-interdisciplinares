# ♻️ RecyGo

<sub>[⬅️ Trabalhos Interdisciplinares](../README.md) · TI 1 · 1º semestre de 2026</sub>

> [!NOTE]
> Plataforma web que transforma a reciclagem em condomínios em um jogo: o morador registra o que reciclou,
> ganha pontos, sobe no ranking do prédio e vê o impacto ambiental; o síndico acompanha quem participa.

<table>
  <tr>
    <td width="800px">
      <div align="justify">
        O <b>RecyGo</b> nasceu de uma pergunta simples: por que tanta gente não separa o lixo, mesmo quando o
        condomínio tem coleta seletiva? Separar dá trabalho, o resultado não aparece e ninguém percebe quem
        participa. A plataforma ataca esses três pontos com <b>gamificação</b> (pontos por quilo, ranking do
        condomínio e conquistas), <b>registro</b> rápido de cada reciclagem e <b>visibilidade do impacto</b>,
        individual e coletivo. Do lado da gestão, o <b>síndico</b> cadastra o condomínio, define os materiais
        aceitos e acompanha um painel com a participação de cada morador. Projeto do <i>Trabalho
        Interdisciplinar 1: Aplicações Web</i> do curso de Engenharia de Software da PUC Minas
        (1º semestre de 2026), desenvolvido em duas sprints por uma equipe de seis alunos.
      </div>
    </td>
    <td>
      <div align="center">
        <img src="docs/images/10-login-celular.png" alt="Tela de login do RecyGo no celular" width="190px"/>
      </div>
    </td>
  </tr>
</table>

---

## 🚧 Status do Projeto

![Status](https://img.shields.io/badge/Status-Concluído-2e7d32)
![Semestre](https://img.shields.io/badge/Semestre-2026%2F1-1b5e20)
![Versão](https://img.shields.io/badge/Versão-v1.0.0-2e7d32)
[![Licença](https://img.shields.io/badge/Licença-CC_BY_4.0-1a1f17)](LICENSE)

![HTML5](https://img.shields.io/badge/HTML5-1b5e20?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1b5e20?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-1b5e20?style=for-the-badge&logo=javascript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-1b5e20?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-1a1f17?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JSON Server](https://img.shields.io/badge/JSON_Server-0.17-1a1f17?style=for-the-badge)

---

## 📚 Índice

- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Instalação e Execução](#-instalação-e-execução)
- [Contas de Teste](#-contas-de-teste)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Como Testar](#-como-testar)
- [Limitações Conhecidas](#-limitações-conhecidas)
- [Documentação](#-documentação)
- [Autores](#-autores)
- [Licença](#-licença)

---

## 📝 Sobre o Projeto

**O problema.** Em muitos condomínios a coleta seletiva existe, mas a adesão é baixa. O morador não vê o
resultado do que separa, não há incentivo para continuar e o síndico não tem como saber quem participa e
quem nunca reciclou.

**O objetivo.** Desenvolver um software que incentive e facilite a reciclagem em condomínios residenciais
por meio de **gamificação**, **registro de materiais** e **visibilidade do impacto ambiental** individual e
coletivo.

| Incentivar | Facilitar | Mostrar o impacto |
|---|---|---|
| Pontos por quilo reciclado, ranking do condomínio e conquistas | Registro em poucos cliques: material, peso e ponto de coleta | Quilos reciclados, CO₂ evitado e sequência de dias, para o morador e para o síndico |

**Para quem.** Moradores de condomínios residenciais e os síndicos ou gestores que organizam a coleta
seletiva.

---

## ✨ Funcionalidades Principais

**Para o morador**

- 📝 **Cadastro pelo código do condomínio:** o morador informa o código (ex.: `C1-2026`), o sistema encontra o condomínio e vincula a conta ao apartamento.
- 🔐 **Login com redirecionamento por perfil:** morador vai para o próprio painel, síndico vai para o painel de gestão; contas desativadas são bloqueadas.
- 📊 **Meu Painel:** pontos acumulados, quilos reciclados no mês, posição no ranking, CO₂ evitado, sequência de dias ativos, reciclagem por tipo de material e atividade recente.
- ♻️ **Registrar reciclagem:** seis materiais com pontuação própria (de 35 a 120 pontos por kg), prévia de pontos e de CO₂ antes de salvar e escolha do ponto de coleta.
- 🏆 **Ranking do condomínio:** pódio com os três primeiros, classificação completa com destaque para "Você" e as conquistas do usuário (Iniciante Verde, Reciclador Fiel, sequência de dias, Top 1 e 100 kg).

**Para o síndico**

- 🏢 **Cadastro do condomínio em 4 etapas:** dados do condomínio, endereço, coleta e materiais aceitos (com pontos por kg) e responsável. Ao final, o sistema gera o **código único** que os moradores usam no cadastro e cria a conta do síndico.
- 📈 **Painel do Síndico:** moradores cadastrados, quilos reciclados no mês, material mais reciclado e moradores ativos.
- ⚠️ **Alerta de engajamento:** lista os moradores que não reciclam há mais de 7 dias.
- 👥 **Gestão de moradores:** tabela com total reciclado, materiais, último registro e status; adicionar morador e desativar ou reativar contas.

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end

* **Linguagens:** HTML5, CSS3 e JavaScript (ES6+, sem framework)
* **Requisições:** Fetch API (`async/await`)
* **Estilização:** CSS próprio por módulo e [Tailwind CSS](https://tailwindcss.com/) via CDN no hub de cadastros, no cadastro de condomínio e no ranking
* **Sessão:** `sessionStorage` (chave `usuarioCorrente`)
* **Fontes:** Google Fonts (DM Sans, Syne, Inter, Outfit e DM Mono)

### 🖥️ Back-end e dados

* **Ambiente:** [Node.js](https://nodejs.org/)
* **API REST:** [JSON Server 0.17](https://www.npmjs.com/package/json-server/v/0.17.4), que gera a API a partir de `db/db.json`
* **Rotas extras:** `GET` e `POST /condominios` em `index.js`, gravando em `db/condominios.json`

### ⚙️ Ferramentas

* **Versionamento:** Git e GitHub, com uma branch por membro e integração por Pull Request
* **Editor:** VS Code com Live Server

---

## 🏗 Arquitetura

O RecyGo é um site estático (HTML, CSS e JS) servido pelo próprio JSON Server, que também expõe a API REST.
Cada funcionalidade é um **módulo** em `codigo/public/modulos/`, e as estatísticas (pontos, ranking, CO₂,
sequência) são calculadas no navegador a partir das coletas salvas.

```mermaid
flowchart LR
    subgraph Navegador
        L["Login e cadastros"] --> S[("sessionStorage<br/>usuarioCorrente")]
        S --> M["Painel · Registrar · Ranking<br/>Painel do Síndico"]
    end
    L -->|fetch| API["index.js<br/>JSON Server + rotas extras"]
    M -->|fetch| API
    API --> DB[("db/db.json<br/>usuarios · coletas")]
    API --> CJ[("db/condominios.json<br/>condominios")]
```

| Recurso | Endpoint | Usado por |
|---|---|---|
| Usuários | `GET/POST/PATCH /usuarios` | Login, cadastro, painel do síndico, ranking |
| Coletas | `GET/POST /coletas` | Registrar reciclagem, painéis, ranking |
| Condomínios | `GET/POST /condominios` | Cadastro de condomínio e cadastro de morador |

As estruturas de dados completas estão na [documentação](docs/README.md#estruturas-de-dados).

---

## 🔧 Instalação e Execução

### Pré-requisitos

* **Node.js** (versão LTS) com npm
* **Git**

### Passo a passo

```bash
git clone https://github.com/leonardoMartins-Dev/trabalhos-interdisciplinares.git
cd trabalhos-interdisciplinares/TI1-RecyGo/codigo
npm install
npm start
```

Abra **http://localhost:3000**: a página inicial leva direto para o login.

> [!IMPORTANT]
> Use `npm start`, que roda o `index.js`. É ele que serve as rotas de `/condominios`, usadas no cadastro de
> condomínio e no cadastro de morador. As páginas chamam a API em `http://localhost:3000`, então mantenha a
> porta 3000.

> [!TIP]
> O cadastro de contas e de reciclagens grava direto nos arquivos de `codigo/db/`. Para voltar aos dados de
> exemplo, desfaça as mudanças com `git checkout -- db/`.

---

## 👤 Contas de Teste

| Perfil | E-mail | Senha | Observação |
|---|---|---|---|
| Morador | `ana@recygo.com` | `123456` | Apto 304, 1ª colocada no ranking |
| Morador | `carlos@recygo.com` | `123456` | Apto 102 |
| Síndico | `jose@gmail.com` | `12345678` | Gestor do "Condominio Teste" |
| Morador desativado | `henrique@gmail.com` | `123456` | Mostra o bloqueio de conta desativada |

Para criar uma conta nova de morador, use o código de condomínio **`C1-2026`** ("Condominio Teste").

> [!NOTE]
> As coletas de exemplo são de maio e junho de 2026. Em outros meses, os cartões "Este mês" aparecem
> zerados até que você registre uma reciclagem nova.

---

## 📂 Estrutura de Pastas

```
TI1-RecyGo/
├── README.md                     # 📘 Este arquivo
├── CITATION.cff                  # 📑 Como citar o projeto
├── LICENSE                       # ⚖️ Creative Commons Attribution 4.0
│
├── docs/
│   ├── README.md                 # 📚 Documentação: contexto, requisitos, fluxos e dados
│   ├── images/                   # 🖼️ Capturas de tela
│   └── entregas/                 # 📎 Orientações de avaliação entregues em cada sprint
│
└── codigo/
    ├── README.md                 # 💻 Guia do código e da API
    ├── index.js                  # 🖥️ Servidor: JSON Server + rotas de /condominios
    ├── package.json              # 📦 Dependências e scripts (npm start)
    ├── db/
    │   ├── db.json               # 🗄️ usuarios e coletas
    │   └── condominios.json      # 🏢 condomínios cadastrados
    └── public/                   # 🌐 Front-end
        ├── index.html            # ↪️ Redireciona para o login
        └── modulos/
            ├── Login/            # 🔐 Autenticação
            ├── Cadastro-Usuarios/ # 📝 Cadastro de morador pelo código do condomínio
            ├── Cadastros/        # 🏢 Hub de cadastros, condomínio (4 etapas) e morador
            ├── Dashboard/        # 📊 Painel do morador
            ├── Materiais/        # ♻️ Registrar reciclagem
            ├── Ranking/          # 🏆 Ranking e conquistas
            └── Dashboard-Sindico/ # 📈 Painel do síndico
```

---

## 🎥 Demonstração

| Tela | Captura |
| :---: | :---: |
| **Login** | **Cadastro de morador** |
| <img src="docs/images/01-login.png" alt="Tela de login" width="420px"> | <img src="docs/images/02-cadastro-usuario.png" alt="Cadastro de morador com código do condomínio" width="420px"> |
| **Hub de cadastros** | **Cadastro de condomínio (etapa 1 de 4)** |
| <img src="docs/images/03-hub-cadastros.png" alt="Hub para escolher entre cadastrar condomínio ou morador" width="420px"> | <img src="docs/images/04-cadastro-condominio.png" alt="Primeira etapa do cadastro de condomínio" width="420px"> |
| **Painel do morador** | **Registrar reciclagem** |
| <img src="docs/images/05-painel-morador.png" alt="Painel do morador com pontos, ranking e CO2 evitado" width="420px"> | <img src="docs/images/06-registrar-reciclagem.png" alt="Registro de reciclagem com prévia de pontos" width="420px"> |
| **Ranking do condomínio** | **Painel do síndico** |
| <img src="docs/images/07-ranking.png" alt="Ranking com pódio e conquistas" width="420px"> | <img src="docs/images/08-painel-sindico.png" alt="Painel do síndico com lista de moradores" width="420px"> |

A descrição de cada tela, com o caminho de acesso, está na [documentação](docs/README.md#funcionalidades).

---

## 🧪 Como Testar

Com o servidor rodando (`npm start`):

1. **Login por perfil:** entre com `ana@recygo.com` e confira que abre o *Meu Painel*; saia e entre com `jose@gmail.com` para abrir o *Painel do Síndico*.
2. **Conta desativada:** entre com `henrique@gmail.com` e confira a mensagem de conta desativada.
3. **Registrar reciclagem:** como morador, abra o ícone de reciclagem no menu lateral, escolha um material, informe o peso e registre. Os pontos aparecem no painel e no ranking.
4. **Ranking:** abra o ícone de gráfico no menu lateral e confira o pódio, a sua posição e as conquistas.
5. **Gestão do síndico:** como síndico, adicione um morador pelo botão *+ Adicionar morador* e desative ou reative uma conta na tabela.
6. **Novo condomínio:** acesse `/modulos/Cadastros/index.html`, escolha *Condomínio*, preencha as 4 etapas e anote o código gerado. Depois crie um morador com esse código em *Criar conta*, na tela de login.

Os cenários de teste originais de cada entrega estão nos documentos de [`docs/entregas/`](docs/entregas/).

---

## 🔍 Limitações Conhecidas

Projeto acadêmico do primeiro período, feito com o ambiente proposto pela disciplina (JSON Server). Pontos
que ficaram como próximos passos:

- **Segurança:** a autenticação é feita no navegador e as senhas ficam em texto puro no `db.json`. Não use
  com dados reais. (No [TI 2 · VemDoar](../TI2-VemDoar/) o login passou a usar token JWT e senha com hash.)
- **Ambiente:** as páginas apontam para `http://localhost:3000` e o projeto não tem deploy público.
- **Cadastro pelo hub:** o card *Morador* do hub de cadastros abre uma versão anterior do formulário, que não
  vincula o morador a um condomínio. O cadastro completo é o de *Criar conta*, na tela de login.
- **Ranking:** a pontuação soma todas as coletas do condomínio, embora a tela se chame "Ranking do Mês".

---

## 📖 Documentação

* 📚 [Documentação do projeto](docs/README.md): problema, objetivos, requisitos, fluxo de telas, funcionalidades e estruturas de dados
* 💻 [Guia do código](codigo/README.md): como rodar, módulos, endpoints da API e dados de teste
* 📎 [Entregas das sprints](docs/entregas/): orientações de avaliação de cada membro, com telas e cenários de teste

---

## 👥 Autores

| 👤 Nome | Principais entregas |
|---|---|
| Ana Ayla Pires Reis | Tela de login e autenticação com os dados do `db.json` |
| Henrique Ignacio Ferreira Souza ([@Henrique-Ignacio](https://github.com/Henrique-Ignacio)) | Cadastro de condomínios em etapas e hub de cadastros |
| José Venâncio de Carvalho Freitas | Painel do morador, painel do síndico e integração das branches |
| Leonardo Avila | Registro de reciclagens |
| Leonardo Martins Macedo ([@leonardoMartins-Dev](https://github.com/leonardoMartins-Dev)) | Ranking do condomínio, conquistas e integração do ranking com a API |
| Patrick da Lomba Fernandes de Souza | Cadastro de usuários e gravação no `db.json` |

**Professores responsáveis:** Isabela Borlido, Ricardo Bruno e Luiz Carlos.

---

## 📄 Licença

Este projeto é distribuído sob a **[Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE)**.
