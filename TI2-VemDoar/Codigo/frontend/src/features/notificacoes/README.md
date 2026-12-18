# features/notificacoes

Gabriel Mota Valério · Sprint 3 · artefato 2: **Notificações e lembretes**
(RF-01, RF-11, RF-13, RNF-01).

## O que tem aqui

| Arquivo | O que faz |
|---|---|
| `pages/NotificacoesPage.jsx` | Tela `/notificacoes` (só doador): lista, "Marcar todas como lidas" e "Vou comparecer" |
| `components/SinoNotificacoes.jsx` | Sino do menu com o número de não lidas (só doador) |
| `components/CartaoNotificacao.jsx` | Um item da lista, com os botões do seu tipo |
| `components/SeloPresenca.css` | Selo "Presença confirmada" na tabela de agendados do hemocentro |
| `useNotificacoes.js` | Busca as notificações ao abrir e a cada 30 segundos (RNF-01) |

Regras em `utils/notificacoes.js` (funções puras, com testes) e leitura/gravação em
`services/notificacaoService.js`. O "Vou comparecer" é `agendamentoService.confirmarPresenca`.

## Tipos de notificação

| Tipo | Quando aparece | Botões |
|---|---|---|
| `LEMBRETE_AGENDAMENTO` | 24 h antes do horário de um agendamento PENDENTE ou CONFIRMADO | Vou comparecer · Ver agendamento |
| `CAMPANHA_URGENTE` | Campanha ativa crítica ou alta que aceita o tipo do doador, a até 20 km. Sem localização: só as críticas. Não aparece para quem já tem agendamento em aberto ou ainda não pode doar | Ver campanha |
| `PROXIMA_DOACAO` | Nos 10 dias antes de poder doar de novo | — |
| `PODE_DOAR` | Depois dessa data, se não houver agendamento em aberto | Ver campanhas |

## Decisões

- **Não existe coleção de notificações.** Tudo é calculado na hora a partir de agendamentos,
  campanhas e da última doação concluída, então nada fica desatualizado. O único dado salvo é
  `doadores.notificacoesLidasEm`; lida = criada até essa hora.
- **Localização sem perguntar.** O sino aparece em todas as telas, então só usa a posição se o
  doador já deu permissão (por exemplo, na lista de campanhas).
- **Sem servidor próprio**, nada chega com o app fechado: e-mail e push ficam fora do escopo.
- **Próxima doação.** `calcularProximaDoacao` usa a `proximaDataElegivel` do `utils/proximaDoacao.js`
  (artefato 4, Henrique): 60 ou 90 dias e o limite anual, a mesma data de Meus agendamentos.

## Como testar à mão (banco em memória)

1. Entre como `maria.souza@email.com` / `doadora123`: o seed tem um agendamento dela amanhã às
   09:00, então o sino mostra 1 e a tela mostra o lembrete.
2. "Vou comparecer" → "Presença confirmada". "Marcar todas como lidas" zera o sino; sair e entrar
   de novo mantém zerado.
3. Saia e entre como `contato@hemocentrobh.org` / `hemocentro123`, abra a campanha "Estoque de O−"
   → Lista de agendados: a linha da Maria mostra "Presença confirmada".
4. Para ver a campanha urgente: como Maria, cancele o agendamento em "Agendamentos"; a campanha
   crítica de O− aparece no sino.
