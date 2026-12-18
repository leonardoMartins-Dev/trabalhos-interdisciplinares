# painel

Painel do hemocentro: o que o hemocentro vê ao entrar. Resumo do dia, funil de mobilização de cada campanha e a tabela das campanhas com os números.

**Responsável na Sprint 3:**

| Artefato | Membro | Tipo | Onde está |
|---|---|---|---|
| Painel do hemocentro (RF-09, RF-12, RNF-05) | Gabriel Sousa Aguiar | AI | `pages/PainelHemocentroPage.jsx` · `carregarPainel`, `resumirDia`, `funilDaCampanha`, `listarCampanhasComNumeros` · `registrarInteracao` |

## Telas e rotas

| Rota | Tela | Quem entra |
|---|---|---|
| `/inicio` | Painel. O doador continua vendo a página provisória (até o Início do Igor ficar pronto); quem escolhe é `pages/InicioPorPerfil.jsx` | hemocentro |
| `/campanhas/:id/agendados` | Destino do clique em cada linha da tabela (tela da Sprint 2) | hemocentro dono |
| `/campanhas/nova` | Destino do botão **Criar campanha** | só hemocentro |

## O que tem nesta pasta

```
painel/
├── pages/
│   └── PainelHemocentroPage.jsx   busca tudo a cada 30 s e monta a tela
└── components/
    ├── ResumoPainel.jsx           4 cartões: agendados hoje, esperando confirmação, doações no mês, horários livres
    ├── FunilCampanha.jsx          seletor da campanha + 4 etapas com a % em relação à anterior
    ├── IndicadorAtualizacao.jsx   "Atualizado há 12 segundos" e o aviso de falha
    └── TabelaCampanhasPainel.jsx  tabela (cartões no celular); a linha abre os agendados
```

Regras que não desenham nada (fáceis de testar) ficam fora daqui:

- `src/services/painelService.js`: só lê. Permissão (só o hemocentro dono vê os números) e a busca no banco.
- `src/utils/painel.js`: contagens do resumo e do funil, porcentagens, largura das barras, "atualizado há...".
- `src/services/campanhaService.js` → `registrarInteracao`: grava a visualização e o interesse do doador.

## Como os números nascem

1. O doador abre os detalhes da campanha (`DetalheCampanhaPage`) → `VISUALIZACAO`.
2. O doador abre a tela de agendar (`AgendarDoacaoPage`) → `INTERESSE`. O botão "Tenho interesse" do Início (Igor) chama a mesma função.
3. As duas gravações são em segundo plano: se falharem, o doador não percebe.
4. O painel conta as interações e os agendamentos da campanha. **Nada do que aparece é salvo.**

Uma interação por doador, campanha, tipo e dia. Os números do funil são interações, e não doadores diferentes: quem volta em outro dia conta de novo.

## Atualização automática (RNF-05)

- Busca de novo a cada 30 segundos, sem recarregar a página.
- Aba escondida não busca; ao voltar para a aba, busca na hora.
- Se uma atualização falhar, os números de antes ficam na tela com o aviso e o botão "Atualizar agora".

## Decisões a registrar

- **Doações no mês** usa o dia marcado do agendamento `CONCLUIDO`, porque o agendamento não guarda a hora em que foi concluído.
- **Agendamentos do funil** são todos os que não foram cancelados (pendentes, confirmados e concluídos), os mesmos da lista de agendados.
- **Dados do painel:** coleção `interacoesCampanha` (`Documentacao/EstruturaDeDados.md`, seção 15).

## Para o MongoDB (Leonardo)

- `acl.json`: regras `doadorRegistraInteracao`, `doadorLeSuasInteracoes` e `hemocentroLeInteracoes`.
- `configurar-mongo.mjs`: índice único `campanhaId + doadorId + tipo + dia`.
- O ACL só separa por perfil. Quem impede um hemocentro de ver os números de outro é a `painelService`.
