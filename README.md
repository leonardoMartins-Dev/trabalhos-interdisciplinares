# 🎓 Trabalhos Interdisciplinares · Engenharia de Software PUC Minas

> [!NOTE]
> Portfólio dos softwares que desenvolvi em equipe na disciplina de **Trabalho Interdisciplinar (TI)** do
> curso de Engenharia de Software da PUC Minas. Um projeto por semestre, cada um resolvendo um problema
> real, com código, documentação, sprints e apresentação final.

<table>
  <tr>
    <td width="800px">
      <div align="justify">
        Todo semestre, o <b>Trabalho Interdisciplinar</b> junta uma equipe de alunos para escolher um problema
        do mundo real e entregar um software funcionando, aplicando o que foi visto nas outras disciplinas do
        período. O trabalho segue um ciclo completo de produto: entendimento do problema, personas e
        requisitos, protótipos, desenvolvimento em <b>sprints</b> com Scrum e Kanban, integração por
        <b>Pull Request</b>, testes, documentação e apresentação para a banca. Este repositório reúne os meus
        TIs, um por pasta, já organizados para quem quiser ler, rodar ou avaliar cada projeto.
      </div>
    </td>
    <td>
      <div align="center">
        <img src="https://github.com/leonardoMartins-Dev.png" alt="Foto de perfil de Leonardo Martins Macedo no GitHub" width="120px"/>
        <br/><sub><b>Leonardo Martins Macedo</b></sub>
      </div>
    </td>
  </tr>
</table>

