# services: a camada de dados

As telas chamam services, e somente as services acessam `db`. `db/index.js` seleciona o banco
em memória ou RESTHeart conforme `VITE_FONTE_DADOS`; memória é o padrão e continua sendo usada
pelos testes.

```
Tela (React)                   Service                      db (./db/index.js)
CadastroDoadorForm  ──────▶  doadorService.cadastrarDoador ──▶ memoriaDb   (hoje)
LoginForm           ──────▶  authService.autenticar        ──▶ restheartDb (opcional)
```

## Arquivos

| Arquivo | O que faz | Responsável |
|---|---|---|
| `db/index.js` | Escolhe o banco pelo `.env` (`VITE_FONTE_DADOS`) | infraestrutura |
| `db/memoriaDb.js` | Banco em memória: `find`, `findOne`, `insertOne`, `updateOne`, `deleteOne` | infraestrutura |
| `db/restheartDb.js` | Adaptador RESTHeart, conversão EJSON, token e contas | infraestrutura |
| `db/seed.js` | Perfis de exemplo e contas iniciais separadas | cada um coloca os seus |
| `doadorService.js` | Cadastro e busca de doadores (coleção `doadores`) | Leonardo |
| `authService.js` | Login de doador e de hemocentro (confere e-mail e senha, bloqueio por tentativas) | Leonardo, João Pedro |
| `hemocentroService.js` | Cadastro, busca e listagem pública sanitizada de hemocentros (coleção `hemocentros`) | João Pedro |
| `campanhaService.js` | Criar, listar, ver, editar e excluir campanhas e consultar interesse diário (coleção `campanhas`) | Gabriel Mota, Henrique, Gabriel Aguiar |
| `notificacaoService.js` | Gerar notificações atuais e guardar a data de leitura no perfil do doador (sem coleção própria) | Gabriel Mota |
| `horarioService.js` | Abrir, listar e remover horários de atendimento (coleção `horariosDisponiveis`) | Gabriel Mota |
| `agendamentoService.js` | Listar horários agendáveis e criar agendamento (Leonardo); listar e cancelar os agendamentos do doador (Henrique) (coleção `agendamentos`) | Leonardo, Henrique |
| `impactoService.js` | Impacto da última doação, próxima doação e conquistas do doador, calculados dos agendamentos concluídos (só lê) | Henrique |
| `preTriagemService.js` | Salvar o resultado da pré-triagem (coleção `preTriagens`) e atualizar o peso do perfil | João Pedro |
| `notificacaoService.js` | Notificações do doador calculadas na hora (lembrete, campanha urgente, próxima doação) e "Marcar todas como lidas" | Gabriel Mota |
| `localizacaoService.js` | Posição do doador (GPS do navegador) e coordenadas do endereço do hemocentro | Henrique |

Todos os arquivos têm um comentário no topo explicando **o que fazem** e **o que muda na troca pelo MongoDB**.

## Funções do `db` (iguais nos dois bancos)

Todas são `async` (use `await`), porque no RESTHeart cada uma vira uma requisição HTTP.

| Função | Retorna | No RESTHeart vira |
|---|---|---|
| `db.find(colecao, filtro)` | lista de documentos | `GET /colecao?filter={...}` |
| `db.findOne(colecao, filtro)` | documento ou `null` | `GET /colecao?filter={...}&pagesize=1` |
| `db.insertOne(colecao, doc)` | documento salvo com `_id` | `POST /colecao` |
| `db.updateOne(colecao, id, campos)` | documento atualizado ou `null` | `PATCH /colecao/id` |
| `db.deleteOne(colecao, id)` | `true` se apagou | `DELETE /colecao/id` |

O filtro em memória só compara igualdade (`{ email: "x" }`). Para filtros mais complexos, filtre a lista na sua service por enquanto.

## Criando a sua service (modelo)

```js
// src/services/campanhaService.js
import db from "./db";
import { COLECAO } from "../constants/enums";

export async function listarCampanhas() {
  return db.find(COLECAO.CAMPANHAS);
}

export async function criarCampanha(dados) {
  // 1. valide os dados  2. monte o documento igual à documentação  3. salve
  return db.insertOne(COLECAO.CAMPANHAS, { ...dados });
}
```

Regras:
1. Use os nomes de campos e os enums da **Documentação de Estrutura de Dados** (`src/constants/enums.js`).
2. Valide na service também, não só na tela.
3. Nunca devolva para a tela dados sensíveis (ex.: `senhaHash`).
4. Escreva um teste (`suaService.test.js`, veja `doadorService.test.js`) e rode `npm test`.

## Usar MongoDB

Siga o passo a passo de [`Codigo/restheart/README.md`](../../../restheart/README.md): Docker,
`npm run mongo:configurar`, `.env` com `VITE_FONTE_DADOS=restheart` e `npm run dev`. O código
do adaptador já está ativo. O padrão permanece em memória.
