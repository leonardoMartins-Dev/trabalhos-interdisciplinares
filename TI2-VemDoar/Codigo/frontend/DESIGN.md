---
name: VemDoar
description: Plataforma que conecta doadores de sangue e hemocentros pela necessidade real de cada momento.
colors:
  sangue: "#c4302b"
  sangue-escuro: "#a32520"
  sangue-profundo: "#7a1a16"
  sangue-claro: "#fbedeb"
  sangue-selecao: "#f6cfca"
  sobre-sangue: "#ffffff"
  sobre-sangue-suave: "#fbe4e1"
  tinta: "#241918"
  tinta-suave: "#6b5c59"
  placeholder: "#7a6b68"
  borda-campo: "#8a7976"
  linha: "#e9dfdd"
  trilho: "#f5efee"
  fundo: "#ffffff"
  erro: "#b42318"
  erro-fundo: "#fff6f5"
  sucesso: "#1d6b45"
  sucesso-fundo: "#e8f3ec"
typography:
  display:
    fontFamily: "Schibsted Grotesk Variable, Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 1.1rem + 2.9vw, 3.875rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Schibsted Grotesk Variable, Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 750
    lineHeight: 1.15
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Schibsted Grotesk Variable, Schibsted Grotesk, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Figtree Variable, Figtree, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Figtree Variable, Figtree, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
  caption:
    fontFamily: "Figtree Variable, Figtree, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: "8px"
  md: "10px"
  lg: "14px"
  xl: "18px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
  "10": "40px"
  "12": "48px"
components:
  button-primary:
    backgroundColor: "{colors.sangue}"
    textColor: "{colors.sobre-sangue}"
    rounded: "{rounded.lg}"
    padding: "0 24px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.sangue-escuro}"
    textColor: "{colors.sobre-sangue}"
  button-secondary:
    backgroundColor: "{colors.fundo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
  input:
    backgroundColor: "{colors.fundo}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "48px"
  input-error:
    backgroundColor: "{colors.erro-fundo}"
    textColor: "{colors.tinta}"
  tab-active:
    backgroundColor: "{colors.fundo}"
    textColor: "{colors.sangue}"
    rounded: "{rounded.md}"
    height: "40px"
  chip-blood-type-selected:
    backgroundColor: "{colors.sangue}"
    textColor: "{colors.sobre-sangue}"
    rounded: "{rounded.md}"
    height: "46px"
---

# Design System: VemDoar

## Overview

**Creative North Star: "A Carteirinha do Doador"**

O VemDoar se veste como os objetos que um doador conhece: a bolsa identificada pelo tipo sanguíneo, o carimbo, a carteirinha que o hemocentro entrega. O vermelho-sangue ocupa regiões inteiras (o painel das telas de acesso), nunca aparece como detalhe espalhado. O resto da interface é branco, com uma tinta escura puxada para o vermelho, para quem precisa preencher um formulário rápido no celular.

A densidade é de ferramenta, não de cartaz: rótulos sempre visíveis, campos altos (48px), erros com ícone e texto. A personalidade aparece em um lugar só: o cartão do doador, que se monta ao vivo enquanto a pessoa se cadastra.

**Key Characteristics:**
- Vermelho em campo inteiro (painel), branco no trabalho (formulário).
- Neutros quentes, nunca cinza puro.
- Tipo sanguíneo tratado como dado de primeira classe: matriz ABO × Rh, carimbo.
- Uma assinatura por tela; o resto fica quieto.

## Colors

Uma cor de marca saturada e neutros quentes derivados dela.

### Primary
- **Vermelho-sangue** (sangue): fundo do painel de marca, botão principal, aba ativa, tipo sanguíneo escolhido, carimbo. Texto branco sobre ele tem contraste 5.5:1.
- **Sangue escuro** (sangue-escuro): hover do botão principal e links de texto (7.4:1 no branco).
- **Sangue profundo** (sangue-profundo): hover de links e sombra do cartão sobre o painel.
- **Sangue claro / seleção** (sangue-claro, sangue-selecao): seleção de texto e fundos suaves.

### Neutral
- **Tinta** (tinta): todo texto principal e o anel de foco (17:1).
- **Tinta suave** (tinta-suave): textos de apoio, dicas, abas inativas.
- **Placeholder** (placeholder): exemplos dentro dos campos (5.1:1, passa AA).
- **Borda de campo** (borda-campo): contorno de inputs e chips (4.1:1, passa o mínimo de 3:1 para bordas).
- **Linha / Trilho** (linha, trilho): divisórias e o trilho das abas.
- **Sobre sangue suave** (sobre-sangue-suave): textos secundários no painel vermelho (4.5:1).

### Named Rules
**The Campo Inteiro Rule.** O vermelho-sangue ocupa regiões inteiras ou marca a única ação principal. Nada de vermelho decorativo espalhado.
**The Erro Não É Só Cor Rule.** Como a marca é vermelha, todo erro leva ícone + texto, e o campo muda de fundo. Cor sozinha nunca comunica erro.

