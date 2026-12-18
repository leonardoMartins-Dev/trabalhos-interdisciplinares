# Sprint 1: relatório de entrega

**Projeto:** VemDoar · Trabalho Interdisciplinar 2 · ICEI PUC Minas · equipe 6 "O.K"
**Desenvolvimento:** 15/10/2026 a 25/10/2026 · **Integração na `main`:** 25/10/2026

Este documento registra o que a Sprint 1 entregou, quem fez cada parte (a partir do histórico de commits
do repositório), o que precisou ser ajustado para juntar as partes e como testar cada funcionalidade.
O planejamento da sprint está em [`PlanejamentoSprint1-JoaoPedro.pdf`](PlanejamentoSprint1-JoaoPedro.pdf),
nesta mesma pasta.

![Lista de campanhas vista pelo doador: campanhas ativas da mais urgente para a menos urgente, com distância e mapa](imagens/05-campanhas-doador.png)

## Sumário

1. [Entregas](#entregas)
2. [Telas](#telas)
3. [Quem fez o quê](#quem-fez-o-quê)
4. [Integração](#integração)
5. [Como testar](#como-testar)
6. [Pendências para a Sprint 2](#pendências-para-a-sprint-2)

---

## Entregas

Os 8 artefatos planejados estão na `main` e funcionando.

| # | Artefato | Tipo | Responsável | Status | Onde está |
|---|---|---|---|---|---|
| 1 | Cadastrar Campanha | CI | Gabriel Mota Valério | ✅ | `/campanhas/nova` · `CadastroCampanhaPage.jsx`, `cadastrarCampanha` |
| 2 | Cadastro de Usuários (Doador) | CI | Leonardo Martins Macedo | ✅ | `/cadastro` · `CadastroDoadorForm.jsx`, `doadorService.js` |
| 3 | Sistema de Login | CI | Leonardo Martins Macedo | ✅ | `/login` · `LoginForm.jsx`, `authService.js` |
| 4 | Frontend Login | AI | Igor Rodrigo Costa | ✅ | Molde visual das telas: `Codigo/frontend/preview/telas.html` |
| 5 | Ver Campanhas | AI | Henrique Ignacio Ferreira Souza | ✅ | `/campanhas` e `/campanhas/:id` · `CampanhasPage.jsx`, `DetalheCampanhaPage.jsx` |
| 6 | Editar e Deletar Campanhas | CI | Gabriel Sousa Aguiar | ✅ | Detalhes da campanha (hemocentro dono) · `EditarCampanhaDialog.jsx`, `ExcluirCampanhaDialog.jsx` |
| 7 | Filtrar Campanhas | AI | Gabriel Sousa Aguiar | ✅ | Botão "Filtrar" em `/campanhas` · `FiltroCampanhas.jsx`, `filtrarCampanhas` |
| 8 | Registrar Hemocentro | CI | João Pedro Oliveira Monteiro Moura | ✅ | `/hemocentro/cadastro` e `/hemocentro/login` · `hemocentroService.js` |

CI = Cadastro de Informações · AI = Apresentação de Informação

**Qualidade do código na `main` (25/10/2026):** 112 testes automáticos passando, lint sem erros, build sem
erros, e um roteiro de 21 passos no navegador (doador, hemocentro e celular) sem erros no console.

---

## Telas

Prints da aplicação rodando com os dados de exemplo (navegador em 1280 px; celular em 390 px).

### Boas-vindas (João Pedro)

A pessoa escolhe se é doador ou hemocentro.

![Tela de boas-vindas com a ilustração de uma doação e os botões "Sou Doador" e "Sou Hemocentro"](imagens/01-boas-vindas.png)

### 2. Cadastro do doador (Leonardo)

O cartão do doador se monta no painel vermelho enquanto a pessoa digita e escolhe o tipo sanguíneo.

![Cadastro do doador com o cartão sendo preenchido ao vivo no painel vermelho](imagens/02-cadastro-doador.png)

### 3. Login e início (Leonardo)

Depois do login, a página inicial provisória mostra o cartão do doador e leva para as campanhas.

![Página inicial do doador logado com o cartão do doador e o botão "Ver campanhas ativas"](imagens/04-inicio-doador.png)

### 8. Registrar hemocentro (João Pedro)

![Cadastro do hemocentro com nome, CNPJ, e-mail institucional, endereço e senha](imagens/03-cadastro-hemocentro.png)

### 5. Ver campanhas (Henrique)

O doador vê as campanhas ativas de todos os hemocentros, da mais urgente para a menos urgente, com a
distância até cada uma. O mapa acompanha a campanha sob o mouse. A imagem do topo deste documento é essa lista.

![Detalhes da campanha para o doador: descrição, distância, prazo, prioridade, agendar, compartilhar e como chegar](imagens/07-detalhe-doador.png)

O hemocentro vê só as suas campanhas, com a situação de cada uma (ativa, agendada, encerrada), e o botão
para criar outra.

![Lista do hemocentro com campanhas crítica, alta, agendada e encerrada, e o botão "Criar campanha"](imagens/08-campanhas-hemocentro.png)

No celular, as mesmas telas em uma coluna:

<p>
  <img src="imagens/13-celular-campanhas.png" width="300" alt="Lista de campanhas no celular">
  &nbsp;
  <img src="imagens/14-celular-detalhe.png" width="300" alt="Detalhes de uma campanha no celular">
</p>

### 7. Filtrar campanhas (Gabriel Aguiar)

Tipos O− e A− marcados: sobram 2 de 3 campanhas, e o botão mostra quantos filtros estão ativos.

![Painel de filtro aberto com O− e A− marcados e o texto "Mostrando 2 de 3 campanhas"](imagens/06-filtro.png)

### 1. Cadastrar campanha (Gabriel Mota)

À direita, a prévia mostra o card exatamente como os doadores vão ver, com a prioridade calculada pelo prazo.

![Formulário de criar campanha preenchido, com a prévia do card ao lado](imagens/09-criar-campanha.png)

### 6. Editar e excluir campanha (Gabriel Aguiar)

O hemocentro dono vê "Editar campanha", "Excluir campanha" e a lista de agendados.

![Detalhes da campanha para o hemocentro dono, com o aviso "Campanha criada", editar, excluir e a lista de agendados](imagens/10-detalhe-hemocentro.png)

![Janela de edição da campanha, já preenchida](imagens/11-editar-campanha.png)

![Confirmação de exclusão com o nome da campanha e os botões "Manter campanha" e "Excluir campanha"](imagens/12-excluir-campanha.png)

### 4. Molde visual das telas (Igor)

Todas as telas planejadas, em HTML estático (`Codigo/frontend/preview/telas.html`). Abaixo, a tela de
detalhes do hemocentro, que serviu de referência para a tela de cima.

![Molde do Igor: tela de detalhes da campanha do hemocentro](imagens/15-molde-igor.png)

---

## Quem fez o quê

Datas e commits tirados do histórico do repositório. Os itens marcados como **integração** foram feitos
ao juntar as branches, e estão detalhados na seção [Integração](#integração).

### Gabriel Mota Valério (PO & Backend)

- **Documentação:** nome do projeto no README (25/08, `5c13733`) e atualização do README (28/09, `58fd4a1`).
- **Cadastrar Campanha** (branch `gabrielmota`, 21 a 24/10):
  - rota `/campanhas/nova` restrita a hemocentro (`74103bd`);
  - Tailwind e barra de navegação (`48a9ef5`, `242e223`);
  - formulário de cadastro de campanha (`3518a56`);
  - `campanhaService` com `cadastrarCampanha` e `listarCampanhas` (`9b92ba5`).
- **Integração:** as funções `cadastrarCampanha` e `listarCampanhas` foram mantidas, com validação
  acrescentada. O formulário foi refeito com os componentes do projeto e ligado à service (antes só
  mostrava os dados no console). A barra de navegação em MUI e o Tailwind foram retirados, e o menu
  usado nas telas logadas é o do Henrique.

### Gabriel Sousa Aguiar (Frontend)

- **Editar Campanha** (24/10, `07ae623`): tela de detalhes da campanha para o hemocentro, com o modal de
  edição (descrição, início, término e tipos sanguíneos aceitos), validação das datas, lista de agendados
  e as funções `buscarCampanha` e `atualizarCampanha`.
- **Integração:** o modal virou a janela `EditarCampanhaDialog` (os mesmos campos e regras, mais o nome
  da campanha), aberta pela tela de detalhes. A gravação passou do `localStorage` para a camada de dados
  (`db`), como as outras services. A lista de agendados virou `ListaAgendados`, que lê a coleção
  `agendamentos`. **Deletar** (confirmação + `excluirCampanha`) e **Filtrar** (painel + `filtrarCampanhas`)
  não estavam no commit e foram implementados na integração.

### Henrique Ignacio Ferreira Souza (Backend auxiliar)

- **Ver Campanhas** (25/10, `cf6a096`):
  - telas de lista (`CampanhasPage`) e de detalhes (`DetalheCampanhaPage`);
  - card da campanha, carimbo do tipo sanguíneo, selo de prioridade e mapa do hemocentro;
  - distância até cada hemocentro (`localizacaoService`, `useDistancias`, `utils/distancia.js`);
  - regras de status, prioridade, prazo, ordem e quem vê o quê (`utils/campanhas.js`);
  - menu das telas logadas (`MenuNavegacao`) e os testes de tudo isso, incluindo
    `campanhaService.test.js`.
- **Integração:** o commit trouxe só os arquivos novos. Ficaram de fora as alterações em arquivos que já
  existiam: o `campanhaService.js` com as funções que as telas e os testes usam
  (`listarCampanhasVisiveis`, `buscarCampanhaVisivel`), as campanhas de exemplo do `seed.js`, as rotas
  do `App.jsx` e os ícones novos. Essas partes foram escritas na integração a partir dos testes dele, e os
  11 testes passam sem nenhuma alteração.

### Igor Rodrigo Costa (Frontend & Design)

- **Documentação** (28/09): documentação do projeto (`fa52379`, `2d73fae`, `60a5b09`), documentação do
  código (`34ccf8c`) e papéis da equipe e priorização no README (`15de2ad`).
- **Molde básico das telas** (19/10, `ad48f21`, branch `IgorCosta-FRONT`): `preview/telas.html` com
  todas as telas planejadas (doador, hemocentro, criar campanha, quiz, perfil, notificações) e os
  estilos `app.css`, `listas.css`, `fluxos.css` e `tokens-app.css`.
  - É a referência visual da tela de criar campanha e da tela do hemocentro.
  - A tela de login em funcionamento é a do item 3.
- **Integração:** a branch foi juntada sem conflitos. O molde abre em
  http://localhost:5173/preview/telas.html com o `npm run dev` rodando.

### João Pedro Oliveira Monteiro Moura (Integrações & UX)

- **Documentação:** nome no README (25/08, `7e25cf5`) e envio de arquivos da documentação (28/09, `78f40f3`).
- **Registrar Hemocentro:**
  - 15/10 (`1c7785d`): primeira versão em HTML/CSS.
  - 19/10 (`d69aed9`): versão em React do formulário e da tela de cadastro/login do hemocentro
    (`CadastroHemocentroForm`, `AcessoHemocentroPage`) e máscara de CNPJ.
  - 25/10 (PR #14, `0d1767c`): `hemocentroService` com testes, login de hemocentro no `authService`,
    validação de CNPJ (inclusive o formato alfanumérico) e o hemocentro de exemplo no `seed.js`.
- **Tela de boas-vindas** (25/10, PR #15, `6539986`): página inicial `/`, onde a pessoa escolhe se é doador
  ou hemocentro.
- **Integração:** a versão antiga em HTML (`Codigo/cadastro-hemocentro.html` e `.css`) foi retirada, porque
  a versão em React a substitui.

### Leonardo Martins Macedo (Backend + banco de dados)

- **Estrutura do projeto, Cadastro de Doador e Login** (19/10, PR #11, `10e2c2e`):
  - estrutura em camadas do React (telas → services → `db`), com banco em memória e o molde do RESTHeart;
  - componentes compartilhados, tokens de design e `DESIGN.md`;
  - cadastro do doador com validação de CPF e idade e senha com hash bcrypt;
  - login com bloqueio após 5 tentativas e reCAPTCHA;
  - 22 testes e o guia do código (`Codigo/README.md`).
- **README** (19/10, PR #12, `973020f`).
- **Integração da sprint** (25/10, branch `integracao-sprint1`): tudo o que está na seção abaixo.

---

## Integração

Ao conferir a `main` em 25/10, as partes funcionavam isoladas, mas não juntas. Problemas encontrados e o
que foi feito:

| Problema | O que foi feito |
|---|---|
| Branches do Gabriel Mota e do Igor sem merge na `main` | Merge das duas na branch `integracao-sprint1` |
| Três versões do service de campanhas: `campanhaservice.js` (Aguiar), `campanhaService.js` (Gabriel Mota) e a do Henrique, que não subiu. No Mac e no Windows, os dois primeiros nomes são o mesmo arquivo | Um único `campanhaService.js` com as funções dos três, e o nome corrigido com `git mv` |
| 11 testes falhando, telas de campanha sem rota e ícones faltando | Service, rotas, campanhas de exemplo e ícones completados; os 11 testes passam |
| Tailwind instalado fora de `Codigo/frontend` (num `package.json` solto) e MUI só em uma tela | Os dois retirados; o formulário refeito com os componentes do projeto, seguindo o `DESIGN.md` e o molde do Igor |
| O formulário de criar campanha não salvava | Ligado a `cadastrarCampanha`, com validação, erros por campo e prévia ao vivo do card |
| A edição gravava no `localStorage`, fora da camada de dados, e a tela usava dados fictícios (foto e avatar de sites externos, agendados inventados) | Edição pelo `db`; os dados fictícios foram substituídos pelos reais do hemocentro e por um estado vazio honesto nos agendados |
| Deletar e Filtrar não implementados | Implementados, com testes |
| Bug: o hemocentro clicava em "Sair" e caía no login do doador | Corrigido no `MenuNavegacao` |
| Página só de hemocentro mandava quem não estava logado para o login do doador | `RotaProtegida` agora manda para `/hemocentro/login` |
| Senha do hemocentro de exemplo não documentada | Documentada (`hemocentro123`), e um segundo hemocentro de exemplo para testar permissões |
| A ilustração da tela de boas-vindas (`assets/boas-vindas.jpg`) estava no projeto, mas nenhuma tela a usava: aparecia só um quadro vermelho | A tela passou a carregar a ilustração |

Testes automáticos: **76 → 112** (cadastro, edição, exclusão e permissões de campanha, filtro, regras do
formulário e datas).

---

## Como testar

### Rodar

```bash
cd Codigo/frontend
npm install
npm run dev        # abre em http://localhost:5173
```

Os dados ficam na memória do navegador: **recarregar a página (F5) apaga o que foi cadastrado e encerra a
sessão.** Navegue pelos links e botões. As campanhas de exemplo têm datas contadas a partir de quando a
página abre, então sempre existe uma campanha crítica, uma alta, uma média, uma agendada e uma encerrada.

| Perfil | Onde entrar | E-mail | Senha |
|---|---|---|---|
| Doador | `/login` | `carlos.silva@email.com` | `doador123` |
| Hemocentro (Belo Horizonte) | `/hemocentro/login` | `contato@hemocentrobh.org` | `hemocentro123` |
| Hemocentro (Contagem) | `/hemocentro/login` | `contato@hemocentrocontagem.org` | `hemocentro123` |

> Para testar sem marcar o "Não sou um robô" a cada login, crie `Codigo/frontend/.env` com
> `VITE_RECAPTCHA_ATIVO=false` e rode `npm run dev` de novo.

### Roteiro

**Cadastro e login do doador (itens 2 e 3)**
1. Em `/`, escolha "doador" e faça um cadastro. CPF inválido, menor de 16 anos ou senhas diferentes
   mostram o erro embaixo do campo.
2. Depois do cadastro, a aba Login abre com o e-mail preenchido. Entre.
3. Erre a senha 5 vezes: o botão bloqueia por 30 segundos.

**Ver campanhas (item 5), como doador**
1. Entre como doador → "Ver campanhas ativas".
2. Aparecem só as campanhas **ativas** de todos os hemocentros, da mais urgente para a menos urgente
   (Crítica → Alta → Média).
3. Permita a localização no navegador para ver a distância até cada hemocentro.
4. Abra uma campanha: período, prazo, prioridade, mapa, "Como chegar" e "Compartilhar". "Agendar doação"
   avisa que o agendamento chega nas próximas sprints.

**Filtrar campanhas (item 7)**
1. Na lista, clique em **Filtrar**.
2. Marque **O−**: só sobra a campanha crítica de O−, e o botão mostra quantos filtros estão marcados.
3. Marque também **Média**: aparece "Nenhuma campanha com esses filtros", com o link para limpar.
4. Como hemocentro, o filtro troca "Prioridade" por **Situação** (ativa, agendada, encerrada).

**Registrar hemocentro (item 8)**
1. Em `/hemocentro/cadastro`, cadastre um hemocentro. O CNPJ é validado (aceita o formato alfanumérico).
2. Entre em `/hemocentro/login` com o e-mail e a senha do cadastro.

**Cadastrar campanha (item 1), como hemocentro**
1. Entre como hemocentro (Belo Horizonte) → "Criar campanha".
2. Clique em "Criar campanha" sem preencher: aparecem 4 erros e o cursor vai para o primeiro.
3. Preencha o nome, marque um ou mais tipos sanguíneos, escolha o término e escreva o apelo. A **prévia**
   ao lado mostra o card como os doadores vão ver, com a prioridade calculada pelo prazo.
4. Crie: a tela de detalhes abre com "Campanha criada". Saia, entre como doador e confira que ela aparece na lista.

**Editar e excluir campanha (item 6), como hemocentro dono**
1. Abra uma campanha sua → **Editar campanha**: a janela abre preenchida. Mude o nome e salve.
2. **Excluir campanha** → a confirmação mostra o nome da campanha. "Manter campanha" cancela; "Excluir
   campanha" apaga e volta para a lista com o aviso "Campanha excluída".
3. Saia e entre como o hemocentro de **Contagem**: ele vê só a campanha dele. Abrir o link de uma campanha
   de Belo Horizonte mostra "Campanha não encontrada", e não aparece editar nem excluir.
4. Como doador, a tela de detalhes não mostra editar nem excluir, e `/campanhas/nova` volta para o Início.

**Molde visual (item 4)**
- Com o `npm run dev` rodando, abra http://localhost:5173/preview/telas.html e escolha a tela no canto
  inferior esquerdo.

### Testes automáticos

```bash
cd Codigo/frontend
npm test           # 112 testes
npm run lint       # verificação do código
npm run build      # versão final
```

---

## Pendências para a Sprint 2

O que entra na Sprint 2, quem faz cada parte e os wireframes: [planejamento da Sprint 2](../sprint2/Sprint2.md).

- **Agendamento online:** o botão "Agendar doação" ainda só avisa. Quando existir, a lista de agendados
  do hemocentro passa a mostrar os doadores.
- **Telas do molde do Igor:** Início, Quiz, Perfil e Notificações.
- **Banco de dados:** ligar MongoDB + RESTHeart (`Codigo/restheart/README.md`), com a regra de que só o
  hemocentro dono edita e exclui a campanha (hoje quem garante é a service).
- **Documentação de Estrutura de Dados:** colocar o arquivo no repositório e acrescentar os campos criados
  pelo grupo: `cpf` e `senhaHash` (doadores), `cnpj`, `email` e `senhaHash` (hemocentros) e
  `nomeCampanha` (campanhas).
- **Localização:** guardar latitude e longitude no cadastro do hemocentro, para o mapa mostrar todas as
  campanhas de uma vez.
- **Repositório:**
  - definir qual dos dois PDFs da documentação vale (`Documentação-VemDoar.pdf` ou `Documentação-VemDoar-1.pdf`);
  - preencher `CITATION.cff`, `Artefatos/` e `Divulgacao/`.
