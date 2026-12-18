# 🩸 VemDoar

<sub>[⬅️ Trabalhos Interdisciplinares](../README.md) · TI 2 · 2º semestre de 2026</sub>

> [!NOTE]
> Plataforma web que conecta doadores de sangue e hemocentros pela **necessidade real de cada momento**:
> avisa quem pode ajudar, facilita o agendamento e dá motivos para o doador voltar.

<table>
  <tr>
    <td width="800px">
      <div align="justify">
        O <b>VemDoar</b> nasceu de um problema concreto: o sangue não se fabrica e dura pouco (as plaquetas, cerca de 5 dias), e só <b>40%</b> de quem doa pela primeira vez volta em até um ano. Para o <b>doador</b>, a plataforma mostra campanhas urgentes compatíveis com o seu tipo sanguíneo e perto dele, permite agendar em poucos toques, lembra o horário, tira dúvidas com quizzes e uma pré-triagem, e, depois da doação, mostra o impacto, a data da próxima doação e as conquistas. Para o <b>hemocentro</b>, oferece campanhas segmentadas por tipo sanguíneo, horários de atendimento em calendário, confirmação e conclusão das doações e um painel com o funil de mobilização de cada campanha. Projeto do <i>Trabalho Interdisciplinar 2</i> do curso de Engenharia de Software da PUC Minas, desenvolvido em três sprints pela equipe 6, "O.K".
      </div>
    </td>
    <td>
      <div align="center">
        <img src="Codigo/frontend/public/favicon.svg" alt="Logo do VemDoar: gota de sangue branca em um círculo vermelho" width="120px"/>
      </div>
    </td>
  </tr>
</table>

---

## 🚧 Status do Projeto