![Projetos](https://img.shields.io/badge/Projetos-2-1d6b45)
![Curso](https://img.shields.io/badge/Curso-Engenharia_de_Software-241918)
![Instituição](https://img.shields.io/badge/PUC_Minas-ICEI-1f4e8c)
![Licença](https://img.shields.io/badge/Licença-CC_BY_4.0-555555)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

---

## 📚 Índice

- [Projetos](#-projetos)
- [TI 1 · RecyGo](#ti1-recygo)
- [TI 2 · VemDoar](#ti2-vemdoar)
- [Evolução entre os projetos](#-evolução-entre-os-projetos)
- [Estrutura do repositório](#-estrutura-do-repositório)
- [Como rodar](#-como-rodar)
- [O que aprendi](#-o-que-aprendi)
- [Autor e créditos](#-autor-e-créditos)
- [Licença](#-licença)

---

## 📌 Projetos

| | Projeto | Semestre | Problema que resolve | Stack | Links |
|:---:|---|:---:|---|---|---|
| ♻️ | **[RecyGo](TI1-RecyGo/)**<br/><sub>TI 1 · Aplicações Web</sub> | 2026/1 | Baixa adesão à reciclagem em condomínios: o morador não vê resultado e o síndico não sabe quem participa | HTML, CSS, JavaScript, Node.js, JSON Server | [README](TI1-RecyGo/README.md) · [Documentação](TI1-RecyGo/docs/README.md) |
| 🩸 | **[VemDoar](TI2-VemDoar/)**<br/><sub>TI 2</sub> | 2026/2 | Estoques de sangue instáveis: falta mobilizar o doador certo na hora certa e fazê-lo voltar | React, Vite, MongoDB, RESTHeart, Docker, Vitest | [README](TI2-VemDoar/README.md) · [Documentação](TI2-VemDoar/Documentacao/README.md) · [**Demo**](https://vemdoar.vercel.app/) |

> Um TI por semestre: os próximos entram aqui, cada um na sua pasta, conforme forem concluídos.

---

<a id="ti1-recygo"></a>

## ♻️ TI 1 · RecyGo

<sub>Trabalho Interdisciplinar 1: Aplicações Web · 1º semestre de 2026 · 2 sprints · equipe de 6 alunos</sub>

<table>
  <tr>
    <td width="50%">
      <a href="TI1-RecyGo/docs/images/05-painel-morador.png"><img src="TI1-RecyGo/docs/images/05-painel-morador.png" alt="Painel do morador no RecyGo com pontos, ranking e CO2 evitado"></a>
    </td>
    <td width="50%">
      <a href="TI1-RecyGo/docs/images/07-ranking.png"><img src="TI1-RecyGo/docs/images/07-ranking.png" alt="Ranking do condomínio no RecyGo com pódio e conquistas"></a>
    </td>
  </tr>
</table>

Plataforma web que transforma a reciclagem em condomínios em um jogo. O **morador** registra cada
reciclagem (material, peso e ponto de coleta), ganha pontos por quilo, acompanha o próprio impacto (quilos
reciclados, CO₂ evitado, sequência de dias) e disputa o **ranking do condomínio** com conquistas. O
**síndico** cadastra o condomínio em quatro etapas, define os materiais aceitos e acompanha um painel com a
participação de cada morador e um alerta para quem parou de reciclar.

**Destaques**

- 🏆 Gamificação completa: pontos por material, pódio, classificação e cinco conquistas calculadas a partir das coletas
- 🏢 Dois perfis com telas próprias (morador e síndico) e redirecionamento no login
- 🧩 Código organizado em módulos independentes, um por membro da equipe, integrados por Pull Request
- 🗄️ API REST com JSON Server e rotas extras em Node.js para os condomínios

**Minha contribuição:** desenvolvi o **ranking do condomínio** (pódio, classificação completa, destaque do
usuário logado e conquistas), primeiro com dados fictícios na Sprint 1 e depois integrado aos dados reais da
API na Sprint 2, além de ajustes na base de dados (`db.json` e `condominios.json`).

📖 [README do projeto](TI1-RecyGo/README.md) · 📚 [Documentação](TI1-RecyGo/docs/README.md) · 💻 [Guia do código](TI1-RecyGo/codigo/README.md)

---

<a id="ti2-vemdoar"></a>

## 🩸 TI 2 · VemDoar

<sub>Trabalho Interdisciplinar 2 · 2º semestre de 2026 · 3 sprints · equipe de 6 alunos · publicado em produção</sub>

<table>
  <tr>
    <td width="50%">
      <a href="TI2-VemDoar/Documentacao/Sprints/sprint3/imagens/entrega/02-inicio-doador.png"><img src="TI2-VemDoar/Documentacao/Sprints/sprint3/imagens/entrega/02-inicio-doador.png" alt="Início do doador no VemDoar com a campanha mais urgente"></a>
    </td>
    <td width="50%">
      <a href="TI2-VemDoar/Documentacao/Sprints/sprint3/imagens/entrega/10-painel-hemocentro.png"><img src="TI2-VemDoar/Documentacao/Sprints/sprint3/imagens/entrega/10-painel-hemocentro.png" alt="Painel do hemocentro no VemDoar com o funil de mobilização"></a>
    </td>
  </tr>
</table>

Plataforma que conecta **doadores de sangue** e **hemocentros** pela necessidade real de cada momento. O
doador vê as campanhas urgentes compatíveis com o seu tipo sanguíneo e perto dele, agenda em poucos toques,
recebe lembretes, tira dúvidas com quizzes e uma pré-triagem e, depois de doar, vê o impacto, a data da
próxima doação e as conquistas. O hemocentro cria campanhas segmentadas, abre horários em calendário,
confirma e conclui doações e acompanha o **funil de mobilização** de cada campanha.

**Destaques**

- 🌐 Publicado em **[vemdoar.vercel.app](https://vemdoar.vercel.app/)** (Vercel + Render + MongoDB Atlas)
- 🧪 **554 testes automatizados** com Vitest, lint com Oxlint e build sem erros
- 🔐 Login com **JWT**, senha com hash, permissões por perfil (ACL), bloqueio após tentativas erradas e reCAPTCHA
- 🧱 Camada de dados com duas implementações (memória e RESTHeart): os testes rodam sem banco e a troca para o MongoDB não mexeu em nenhuma tela
- 🎬 [Vídeo de divulgação](TI2-VemDoar/Divulgacao/Video/) e [pitch deck](TI2-VemDoar/Divulgacao/Apresentacao/)

**Minha contribuição:** fiquei com o **back-end e o banco de dados**. Montei a estrutura base do projeto e o
login, desenvolvi o agendamento de doação, liguei a aplicação ao **MongoDB pelo RESTHeart** (login com token,
permissões e índices únicos), integrei as entregas da equipe ao fim das sprints, escrevi a documentação final
e fiz o deploy.

📖 [README do projeto](TI2-VemDoar/README.md) · 📚 [Documentação](TI2-VemDoar/Documentacao/README.md) · 💻 [Guia do código](TI2-VemDoar/Codigo/README.md) · 🗄️ [Estrutura de dados](TI2-VemDoar/Documentacao/EstruturaDeDados.md)

---

## 📈 Evolução entre os projetos

Os dois TIs mostram bem o salto de um semestre para o outro:

| | TI 1 · RecyGo | TI 2 · VemDoar |
|---|---|---|
| **Front-end** | HTML, CSS e JavaScript puro (Tailwind via CDN em algumas telas) | React 19 + Vite 8 + React Router, com design system próprio |
| **Dados** | JSON Server sobre arquivos `.json` | MongoDB 7 + RESTHeart 9, com Docker Compose |
| **Autenticação** | Validação no navegador e sessão em `sessionStorage` | JWT, senha com hash (bcrypt), ACL por perfil, bloqueio por tentativas e reCAPTCHA |
| **Arquitetura** | Uma pasta por funcionalidade (`modulos/`) | Features por assunto, services com as regras de negócio e camada `db` trocável |
| **Qualidade** | Cenários de teste manuais por entrega | 554 testes automatizados (Vitest) e lint (Oxlint) |
| **Publicação** | Execução local | Produção em Vercel, Render e MongoDB Atlas |
| **Processo** | 2 sprints, branch por membro | 3 sprints, branch por artefato, PR revisado e relatório por sprint |

---

## 🗂 Estrutura do repositório

```
trabalhos-interdisciplinares/
├── README.md                 # 📘 Este arquivo
│
├── TI1-RecyGo/               # ♻️ TI 1 (2026/1): reciclagem gamificada em condomínios
│   ├── README.md             #    Visão geral, instalação, contas de teste e telas
│   ├── docs/                 #    Documentação, capturas de tela e entregas das sprints
│   └── codigo/               #    Front-end (public/) e back-end (JSON Server)
│
└── TI2-VemDoar/              # 🩸 TI 2 (2026/2): doação de sangue
    ├── README.md             #    Visão geral, arquitetura, instalação, deploy e testes
    ├── Documentacao/         #    Requisitos, personas, estrutura de dados e sprints
    ├── Divulgacao/           #    Pitch deck e vídeo
    └── Codigo/               #    Front-end React (frontend/) e MongoDB + RESTHeart (restheart/)
```

---

## 🚀 Como rodar

Pré-requisitos: **Node.js** (versão LTS) e **Git**. Docker é opcional, só para o VemDoar com MongoDB.

```bash
git clone https://github.com/leonardoMartins-Dev/trabalhos-interdisciplinares.git
cd trabalhos-interdisciplinares
```

| Projeto | Comandos | Endereço |
|---|---|---|
| ♻️ RecyGo | `cd TI1-RecyGo/codigo`<br/>`npm install`<br/>`npm start` | http://localhost:3000 |
| 🩸 VemDoar | `cd TI2-VemDoar/Codigo/frontend`<br/>`npm install`<br/>`npm run dev` | http://localhost:5173 |

As contas de teste e as opções de cada projeto (como o VemDoar com MongoDB via Docker) estão no README de
cada pasta: [RecyGo](TI1-RecyGo/README.md#-contas-de-teste) · [VemDoar](TI2-VemDoar/README.md#-contas-de-teste).

---

## 🧠 O que aprendi

- **Produto:** transformar um problema real em personas, requisitos e priorização, e validar a solução com
  protótipos antes de programar.
- **Trabalho em equipe:** Scrum e Kanban, divisão por artefato, branches, Pull Requests e integração das
  entregas de seis pessoas ao fim de cada sprint.
- **Front-end:** do JavaScript puro com manipulação do DOM a uma SPA em React com rotas, contexto de
  autenticação e componentes reutilizáveis.
- **Back-end e dados:** APIs REST, modelagem de coleções no MongoDB, índices únicos, regras de integridade e
  permissões por perfil.
- **Segurança:** autenticação por token, hash de senha, controle de acesso e proteção contra força bruta.
- **Qualidade e entrega:** testes automatizados, lint, Docker para o ambiente local e deploy em serviços de
  nuvem.
- **Comunicação:** documentação técnica, relatórios de sprint, vídeo e pitch para a banca.

---

## 👤 Autor e créditos

**Leonardo Martins Macedo** · Engenharia de Software, PUC Minas · [GitHub @leonardoMartins-Dev](https://github.com/leonardoMartins-Dev)

Os dois projetos foram feitos **em equipe**. Os colegas, o que cada um entregou e os professores
orientadores estão creditados no README de cada projeto:
[equipe do RecyGo](TI1-RecyGo/README.md#-autores) · [equipe do VemDoar](TI2-VemDoar/README.md#-autores).
O desenvolvimento original aconteceu nos repositórios da disciplina, na organização do ICEI PUC Minas no
GitHub; este repositório reúne a versão final de cada projeto.

---

## 📄 Licença

Cada projeto é distribuído sob a **Creative Commons Attribution 4.0 International (CC BY 4.0)**. Veja o
`LICENSE` de cada pasta: [RecyGo](TI1-RecyGo/LICENSE) · [VemDoar](TI2-VemDoar/LICENSE).
