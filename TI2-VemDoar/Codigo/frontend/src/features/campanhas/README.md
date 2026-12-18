# campanhas

**Responsáveis na Sprint 1:**

| Artefato | Membro | Tipo | Onde está |
|---|---|---|---|
| Cadastrar Campanha | Gabriel Mota Valério | CI | `pages/CadastroCampanhaPage.jsx` · `cadastrarCampanha` |
| Ver Campanhas (lista + detalhes) | Henrique Ignacio Ferreira Souza | AI | `pages/CampanhasPage.jsx`, `pages/DetalheCampanhaPage.jsx` · `listarCampanhasVisiveis`, `buscarCampanhaVisivel` |
| Editar e Deletar Campanhas | Gabriel Sousa Aguiar | CI | `components/EditarCampanhaDialog.jsx`, `components/ExcluirCampanhaDialog.jsx` · `atualizarCampanha`, `excluirCampanha` |
| Filtrar Campanhas | Gabriel Sousa Aguiar | AI | `components/FiltroCampanhas.jsx` · `filtrarCampanhas` (em `utils/campanhas.js`) |

Quem fez cada parte e como foi a integração: [`Documentacao/Sprints/sprint1/Sprint1.md`](../../../../../Documentacao/Sprints/sprint1/Sprint1.md).

## Telas e rotas

| Rota | Tela | Quem entra |
|---|---|---|
| `/campanhas` | Lista. Doador: campanhas ativas de todos os hemocentros, da mais urgente para a menos urgente. Hemocentro: só as suas (ativas, agendadas e encerradas). Botão **Filtrar** | qualquer usuário logado |
| `/campanhas/:id` | Detalhes. Doador: "Agendar doação" e "Compartilhar". Hemocentro dono: "Editar campanha", "Excluir campanha" e a lista de agendados | doador (qualquer campanha, até encerrada) ou o hemocentro dono |
| `/campanhas/nova` | Criar campanha, com prévia ao vivo do card | só hemocentro |

| Lista do doador, com o filtro aberto | Criar campanha (hemocentro) |
|---|---|
| ![Lista de campanhas com o filtro de tipo sanguíneo e prioridade aberto](../../../../../Documentacao/Sprints/sprint1/imagens/06-filtro.png) | ![Formulário de criar campanha com a prévia do card](../../../../../Documentacao/Sprints/sprint1/imagens/09-criar-campanha.png) |
| **Detalhes, hemocentro dono** | **Editar campanha** |
| ![Detalhes da campanha com editar, excluir e lista de agendados](../../../../../Documentacao/Sprints/sprint1/imagens/10-detalhe-hemocentro.png) | ![Janela de edição da campanha](../../../../../Documentacao/Sprints/sprint1/imagens/11-editar-campanha.png) |

## O que tem nesta pasta

```
campanhas/
├── pages/
│   ├── CampanhasPage.jsx          lista + filtro + mapa (Henrique; filtro do Gabriel Aguiar)
│   ├── DetalheCampanhaPage.jsx    detalhes + ações do dono (Henrique; editar/excluir do Gabriel Aguiar)
│   └── CadastroCampanhaPage.jsx   criar campanha (Gabriel Mota)
├── components/
│   ├── CartaoCampanha.jsx         card da lista (também é a prévia da tela de criar)
│   ├── CarimboTipo.jsx            carimbo do tipo sanguíneo ("O−", "+2", "Todos")
│   ├── SeloPrioridade.jsx         Crítica / Alta / Média, ou Agendada / Encerrada
│   ├── MapaLocal.jsx              mapa do endereço do hemocentro
│   ├── FiltroCampanhas.jsx        painel do filtro
│   ├── CamposCampanha.jsx         campos do formulário (iguais em criar e editar)
│   ├── SeletorTiposAceitos.jsx    matriz ABO × Rh com caixas de marcar
│   ├── EditarCampanhaDialog.jsx   janela de edição
│   ├── ExcluirCampanhaDialog.jsx  confirmação de exclusão
│   └── ListaAgendados.jsx         agendados da campanha (vazia até existir agendamento online)
├── useFormularioCampanha.js       estado e validação do formulário (criar e editar)
└── useDistancias.js               distância do doador até cada hemocentro
```

Regras que não desenham nada (fáceis de testar) ficam fora daqui:

- `src/services/campanhaService.js`: leitura e gravação da coleção `campanhas`, e quem pode editar.
- `src/utils/campanhas.js`: status, prioridade, prazo, ordem da lista, filtro, quem vê o quê.
- `src/utils/validacoes.js` → `validarCampanha`: regras do formulário (as mesmas em criar e editar).

## Dados: coleção `campanhas`

Documentação de Estrutura de Dados + `nomeCampanha` (campo do planejamento):

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d003",
  "hemocentroId": "65f1a2b3c4e5f6a7b8c9d002",
  "nomeCampanha": "Estoque de O− em nível crítico",
  "descricao": "O Hemocentro Central está com falta crítica de sangue O−...",
  "dataInicio": "2026-10-24T12:00:00.000Z",
  "dataTermino": "2026-10-27T12:00:00.000Z",
  "tiposSanguineosAceitos": ["O_NEGATIVO"]
}
```

**`status` e `prioridade` não são salvos:** são calculados pelas datas (`utils/campanhas.js`), então
nunca ficam desatualizados.

| Situação | Regra |
|---|---|
| Agendada | ainda não chegou a `dataInicio` |
| Ativa | entre `dataInicio` e `dataTermino` |
| Encerrada | passou de `dataTermino` |
| Prioridade (só ativa) | termina em até 3 dias: **Crítica** · até 7 dias: **Alta** · depois: **Média** |

As 5 campanhas de exemplo estão em `src/services/db/seed.js`, com datas contadas a partir de quando a
página abre: em qualquer dia de teste existe uma campanha crítica, uma alta, uma média, uma agendada e
uma encerrada.

## Testes

- `src/services/campanhaService.test.js`: lista do doador e do hemocentro, detalhes, criar, editar,
  excluir e permissões (outro hemocentro e doador não editam nem excluem).
- `src/utils/campanhas.test.js`: status, prioridade, prazo, ordem, filtro, quem vê o quê.
- `src/utils/validacoes.test.js`: regras do formulário de campanha.