## Typography

**Display Font:** Schibsted Grotesk (com system-ui)
**Body Font:** Figtree (com system-ui)

**Character:** Schibsted é uma grotesca de jornal, firme e um pouco apertada nos títulos. Figtree é amigável e muito legível em tamanhos pequenos de formulário. As duas são servidas pelo próprio projeto (@fontsource), sem depender do Google Fonts.

### Hierarchy
- **Display** (800, clamp 40–62px, 1.0): manchete do painel de marca. Uma por tela.
- **Headline** (750, 30px, 1.15): título da página/formulário.
- **Title** (700, 22px): títulos de diálogo e nome no cartão.
- **Body** (400, 16px, 1.5): texto corrido e valor dos campos (16px evita zoom no iPhone).
- **Label** (600, 14px): rótulos de campo e abas.
- **Caption** (400, 13px): dicas e mensagens de erro embaixo dos campos.

### Named Rules
**The Números Alinhados Rule.** CPF, datas e contadores usam `font-variant-numeric: tabular-nums`.

## Layout

Telas de acesso: duas colunas (painel 42% / formulário 58%) acima de 960px; o painel fica fixo (sticky, 100dvh) e o formulário rola. A coluna do formulário tem no máximo 30rem. Abaixo de 960px o painel vira uma faixa compacta no topo (logo + manchete) e o formulário vem logo abaixo, com margens laterais de 16px. Campos curtos ficam em pares (CPF + data, senha + confirmação) até 368px de largura. Ritmo de espaço em múltiplos de 4px; 20px entre campos, 24px entre blocos.

## Elevation & Depth

Interface plana no trabalho, com profundidade só onde existe objeto: o cartão do doador e os diálogos.

### Shadow Vocabulary
- **Cartão sobre o painel** (`0 28px 48px -20px rgb(58 8 6 / .55), 0 4px 10px -2px rgb(58 8 6 / .3)`): só sobre o vermelho.
- **Cartão sobre fundo claro** (`0 16px 32px -18px rgb(58 8 6 / .35), 0 1px 3px rgb(58 8 6 / .12)`).
- **Aba ativa** (`0 1px 2px rgb(36 25 24 / .12), 0 2px 8px rgb(36 25 24 / .06)`).
- **Diálogo** (`0 24px 64px -12px rgb(36 25 24 / .35)`).

## Shapes

Cantos suaves e consistentes: 10px em campos e chips, 14px em botões e trilho de abas, 18px em cartão e diálogos. O carimbo do tipo sanguíneo é o único elemento inclinado (−6°); o cartão no painel inclina −3°.

## Components

### Buttons
- **Shape:** cantos de 14px, altura 52px no principal.
- **Primary:** fundo vermelho-sangue, texto branco 600; hover em sangue escuro; pressionado desce 1px; carregando mostra um indicador girando e o texto muda ("Criando sua conta…").
- **Secondary:** fundo branco, borda linha, 44px (ex.: "Sair").
- **Link:** texto sangue escuro sublinhado (ex.: Termos de Uso).

### Chips (tipo sanguíneo)
- **Style:** matriz 4 × 2 (Rh+ em cima, Rh− embaixo) e "Não sei" ocupando as duas linhas. São botões de rádio: as setas do teclado navegam.
- **State:** escolhido = fundo vermelho-sangue e texto branco; hover = trilho.

### Inputs / Fields
- **Style:** borda 1px borda-campo, fundo branco, 48px, rótulo sempre visível em cima.
- **Focus:** borda tinta + anel de 1px e halo suave (sem vermelho, para não parecer erro).
- **Error:** borda e texto erro, fundo erro-fundo, mensagem com ícone embaixo.

### Navigation
- **Abas Cadastro/Login:** controle segmentado sobre o trilho; a aba ativa é branca, com texto vermelho e sombra de aba.

### Cartão do doador (componente assinatura)
Proporção de carteirinha (1.586), branco, com marca, nome em Schibsted, carimbo do tipo sanguíneo e linha com Nível / Doações / Tipo. Na prévia do cadastro, se preenche ao vivo e o carimbo "bate" (anima) a cada tipo escolhido.

## Do's and Don'ts

### Do:
- **Do** usar as variáveis de `src/styles/tokens.css` em vez de repetir valores.
- **Do** manter rótulos visíveis e mensagens de erro que digam o problema e como resolver.
- **Do** respeitar `prefers-reduced-motion` (já tratado em base.css).

### Don't:
- **Don't** colocar o vermelho-sangue como enfeite em bordas, ícones soltos ou fundos de cards.
- **Don't** usar cinza puro: os neutros são puxados para o vermelho.
- **Don't** inventar números de impacto ou parceiros (ex.: "mais de 50 hemocentros") sem fonte real.