[![Versão](https://img.shields.io/badge/Versão-v1.0.0-c4302b)](CITATION.cff)
[![Sprint](https://img.shields.io/badge/Sprint-3_de_3_concluída-1d6b45)](Documentacao/Sprints/sprint3/Relatorio-Sprint3.md)
[![Testes](https://img.shields.io/badge/Testes-554_passando-1d6b45)](#-testes)
[![Licença](https://img.shields.io/badge/Licença-CC_BY_4.0-241918)](LICENSE)
[![Demo](https://img.shields.io/badge/Demo-vemdoar.vercel.app-c4302b)](https://vemdoar.vercel.app/)

![React](https://img.shields.io/badge/React-19.3-c4302b?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.3-c4302b?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7.18-c4302b?style=for-the-badge&logo=reactrouter&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-241918?style=for-the-badge&logo=mongodb&logoColor=white)
![RESTHeart](https://img.shields.io/badge/RESTHeart-9.13-241918?style=for-the-badge)
![Docker](https://img.shields.io/badge/Docker_Compose-241918?style=for-the-badge&logo=docker&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5.0-1d6b45?style=for-the-badge&logo=vitest&logoColor=white)

---

## 📚 Índice

- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Instalação e Execução](#-instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Variáveis de Ambiente](#-variáveis-de-ambiente)
  - [Instalação de Dependências](#-instalação-de-dependências)
  - [Como Executar a Aplicação](#-como-executar-a-aplicação)
  - [Execução com MongoDB (Docker Compose)](#-execução-com-mongodb-docker-compose)
  - [Contas de teste](#-contas-de-teste)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Testes](#-testes)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Contribuição](#-contribuição)
- [Agradecimentos](#-agradecimentos)
- [Licença](#-licença)

---

## 🔗 Links Úteis

* 🌐 **Demo online:** **[vemdoar.vercel.app](https://vemdoar.vercel.app/)** (use as [contas de teste](#-contas-de-teste); o primeiro acesso pode levar até 1 minuto, veja [Deploy](#-deploy)).
* 📖 **Documentação do projeto:** [`Documentacao/`](Documentacao/): problema, personas, requisitos e a [Estrutura de Dados do MongoDB](Documentacao/EstruturaDeDados.md).
* 🗂️ **Sprints:** [Sprint 1](Documentacao/Sprints/sprint1/Sprint1.md) · [Sprint 2](Documentacao/Sprints/sprint2/Sprint2.md) · [Sprint 3](Documentacao/Sprints/sprint3/Sprint3.md) · [Relatório da Sprint 3](Documentacao/Sprints/sprint3/Relatorio-Sprint3.md)
* 🎤 **Apresentação:** [pitch deck e roteiro](Divulgacao/Apresentacao/) · 🎬 **Vídeo:** [roteiro e vídeo](Divulgacao/Video/)
* 💻 **Guia do código:** [`Codigo/README.md`](Codigo/README.md) (arquitetura, mapa das pastas e padrões) · [MongoDB e RESTHeart](Codigo/restheart/README.md)

---

## 📝 Sobre o Projeto

**O problema.** A doação de sangue sustenta cirurgias, tratamentos oncológicos e atendimentos de
emergência, e o sangue não tem substituto artificial. Os hemocomponentes duram pouco (plaquetas, cerca de
5 dias; hemácias, de 35 a 42), o que impede grandes reservas: o abastecimento depende de um fluxo contínuo
de doadores. Em 2025, cerca de 1,5% da população brasileira doou sangue, dentro do parâmetro da OMS, e
mesmo assim os hemocentros vivem períodos recorrentes de estoque baixo. O problema não é só a quantidade
de doadores, mas a **regularidade** e a **disponibilidade no momento em que a demanda surge**: um estudo
em Ribeirão Preto mostrou que só 40% dos doadores de primeira vez retornam em até um ano. Medo do
procedimento e falta de informação sobre quem pode doar completam as barreiras.

**O objetivo.** Conectar hemocentros e doadores a partir da necessidade real, facilitando a mobilização e
favorecendo a regularidade das doações, em três frentes:

| Mobilizar rápido | Informar sem medo | Fazer voltar |
|---|---|---|
| Campanhas urgentes para o tipo sanguíneo certo, perto do doador, e agendamento em poucos toques | Quizzes educativos e pré-triagem, sem substituir a triagem oficial | Retorno depois da doação, data da próxima doação e conquistas |

**Para quem.** Doadores de 16 a 69 anos, em três perfis: quem se mobiliza na urgência mas tem pouco tempo,
quem nunca doou e tem dúvidas, e o doador recorrente. Do lado institucional, os hemocentros e seus
profissionais de captação. As personas e os requisitos estão na [documentação do projeto](Documentacao/README.md).

**Contexto.** Projeto acadêmico do Trabalho Interdisciplinar 2 (Engenharia de Software, ICEI, PUC Minas,
2º semestre de 2026), desenvolvido em três sprints com Scrum e Kanban, cada artefato com um responsável e
integração por Pull Request.

---

## ✨ Funcionalidades Principais

**Para o doador**

- 🏠 **Início personalizado:** a campanha ativa mais urgente para o seu tipo sanguíneo, com distância e prazo, a próxima doação possível, suas conquistas e o hemocentro mais próximo.
- 🩸 **Campanhas:** lista da mais urgente para a menos urgente, filtro por tipo sanguíneo e prioridade, mapa, "Como chegar" e compartilhamento.
- 📅 **Agendamento rápido:** dia e horário livres, abertos pelo hemocentro, com os dados confirmados antes de salvar.
- 🔔 **Notificações:** lembrete 24 horas antes com "Vou comparecer", campanha urgente compatível a até 20 km e aviso da próxima doação. O sino atualiza a cada 30 segundos.
- 🧠 **Quizzes e pré-triagem:** 4 quizzes com 33 perguntas (explicação e fonte em cada resposta) e uma pré-triagem de 12 perguntas.
- 💪 **Impacto e próxima doação:** quantas pessoas a doação pode ajudar e a data da próxima, pelos intervalos do Ministério da Saúde (60 dias para homens, 90 para mulheres, com limite anual).
- 🏅 **Conquistas:** níveis (Iniciante a Veterano) e seis selos, no menu e no Início.
- 📍 **Hemocentros perto de você:** do mais perto para o mais longe, com telefone e rota.
- 👤 **Perfil e histórico:** telefone, peso, sexo e tipo sanguíneo; histórico de agendamentos.

**Para o hemocentro**

- 📊 **Painel:** resumo do dia e funil de cada campanha (visualizações → interesses → agendamentos → doações), atualizado a cada 30 segundos.
- 📣 **Campanhas:** criar com prévia ao vivo, editar e excluir, segmentadas por tipo sanguíneo e prazo.
- 🗓️ **Horários em calendário:** abrir vários horários de uma vez e ver, dia a dia, os livres e os reservados.
- ✅ **Agendados:** confirmar, cancelar e concluir doações, vendo quem confirmou presença.
- 👥 **Dados e equipe:** telefone, endereço, local de coleta e os enfermeiros que atendem.

**Segurança**

- 🔐 Login com token (JWT) pelo servidor, senha com hash, permissões por perfil, bloqueio após tentativas erradas e reCAPTCHA no login.

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end

* **Biblioteca:** [React 19.3](https://react.dev)
* **Linguagem:** JavaScript (ES2023+, JSX)
* **Roteamento:** React Router 7.18
* **Estilização:** CSS puro com tokens de design (`src/styles/`), seguindo o [`DESIGN.md`](Codigo/frontend/DESIGN.md); fontes Schibsted Grotesk e Figtree
* **Estado:** Context API (`AuthProvider`) e hooks
* **Build Tool:** Vite 8.3
* **Outros:** `react-google-recaptcha` (login), Google Maps (mapa e rotas) e Nominatim/OpenStreetMap (endereço → coordenadas)

### 🖥️ Back-end e dados

* **Banco de dados:** MongoDB 7.0 (replica set)
* **API:** RESTHeart 9.13: API REST pronta sobre o MongoDB, sem back-end próprio
* **Autenticação:** JWT emitido pelo RESTHeart (`POST /token`), senhas com hash bcrypt no servidor
* **Autorização:** ACL do RESTHeart por perfil (`Codigo/restheart/acl.json`)
* **Regras de negócio:** nas services do front-end (`src/services/`), que só falam com o banco pela camada `db`

### ⚙️ Infraestrutura e qualidade

* **Containerização:** Docker Compose (MongoDB + RESTHeart)
* **Testes:** Vitest 5 (554 testes)
* **Lint:** Oxlint
* **Publicação:** Vercel (site, em [vemdoar.vercel.app](https://vemdoar.vercel.app/)), Render (RESTHeart) e MongoDB Atlas (banco)

---

## 🏗 Arquitetura

O VemDoar é uma **SPA em React** que conversa com o **MongoDB** pelo **RESTHeart**, uma API REST pronta. Não
há back-end próprio: as regras de negócio ficam nas **services** do front-end, e o RESTHeart garante o
login, as permissões e a integridade (índices únicos).

```mermaid
flowchart LR
    subgraph Navegador
        T["Telas<br/>(pages e features)"] --> S["Services<br/>regras de negócio"]
        S --> D{"db<br/>find · findOne · insertOne<br/>updateOne · deleteOne"}
        D -->|VITE_FONTE_DADOS=memoria| M["memoriaDb<br/>testes e uso sem Docker"]
    end
    D -->|VITE_FONTE_DADOS=restheart| R["RESTHeart<br/>token · ACL · 429"]
    R --> B[("MongoDB<br/>7 coleções")]
```

**Decisões principais**

- **Camada `db` com duas implementações.** As services nunca acessam o banco direto: chamam as mesmas cinco
  funções, que existem em memória (`memoriaDb.js`) e no RESTHeart (`restheartDb.js`). Assim os testes rodam
  sem banco e a troca para o MongoDB não mexeu em nenhuma tela.
- **Dados calculados, não salvos.** Status e prioridade da campanha, notificações, funil, conquistas,
  impacto e próxima doação são calculados a cada abertura a partir dos dados salvos, então nunca ficam
  desatualizados.
- **Funções puras em `utils/`.** As regras (próxima doação, prioridade, funil, conquistas) são funções sem
  efeito colateral, testadas nos limites.
- **Segurança em camadas.** O RESTHeart valida token e permissões; as services validam a regra (por
  exemplo, só o hemocentro dono edita a campanha); índices únicos impedem duplicidade de e-mail, CPF, CNPJ e
  de horário reservado.
- **Limitação conhecida:** sem servidor próprio, as notificações chegam com o app aberto (sem push ou e-mail).

| Diagrama de classes | Fluxo dos dados |
| :---: | :---: |
| [<img src="Documentacao/DiagramaDeClasses.png" alt="Diagrama de classes do VemDoar" width="480px">](Documentacao/DiagramaDeClasses.png) | [<img src="Documentacao/Sprints/sprint3/imagens/01-arquitetura.png" alt="Esquema de como os dados passam das telas ao MongoDB" width="380px">](Documentacao/Sprints/sprint3/imagens/01-arquitetura.png) |
| Classes, enums e relações; em vermelho, o que entrou na Sprint 3 | Telas → services → `db` → RESTHeart → MongoDB |

As coleções, os campos, as regras e os índices estão na [Documentação de Estrutura de Dados](Documentacao/EstruturaDeDados.md).

---

## 🔧 Instalação e Execução

### Pré-requisitos

* **Node.js** 20.19+ ou 22.12+ (com npm)
* **Docker Desktop** (opcional): só para rodar com o MongoDB
* **Git**

### 🔑 Variáveis de Ambiente

Todas são opcionais: sem `.env`, o projeto abre com os dados em memória. Para configurar, copie o exemplo
dentro de `Codigo/frontend`:

```bash
cp .env.example .env      # Windows (PowerShell): copy .env.example .env
```

| Variável | Padrão | Para que serve |
|---|---|---|
| `VITE_FONTE_DADOS` | `memoria` | De onde vêm os dados: `memoria` (testes e uso sem Docker) ou `restheart` (MongoDB) |
| `VITE_RESTHEART_URL` | `http://localhost:8080` | Endereço do RESTHeart (só com `restheart`) |
| `VITE_MEMORIA_LATENCIA_MS` | `300` | Atraso simulado do banco em memória, em milissegundos |
| `VITE_RECAPTCHA_ATIVO` | `true` | `false` desliga o "Não sou um robô" do login (útil para testar) |
| `VITE_RECAPTCHA_SITE_KEY` | (vazio) | Chave do Google reCAPTCHA; vazio usa a chave de teste |

> [!WARNING]
> Tudo que começa com `VITE_` vai para o navegador. **Nunca** coloque senhas ou chaves secretas no `.env`
> do frontend. A senha do administrador do RESTHeart só é usada pelo script de configuração
> (`RESTHEART_ADMIN`), fora do navegador.

### 📦 Instalação de Dependências

```bash
git clone https://github.com/leonardoMartins-Dev/trabalhos-interdisciplinares.git
cd trabalhos-interdisciplinares/TI2-VemDoar/Codigo/frontend
npm install
```

### ⚡ Como Executar a Aplicação

```bash
cd Codigo/frontend
npm run dev
```

Abra **http://localhost:5173**. Por padrão os dados ficam em memória: os dados de exemplo são recriados a
cada carregamento, com datas contadas a partir de hoje (sempre há uma campanha crítica, uma alta e uma
média).

### 🐳 Execução com MongoDB (Docker Compose)

```bash
# 1. Subir o MongoDB e o RESTHeart
cd Codigo/restheart
docker compose up -d

# 2. Criar coleções, índices, permissões, contas de teste e dados de exemplo
cd ../frontend
npm run seed:mongo

# 3. Usar o banco: no Codigo/frontend/.env, VITE_FONTE_DADOS=restheart
npm run dev
```

| Comando (em `Codigo/frontend`) | O que faz |
|---|---|
| `npm run mongo:configurar` | Cria ou atualiza coleções, índices e permissões, **sem apagar os dados** |
| `npm run seed:mongo` | O mesmo, e recria os dados de exemplo (apaga o que estiver no banco) |
| `docker compose down` (em `Codigo/restheart`) | Para os serviços; os dados ficam guardados |

O guia completo, com o roteiro de teste no banco, está em [`Codigo/restheart/README.md`](Codigo/restheart/README.md).

### 👤 Contas de teste

| Perfil | Onde entrar | E-mail | Senha |
|---|---|---|---|
| Doador (O+, 3 doações) | `/login` | `carlos.silva@email.com` | `doador123` |
| Doadora (O−, agendamento amanhã) | `/login` | `maria.souza@email.com` | `doadora123` |
| Hemocentro (Belo Horizonte) | `/hemocentro/login` | `contato@hemocentrobh.org` | `hemocentro123` |
| Hemocentro (Contagem) | `/hemocentro/login` | `contato@hemocentrocontagem.org` | `hemocentro123` |

---

## 🚀 Deploy

O VemDoar está publicado em **https://vemdoar.vercel.app/**.

A publicação usa três serviços com plano gratuito. Os arquivos de configuração estão no repositório:
[`Codigo/frontend/vercel.json`](Codigo/frontend/vercel.json) e [`render.yaml`](render.yaml).

| Parte | Serviço | Arquivo |
|---|---|---|
| Banco de dados | MongoDB Atlas (cluster M0) | — |
| RESTHeart | Render (Web Service com a imagem `softinstigate/restheart:9.13.1`) | `render.yaml` |
| Site | Vercel (Root Directory: `TI2-VemDoar/Codigo/frontend`) | `vercel.json` |

1. **MongoDB Atlas:** crie um cluster M0 (de preferência na região AWS N. Virginia), um usuário com senha e
   libere o acesso de rede `0.0.0.0/0`. Copie a *connection string* (`mongodb+srv://…`).
2. **Render:** *New › Blueprint*, escolha este repositório e, no campo *Blueprint Path*, informe
   `TI2-VemDoar/render.yaml`. Quando ele pedir a variável `RHO`, cole a
   configuração descrita no topo do `render.yaml`, com a connection string do Atlas e uma chave longa e
   aleatória para os tokens.
3. **Configurar o banco**, do seu computador, apontando para o endereço do Render:
   ```bash
   cd TI2-VemDoar/Codigo/frontend
   RESTHEART_URL=https://<seu-servico>.onrender.com RESTHEART_ADMIN=admin:secret npm run seed:mongo
   ```
4. **Trocar a senha do administrador** (obrigatório antes de divulgar o link):
   ```bash
   curl -u admin:secret -X PATCH https://<seu-servico>.onrender.com/users/admin \
     -H "Content-Type: application/json" -d '{"password":"<senha-forte>"}'
   ```
5. **Vercel:** importe o repositório, defina *Root Directory* = `TI2-VemDoar/Codigo/frontend` e as variáveis
   `VITE_FONTE_DADOS=restheart`, `VITE_RESTHEART_URL=https://<seu-servico>.onrender.com` e
   `VITE_RECAPTCHA_SITE_KEY` (crie a chave em google.com/recaptcha com o domínio do site).

> [!IMPORTANT]
> No plano gratuito, o Render desliga o serviço depois de 15 minutos sem uso, e o primeiro acesso leva
> cerca de 50 segundos. Antes de uma apresentação, abra o site um ou dois minutos antes.

Para conferir a versão final localmente: `npm run build` e `npm run preview`.

---

## 📂 Estrutura de Pastas

```
TI2-VemDoar/
├── README.md                     # 📘 Este arquivo
├── render.yaml                   # ☁️ Publicação do RESTHeart no Render
├── CITATION.cff                  # 📑 Como citar o projeto
├── LICENSE                       # ⚖️ Creative Commons Attribution 4.0
│
├── Codigo/
│   ├── README.md                 # 💻 Guia do código: arquitetura, mapa das pastas, padrões
│   ├── restheart/
│   │   ├── docker-compose.yml    # 🐳 MongoDB + RESTHeart
│   │   ├── acl.json              # 🛡️ Permissões por perfil
│   │   └── README.md             # 📖 Como ligar e testar o MongoDB
│   └── frontend/                 # ⚛️ Aplicação React (Vite)
│       ├── .env.example          # 🧩 Variáveis de ambiente
│       ├── vercel.json           # ☁️ Publicação do site na Vercel
│       ├── DESIGN.md             # 🎨 Cores, tipografia e componentes
│       ├── preview/telas.html    # 🖼️ Molde visual das telas
│       ├── scripts/
│       │   └── configurar-mongo.mjs  # 🔧 Coleções, índices, permissões e dados de exemplo
│       └── src/
│           ├── App.jsx           # 🧭 Rotas
│           ├── components/       # 🧱 Botão, campo, diálogo, ícones, menu
│           ├── constants/        # 📋 Enums, quizzes e perguntas da pré-triagem
│           ├── features/         # 📄 Telas por assunto: auth, campanhas, agendamentos,
│           │                     #    doadores, hemocentros, notificacoes, painel, quiz
│           ├── pages/            # 📄 Boas-vindas, Início por perfil, página não encontrada
│           ├── services/         # 🔌 Regras de negócio (uma service por coleção ou assunto)
│           │   └── db/           # 🗄️ memoriaDb, restheartDb e dados de exemplo (seed)
│           ├── utils/            # 🛠️ Funções puras: próxima doação, prioridade, funil, conquistas...
│           ├── styles/           # 🎨 Tokens e estilos globais
│           └── config/           # ⚙️ Leitura das variáveis de ambiente
│
├── Documentacao/
│   ├── README.md                 # 📚 Problema, objetivos, personas e requisitos
│   ├── EstruturaDeDados.md       # 🗄️ Coleções, campos, regras e índices (versão 3)
│   ├── DiagramaDeClasses.png     # 🧬 Diagrama de classes UML
│   ├── gerar-diagrama.py         # 🧬 Gera o diagrama (DiagramaDeClasses.dot e .png)
│   └── Sprints/                  # 🗂️ Planejamento, relatório e prints de cada sprint
│
└── Divulgacao/
    ├── Apresentacao/             # 🎤 Pitch deck (PDF e PPTX) e roteiro da apresentação
    └── Video/                    # 🎬 Roteiro e vídeo de divulgação
```

Os testes ficam ao lado de cada arquivo (`campanhaService.js` → `campanhaService.test.js`).

---

## 🎥 Demonstração

### 🌐 Aplicação Web

| Tela | Captura |
| :---: | :---: |
| **Boas-vindas** | **Início do doador** |
| <img src="Documentacao/Sprints/sprint3/imagens/entrega/01-boas-vindas.png" alt="Tela de boas-vindas" width="420px"> | <img src="Documentacao/Sprints/sprint3/imagens/entrega/02-inicio-doador.png" alt="Início do doador com a campanha em destaque" width="420px"> |
| **Notificações** | **Quiz com explicação** |
| <img src="Documentacao/Sprints/sprint3/imagens/entrega/03-notificacoes.png" alt="Lembrete do agendamento com Vou comparecer" width="420px"> | <img src="Documentacao/Sprints/sprint3/imagens/entrega/06-quiz-pergunta.png" alt="Pergunta respondida do quiz Verdade ou mito" width="420px"> |
| **Impacto e próxima doação** | **Conquistas** |
| <img src="Documentacao/Sprints/sprint3/imagens/entrega/08-impacto-proxima-doacao.png" alt="Caixa de impacto e próxima doação" width="420px"> | <img src="Documentacao/Sprints/sprint3/imagens/entrega/09-conquistas.png" alt="Tela de conquistas" width="420px"> |
| **Painel do hemocentro** | **Horários em calendário** |
| <img src="Documentacao/Sprints/sprint3/imagens/entrega/10-painel-hemocentro.png" alt="Painel do hemocentro com o funil" width="420px"> | <img src="Documentacao/Sprints/sprint3/imagens/entrega/12-horarios-calendario.png" alt="Calendário de horários de atendimento" width="420px"> |

### 📱 No celular

| Início | Conquistas |
| :---: | :---: |
| <img src="Documentacao/Sprints/sprint3/imagens/entrega/15-celular-inicio.png" alt="Início no celular" width="220px"> | <img src="Documentacao/Sprints/sprint3/imagens/entrega/16-celular-conquistas.png" alt="Conquistas no celular" width="220px"> |

Mais telas, com a explicação de cada uma: relatórios da [Sprint 1](Documentacao/Sprints/sprint1/Sprint1.md#telas)
e da [Sprint 3](Documentacao/Sprints/sprint3/Relatorio-Sprint3.md#telas).

### 💻 Exemplo de chamada à API (RESTHeart)

Com o MongoDB ligado, o login devolve um token, usado nas chamadas seguintes:

```bash
# Login: o token vem no cabeçalho Auth-Token
curl -i -u maria.souza@email.com:doadora123 -X POST http://localhost:8080/token

# Campanhas que aceitam O− (filtro do MongoDB na URL)
curl -H "Authorization: Bearer <token>" \
  'http://localhost:8080/campanhas?filter={"tiposSanguineosAceitos":"O_NEGATIVO"}&keys={"nomeCampanha":1}'
```

**Saída esperada:**

```json
[
  { "_id": { "$oid": "65f1a2b3c4e5f6a7b8c9d005" }, "nomeCampanha": "Mutirão de doação de fim de ano" },
  { "_id": { "$oid": "65f1a2b3c4e5f6a7b8c9d003" }, "nomeCampanha": "Estoque de O− em nível crítico" }
]
```

Um doador que tenta alterar o cadastro de outro recebe `404`: para ele, o documento não existe. E-mail
ou CPF repetidos respondem `409`, e muitas senhas erradas, `429`.

---

## 🧪 Testes

### Testes unitários e de integração

```bash
cd Codigo/frontend
npm test            # 554 testes (Vitest), com o banco em memória
npm run test:watch  # repete a cada arquivo salvo
npm run lint        # Oxlint
npm run build       # confere se a versão final compila
```

Os testes cobrem as services (permissões, validações e regras de cada coleção) e as funções puras de
`utils/` (próxima doação nos limites de 59/60 e 89/90 dias, prioridade das campanhas, funil, conquistas,
notificações e quiz).

### Testes manuais

Roteiros passo a passo, com as contas de teste: [Sprint 1](Documentacao/Sprints/sprint1/Sprint1.md#como-testar),
[Sprint 3](Documentacao/Sprints/sprint3/Relatorio-Sprint3.md#como-testar) e
[MongoDB](Codigo/restheart/README.md#roteiro-de-teste-com-o-mongodb-ligado).

---

## 🔗 Documentações utilizadas

* 📖 **Front-end:** [React](https://react.dev/reference/react) · [React Router](https://reactrouter.com) · [Vite](https://vite.dev/config/)
* 📖 **Testes:** [Vitest](https://vitest.dev) · [Oxlint](https://oxc.rs/docs/guide/usage/linter)
* 📖 **Banco de dados:** [MongoDB](https://www.mongodb.com/docs/manual/) · [RESTHeart](https://restheart.org/docs/)
* 📖 **Containerização:** [Docker Compose](https://docs.docker.com/compose/)
* 📖 **Publicação:** [Vercel](https://vercel.com/docs) · [Render Blueprints](https://render.com/docs/blueprint-spec) · [MongoDB Atlas](https://www.mongodb.com/docs/atlas/)
* 📖 **Regras de doação:** [Ministério da Saúde](https://www.gov.br/saude/pt-br) · [Fundação Hemominas](https://www.hemominas.mg.gov.br)
* 📖 **Interno:** [Guia do código](Codigo/README.md) · [Design](Codigo/frontend/DESIGN.md) · [Estrutura de Dados](Documentacao/EstruturaDeDados.md)

---

## 👥 Autores

| 👤 Nome | 🖼️ Foto | :octocat: GitHub | Papel |
|---|---|---|---|
| Gabriel Mota Valério | <div align="center"><img src="https://github.com/gabrielmotavr.png" width="70px" height="70px"></div> | [@gabrielmotavr](https://github.com/gabrielmotavr) | PO e back-end · campanhas, horários e notificações |
| Gabriel Sousa Aguiar | <div align="center"><img src="https://github.com/gabrielaguiar329.png" width="70px" height="70px"></div> | [@gabrielaguiar329](https://github.com/gabrielaguiar329) | Front-end · filtro, edição, agendados e painel do hemocentro |
| Henrique Ignacio Ferreira Souza | <div align="center"><img src="https://github.com/Henrique-Ignacio.png" width="70px" height="70px"></div> | [@Henrique-Ignacio](https://github.com/Henrique-Ignacio) | Back-end · campanhas, meus agendamentos, impacto e conquistas |
| Igor Rodrigo Costa | <div align="center"><img src="https://github.com/igrcosta.png" width="70px" height="70px"></div> | [@igrcosta](https://github.com/igrcosta) | Front-end e design · molde das telas, perfil e Início do doador |
| João Pedro Oliveira Monteiro Moura | <div align="center"><img src="https://github.com/jpommoura.png" width="70px" height="70px"></div> | [@jpommoura](https://github.com/jpommoura) | Integrações e UX · hemocentro, pré-triagem, quizzes e equipe |
| Leonardo Martins Macedo | <div align="center"><img src="https://github.com/leonardoMartins-Dev.png" width="70px" height="70px"></div> | [@leonardoMartins-Dev](https://github.com/leonardoMartins-Dev) | Back-end e banco de dados · cadastro, login, agendamento, MongoDB, integração das sprints e deploy |

**Professores responsáveis:** Danilo de Quadros Maia Filho, Diego Augusto de Faria Barros e Laís Soares Caldeira.

---

## 🤝 Contribuição

O projeto foi desenvolvido com uma branch por artefato e Pull Request revisado por outro membro.

1. Crie uma branch a partir da `main` (`git checkout -b minha-funcionalidade`).
2. Siga os padrões do [guia do código](Codigo/README.md): telas pelo `DESIGN.md`, services só pelo `db`,
   enums de `constants/enums.js` e testes ao lado de cada arquivo.
3. Antes do Pull Request, rode `npm test`, `npm run lint` e `npm run build` sem erros, e abra as telas no
   navegador.
4. Faça commit com mensagens claras e abra um **Pull Request** para a `main`.

---

## 🙏 Agradecimentos

* **Professores Danilo de Quadros Maia Filho, Diego Augusto de Faria Barros e Laís Soares Caldeira**, pela orientação ao longo das três sprints.
* **[Engenharia de Software PUC Minas](https://www.instagram.com/engsoftwarepucminas/)**, pelo apoio institucional.
* **Ministério da Saúde e Fundação Hemominas**, pelas informações públicas sobre doação de sangue usadas nas regras e nos quizzes.
* **[Prof. Dr. João Paulo Aramuni](https://github.com/joaopauloaramuni)**, pelo [modelo de README](https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/blob/main/TEMPLATES/template_README.md) usado como base para este documento.

---

## 📄 Licença

Este projeto é distribuído sob a **[Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE)**.
