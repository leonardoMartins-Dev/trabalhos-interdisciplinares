# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React 19 + Vite 8 (JavaScript), React Router 7, oxlint, Vitest. Dados em memória na Sprint 1; depois RESTHeart v9 sobre MongoDB. Definido pela disciplina (TI2 – PUC Minas) e confirmado pelo usuário.

## Users

- **Doadores de 16 a 69 anos**, atuais ou interessados. Três perfis (Documentação do projeto): quem se mobiliza em urgências mas tem pouco tempo; quem nunca doou e se sente inseguro por não conhecer o processo; o doador recorrente.
- **Hemocentros** e seus funcionários/enfermeiros, que divulgam campanhas por tipo sanguíneo e confirmam agendamentos.
- Secundário: familiares e amigos de pacientes procurando doadores.

## Product Purpose

VemDoar conecta hemocentros e doadores a partir da necessidade real de cada momento (campanhas por tipo sanguíneo e local), facilitando a mobilização e a regularidade das doações. Sucesso = mais doadores cadastrados, agendando e voltando a doar.

## Positioning

Comunicação direta entre um hemocentro específico e o doador que pode ajudar agora (tipo sanguíneo + localização), em vez de campanhas genéricas; com gamificação (rank do doador) para estimular a regularidade.

## Operating Context

- Trabalho acadêmico (Trabalho Interdisciplinar 2, ICEI PUC Minas, equipe 6 "O.K"), organizado em sprints (Scrum + Kanban).
- Cada membro implementa artefatos específicos; ver `Codigo/README.md` para a divisão.
- Wireframes no Figma da equipe (fonte visual de referência).

## Capabilities and Constraints

- Enums da Documentação de Estrutura de Dados (ex.: `O_POSITIVO`, `INICIANTE`) são o padrão de dados.
- Coleções: `doadores`, `hemocentros`, `campanhas`, `agendamentos`.
- Doador novo começa com `rank: "INICIANTE"` e `qtdDoacoes: 0`; `telefone` e `pesoMenor50kg` ficam `null` até a tela de Perfil.
- Senha nunca é guardada em texto puro (bcrypt em `senhaHash`).
- Login do hemocentro: preparado na arquitetura, ainda não funcional (Sprint 1 só doador).

## Brand Commitments

- Nome: **VemDoar**. Marca: gota de sangue branca dentro de um círculo vermelho.
- Vermelho-sangue como cor de marca; painel vermelho com a frase "Conectando esperança e salvando vidas." nas telas de acesso (Figma da equipe).
- Linguagem em português do Brasil, acolhedora e sem termos médicos sem explicação (RNF-03).

## Evidence on Hand

- Documentação do projeto em `Documentacao/` (problema, personas, requisitos).
- Wireframes das telas no planejamento da Sprint 1 (PDF) e no Figma da equipe.
- Não existem números reais de parceiros, hemocentros ou usuários: não inventar ("mais de 50 hemocentros" do wireframe não é um fato).

## Product Principles

1. Poucos passos: cadastro e agendamento concluíveis rápido, sem leitura extensa (RNF-02).
2. Clareza para quem nunca doou: explicar o porquê de cada exigência (idade, peso, tipo sanguíneo).
3. Dados de saúde são sensíveis: coletar o mínimo e proteger (RNF-07).
4. Mostrar o impacto real da doação, nunca promessas infladas.

## Accessibility & Inclusion

Usável por pessoas sem experiência com o tema (RNF-04): rótulos sempre visíveis, erros com texto (não só cor), navegação por teclado, contraste WCAG AA, funcionamento em celular.
