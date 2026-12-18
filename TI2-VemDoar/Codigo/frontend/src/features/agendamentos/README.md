# Agendamentos

**Responsável:** Leonardo Martins Macedo · **Sprint 2, artefato 1:** agendar doação.

## Rotas

- `/campanhas/:id/agendar`: doador escolhe um dia e horário aberto pelo hemocentro e confirma o envio. A escolha fica em `?dia=AAAA-MM-DD&horario=id` para sobreviver à ida ao Perfil.
- `/perfil` (artefato 6): recebe `state.voltarPara` da janela de confirmação e mostra o link "Voltar para o agendamento".
- `/agendamentos` (artefato 4, Henrique): Meus agendamentos. Depois de confirmar, o doador chega aqui com o aviso "Agendamento enviado" (`state.aviso = "agendado"`).
- `/pre-triagem` (artefato 5): o botão "Fazer pré-triagem" do cartão "Antes de agendar" leva para lá.

## Onde cada artefato continua

- Artefato 1: `pages/AgendarDoacaoPage.jsx`, seletores e `ConfirmarAgendamentoDialog.jsx`; regras de datas em `utils/agendamentos.js`; persistência e validações em `services/agendamentoService.js`.
- Artefato 2 (Gabriel Mota): `services/horarioService.js` e telas em `features/hemocentros`.
- Artefato 3 (Gabriel Aguiar): confirmação, cancelamento e conclusão pelo hemocentro, usando `agendamentoService.js`.
- Artefato 4 (Henrique): `pages/MeusAgendamentosPage.jsx` com `ProximoAgendamento`, `OrientacoesDia`, `HistoricoAgendamentos`, `SeloSituacao` e `CancelarMeuAgendamentoDialog`; regras puras em `utils/meusAgendamentos.js` (próximo × histórico, cancelar só até o horário); `listarAgendamentosDoDoador` e `cancelarAgendamento` em `services/agendamentoService.js`. O doador só cancela PENDENTE ou CONFIRMADO, e só até o horário marcado; o horário volta a ficar livre sozinho.
- Artefato 4, Sprint 3 (Henrique, depois da doação): `MeusAgendamentosPage` ganhou `ImpactoDoacao` (impacto da última doação concluída), `CaixaProximaDoacao` (a partir de quando pode doar e quantas doações ainda cabem em 12 meses) e `NivelDoador` (nível e atalho para `/conquistas`). Os dados vêm de `obterImpactoDoDoador` (`services/impactoService.js`), calculados dos agendamentos concluídos: nada disso é salvo. Sem agendamento em aberto, quem já doou vê o impacto no lugar do convite vazio; as orientações de "No dia da doação" só aparecem com agendamento em aberto.
- **Impacto, "mesmo tipo" e o ACL:** o planejamento pedia doações do mesmo tipo sanguíneo no hemocentro no mês. O doador só lê o próprio cadastro (`acl.json`), então o tipo dos outros doadores não chega ao navegador. O número mostrado é: doações concluídas no mesmo hemocentro, de qualquer tipo, no mês da última doação ("Doações neste hemocentro neste mês"); decisão do Henrique, que não depende de mudar o ACL.
- **Quando pode doar (`utils/proximaDoacao.js`):** `proximaDataElegivel(datas, sexo)` devolve "AAAA-MM-DD" (ou null se nunca doou) e `doacoesRestantesNoAno(datas, sexo, agora)` quantas ainda cabem. 60 dias e 4 por ano para homens; 90 dias e 3 por ano para mulheres e para quem não informou o sexo. Usada também pelo Início e pelas notificações.
- Artefato 5 (João Pedro): pré-triagem e rota `/pre-triagem`, em `features/quiz`.
- Artefato 6 (Igor): Perfil e rota `/perfil`.
- Artefato 2 da Sprint 3 (Gabriel Mota): `/notificacoes`, sino no menu, leitura persistente,
  lembretes de agendamento, campanhas urgentes e aviso de próxima doação; a confirmação de
  presença é gravada pelo `agendamentoService` e aparece nesta tabela para o hemocentro.
