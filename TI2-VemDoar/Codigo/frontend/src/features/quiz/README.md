# Quiz (pré-triagem)

**Responsável:** João Pedro · **Sprint 2, artefato 5:** pré-triagem do doador.

Questionário educativo para o doador descobrir, antes de agendar, se há algum impedimento para doar. É informativo e **não substitui a triagem clínica** do hemocentro. A linguagem evita termos médicos sem explicação (RNF-03).

## Rota

- `/pre-triagem` (só doador): 12 perguntas, uma por tela, e depois o resultado. O item "Quiz" do menu e o botão "Fazer pré-triagem" da tela de agendar levam para cá.

## Como o resultado é calculado

- Cada critério fica em uma de três situações: **confere** (✓), **impedimento** (✗) ou **a confirmar no hemocentro** (⚠).
- Só o impedimento torna o resultado `INAPTO`. Sem impedimento, o resultado é `POSSIVELMENTE_APTO`, mesmo que haja itens a confirmar.
- "Não sei" nunca bloqueia: vira "a confirmar".
- Idade: menos de 16 anos é impedimento; 16 e 17 anos precisam da autorização dos responsáveis (a confirmar); na primeira doação o limite é 60 anos; depois dos 69 anos, quem já doa fica a confirmar.

## Privacidade (RNF-07)

As respostas **não são guardadas**. A coleção `preTriagens` salva só `doadorId`, `data` e `resultado`. A única resposta que muda dados é a de peso, que atualiza `pesoMenor50kg` no perfil.

## Onde cada coisa fica

| Arquivo | O que faz |
|---|---|
| `constants/perguntasPreTriagem.js` | As perguntas, as opções, os motivos e os prazos de espera |
| `utils/preTriagem.js` | `avaliarAptidao` (regras e idade) e `resumirCampanhasCompativeis` |
| `services/preTriagemService.js` | Salva o resultado e atualiza o peso do perfil |
| `features/quiz/pages/PreTriagemPage.jsx` | A página: perguntas, resultado e próximo passo |
| `features/quiz/components/` | Progresso, opções, card da pergunta, aviso, resultado e próximo passo |

Para mudar um prazo ou incluir uma pergunta, edite só `constants/perguntasPreTriagem.js`: a avaliação e a tela leem a lista.

## Fontes dos prazos

Os prazos de tatuagem, piercing, caneta para emagrecer, endoscopia, malária e idade seguem a Portaria GM/MS nº 11.685/2026, em vigor desde 30/09/2026. Os de gripe, gestação e amamentação, álcool e sono vêm de material anterior. **Conferir todos no texto oficial (Diário Oficial da União) antes da entrega.**
