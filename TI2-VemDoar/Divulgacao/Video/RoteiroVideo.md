# Roteiro do vídeo de divulgação

**VemDoar** · equipe 6 "O.K" · Trabalho Interdisciplinar 2 · ICEI PUC Minas

Vídeo curto para apresentar o projeto a quem nunca ouviu falar dele: o problema em poucos segundos, o
VemDoar funcionando pelos olhos de uma doadora e de um hemocentro, e um convite no fim.

| | |
|---|---|
| **Duração** | 2 min a 2 min 30 s |
| **Formato** | 1920×1080 (16:9), MP4 |
| **Voz** | Uma pessoa narrando (voz calma, sem pressa). Pode ser gravada à parte e colocada por cima |
| **Imagens** | Gravação da tela do VemDoar com os dados de exemplo, mais títulos simples entre as cenas |
| **Trilha** | Música instrumental leve, baixa durante a narração (bibliotecas gratuitas: YouTube Audio Library, Pixabay Music) |
| **Legendas** | Sim, em português: muita gente assiste sem som |

---

## Antes de gravar

1. **Dados atualizados:** com o MongoDB ligado, rode `npm run seed:mongo` em `Codigo/frontend` no dia da
   gravação. As datas dos dados de exemplo contam a partir de hoje, então a Maria terá um agendamento
   "amanhã" e a campanha de O− estará "crítica".
2. **Sem o "Não sou um robô":** no `Codigo/frontend/.env`, coloque `VITE_RECAPTCHA_ATIVO=false` e reinicie
   o `npm run dev`. Volte para `true` depois.
3. **Navegador limpo:** janela anônima, zoom em 100%, sem favoritos nem extensões à mostra, janela em tela
   cheia (1920×1080). Permita a localização quando o navegador pedir, para aparecerem as distâncias.
4. **Gravador:** OBS Studio (Windows, Mac e Linux) ou QuickTime (Mac: Arquivo › Nova gravação de tela).
   Grave cada cena separada; fica mais fácil refazer só uma.
5. **Mouse devagar:** mova o mouse com calma e pare um segundo antes de cada clique.
6. **Edição:** CapCut, Clipchamp ou DaVinci Resolve (todos gratuitos). Corte as esperas de carregamento.

**Contas usadas:**

| Quem | Onde entrar | E-mail | Senha |
|---|---|---|---|
| Maria (doadora O−) | `/login` | `maria.souza@email.com` | `doadora123` |
| Carlos (doador com 3 doações) | `/login` | `carlos.silva@email.com` | `doador123` |
| Hemocentro de Belo Horizonte | `/hemocentro/login` | `contato@hemocentrobh.org` | `hemocentro123` |

---

## Cenas

Tempo aproximado de cada cena entre parênteses. **Narração** é o que a voz fala; **Tela** é o que aparece.

### Cena 1 · Abertura (0:00 – 0:15)

**Tela:** fundo escuro (`#241918`) com o texto entrando aos poucos, em branco:
"Sangue não se fabrica." → "As plaquetas duram 5 dias." → "Só 40% de quem doa pela primeira vez volta
em até um ano."

**Narração:**
> Sangue não se fabrica, e não dura muito: as plaquetas duram cinco dias. E só quatro em cada dez pessoas
> que doam pela primeira vez voltam em até um ano.

### Cena 2 · Apresentação (0:15 – 0:25)

**Tela:** a tela de boas-vindas do VemDoar (`/`), com a ilustração da doação. Zoom lento no logotipo.

**Narração:**
> O VemDoar conecta quem pode doar com o hemocentro que precisa, na hora certa.

### Cena 3 · A campanha certa (0:25 – 0:45)

**Tela:** login como **Maria**. O Início abre com a campanha crítica de O− em destaque. Passe o mouse
sobre a distância e o prazo. Clique em **"Tenho interesse"** (vira "Interesse registrado").

**Texto na tela:** "A campanha certa para o seu tipo sanguíneo, perto de você."

**Narração:**
> A Maria é O negativo. Assim que entra, ela vê a campanha mais urgente para o tipo dela: a menos de um
> quilômetro, com dois dias de prazo.

### Cena 4 · Tirar as dúvidas (0:45 – 1:05)

**Tela:** clique em **Quiz** no menu. Abra **"Verdade ou mito"**, responda uma pergunta e mostre a
explicação com a fonte. Volte e mostre o card da **pré-triagem** no fim da lista.

**Texto na tela:** "Dúvidas respondidas antes de sair de casa."

**Narração:**
> Antes de ir, ela tira as dúvidas com quizzes rápidos, cada resposta com a explicação e a fonte, e faz a
> pré-triagem para saber se pode doar.

### Cena 5 · Agendar e confirmar (1:05 – 1:30)

**Tela:** volte ao Início, clique em **"Agendar doação"**, mostre a escolha do dia e dos horários livres
(não precisa concluir: a Maria já tem um agendamento). Depois clique no **sino** do menu e mostre o
lembrete "Seu agendamento é amanhã". Clique em **"Vou comparecer"**.

**Texto na tela:** "Agende em poucos toques. Receba o lembrete. Confirme sua presença."

**Narração:**
> Agendar leva poucos toques: dia, horário e pronto. Um dia antes, o VemDoar lembra, e ela confirma que
> vai.

### Cena 6 · O lado do hemocentro (1:30 – 1:50)

**Tela:** saia e entre como **hemocentro de Belo Horizonte**. O painel abre: mostre os cartões do resumo e o
funil da campanha de O−. Abra **Campanhas › Estoque de O− › Agendados** e mostre **"Presença
confirmada"** ao lado do nome da Maria.

**Texto na tela:** "O hemocentro acompanha cada campanha em tempo real."

**Narração:**
> Do outro lado, o hemocentro acompanha quantas pessoas viram a campanha, quantas tiveram interesse e
> quantas agendaram, e já sabe quem confirmou presença.

### Cena 7 · Depois da doação (1:50 – 2:10)

**Tela:** saia e entre como **Carlos**. Abra **Agendamentos**: mostre "Sua doação pode ajudar até 4
pessoas" e a próxima doação. Clique em **Conquistas** no menu e mostre o nível e os selos.

**Texto na tela:** "Veja o seu impacto. Saiba quando doar de novo."

**Narração:**
> E depois da doação vem o retorno: quantas pessoas ela pode ajudar, quando dá para doar de novo e as
> conquistas de quem doa sempre.

### Cena 8 · Encerramento (2:10 – 2:25)

**Tela:** fundo escuro com a ilustração à direita. Texto: **"VemDoar"**, embaixo "Uma doação pode ajudar
até quatro pessoas." e, menor, "Equipe 6 · O.K · Engenharia de Software · PUC Minas".

**Narração:**
> VemDoar. Uma doação pode ajudar até quatro pessoas. Vem doar.

---

## Depois de gravar

- [ ] Conferir se nenhum dado pessoal real aparece (só as contas de exemplo).
- [ ] Legendas sincronizadas com a narração.
- [ ] Volume: narração clara, música baixa por baixo.
- [ ] Exportar em 1080p, MP4.
- [ ] Salvar nesta pasta (`Divulgacao/Video/`) ou, se o arquivo passar de 100 MB, publicar no YouTube
      (como "Não listado") e colocar o link no [README desta pasta](README.md).
