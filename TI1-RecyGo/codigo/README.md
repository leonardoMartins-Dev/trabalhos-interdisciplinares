# RecyGo: guia do código

Código-fonte do RecyGo: um site em HTML, CSS e JavaScript servido pelo **JSON Server**, que também oferece a
API REST com os dados da aplicação. A visão geral do projeto está no [README principal](../README.md) e a
documentação completa em [`docs/`](../docs/README.md).

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) (versão LTS), que já instala o npm.

```bash
cd TI1-RecyGo/codigo
npm install     # instala o JSON Server
npm start       # sobe o servidor em http://localhost:3000
```

Abra **http://localhost:3000**. A página inicial redireciona para o login.

| Comando | O que faz |
|---|---|
| `npm start` | Roda o `index.js`: site estático de `public/`, API de `db/db.json` e rotas de `/condominios` |
| `npm run dev` | O mesmo que `npm start` |

> [!IMPORTANT]
> As páginas chamam a API em `http://localhost:3000`. Mantenha o servidor nessa porta e abra o site por ele
> (não pelo Live Server), para que as rotas de `/condominios` funcionem.

## Estrutura

```
codigo/
├── index.js              # Servidor: JSON Server + rotas GET/POST /condominios
├── package.json          # Dependências (json-server 0.17) e scripts
├── db/
│   ├── db.json           # Coleções usuarios e coletas (API do JSON Server)
│   └── condominios.json  # Condomínios (lidos e gravados pelo index.js)
└── public/
    ├── index.html        # Redireciona para o login
    └── modulos/          # Uma pasta por funcionalidade
        ├── Login/                # index.html (tela e lógica), style.css
        ├── Cadastro-Usuarios/    # Cadastro de morador com busca do código do condomínio
        ├── Cadastros/            # Hub de cadastros (index.html)
        │   ├── Condominios/      # Cadastro de condomínio em 4 etapas (app.js)
        │   └── Moradores/        # Versão anterior do cadastro de morador
        ├── Dashboard/            # Painel do morador (dashboard.js)
        ├── Materiais/            # Registrar reciclagem (index.js)
        ├── Ranking/              # Ranking e conquistas (ranking.js)
        └── Dashboard-Sindico/    # Painel do síndico (dashboard-sindico.js)
```

Cada módulo tem seu próprio HTML, CSS e JavaScript, o que permitiu que cada membro da equipe trabalhasse na
sua pasta sem conflitos.

## Como as telas conversam

1. **Login:** busca o usuário em `GET /usuarios?email=...`, confere a senha e o campo `ativo` e salva um
   resumo do usuário em `sessionStorage` com a chave `usuarioCorrente`.
2. **Telas protegidas** (painéis, registro e ranking) leem `usuarioCorrente`. Sem sessão, voltam para o
   login; o registro de reciclagem também manda o síndico para o painel dele.
3. **Estatísticas** (pontos, ranking, CO₂, sequência de dias, alerta de 7 dias) são calculadas no navegador a
   partir de `GET /coletas?usuarioId=...` e `GET /coletas?condominioId=...`.
4. **Sair** remove `usuarioCorrente` e volta para o login.

## API

| Endpoint | Métodos | Arquivo |
|---|---|---|
| `/usuarios` | `GET`, `POST`, `PATCH` | `db/db.json` |
| `/coletas` | `GET`, `POST` | `db/db.json` |
| `/condominios` | `GET`, `POST` | `db/condominios.json` (rotas do `index.js`) |

Exemplos (com o servidor ligado):

```bash
# Coletas da moradora Ana (id 1)
curl "http://localhost:3000/coletas?usuarioId=1"

# Moradores do Condominio Teste
curl "http://localhost:3000/usuarios?condominioId=condo_1779059689170&role=user"

# Registrar uma reciclagem
curl -X POST http://localhost:3000/coletas \
  -H "Content-Type: application/json" \
  -d '{"usuarioId":1,"condominioId":"condo_1779059689170","material":"Vidro","kg":1.2,"pontos":42,"data":"2026-06-23T10:00:00Z"}'
```

Os campos de cada coleção estão em [Estruturas de Dados](../docs/README.md#estruturas-de-dados).

## Dados de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Morador | `ana@recygo.com` | `123456` |
| Morador | `carlos@recygo.com` | `123456` |
| Síndico | `jose@gmail.com` | `12345678` |
| Morador desativado | `henrique@gmail.com` | `123456` |

Código de condomínio para novos cadastros: **`C1-2026`**. O JSON Server grava as mudanças direto nos arquivos
de `db/`; para voltar ao estado original, rode `git checkout -- db/`.

## Referências

* [JSON Server 0.17](https://www.npmjs.com/package/json-server/v/0.17.4): filtros (`?campo=valor`), ordenação e rotas
* [Fetch API (MDN)](https://developer.mozilla.org/pt-BR/docs/Web/API/Fetch_API)
* [sessionStorage (MDN)](https://developer.mozilla.org/pt-BR/docs/Web/API/Window/sessionStorage)
