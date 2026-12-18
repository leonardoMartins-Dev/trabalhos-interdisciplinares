# MongoDB e RESTHeart no VemDoar

Este guia configura o banco real para desenvolvimento local. No Windows, use PowerShell; no Mac,
use Terminal. Instale Docker Desktop e Node.js 20.19+ ou 22.12+, clone/abra o projeto e siga os mesmos comandos.

## O que é o RESTHeart

O RESTHeart fica entre o React e o MongoDB. Ele transforma as coleções em endereços HTTP, sem
precisar criar um servidor próprio para o VemDoar.

```text
React (localhost:5173) → RESTHeart (localhost:8080) → MongoDB (localhost:27017)
```

Exemplos de pedidos usados pela aplicação:

```http
GET    /doadores?filter={"email":"maria@email.com"}
POST   /doadores
PATCH  /doadores/65f1a2b3c4e5f6a7b8c9d005
DELETE /doadores/65f1a2b3c4e5f6a7b8c9d005
```

## Iniciar

```sh
cd Codigo/restheart
docker compose up -d
```

Aguarde os serviços iniciarem. Em outro terminal:

```sh
cd Codigo/frontend
npm install
npm run mongo:configurar
```

O script espera o `/ping`, cria as coleções e índices, aplica as permissões e carrega os dados e as
contas de teste quando `doadores` está vazio. Para limpar os dados e recriar a configuração:

```sh
npm run mongo:reiniciar
```

`npm run seed:mongo` faz o mesmo (é o nome usado no planejamento da Sprint 3). As datas dos dados de
exemplo são contadas a partir do dia em que o comando roda, como no `seed.js`.

Crie `Codigo/frontend/.env` copiando `.env.example` e defina:

```env
VITE_FONTE_DADOS=restheart
VITE_RESTHEART_URL=http://localhost:8080
```

Depois inicie o app:

```sh
npm run dev
```

O padrão continua sendo `VITE_FONTE_DADOS=memoria`; os testes automáticos usam sempre esse banco.

## Contas de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Doador Carlos | `carlos.silva@email.com` | `doador123` |
| Doadora Maria | `maria.souza@email.com` | `doadora123` |
| Hemocentro BH | `contato@hemocentrobh.org` | `hemocentro123` |
| Hemocentro Contagem | `contato@hemocentrocontagem.org` | `hemocentro123` |

## Permissões aplicadas

| `docker-compose.yml` | Subir MongoDB + RESTHeart com um comando (se a equipe usar Docker) |
| `setup.sh` | Criar as coleções e os índices únicos (comandos abaixo) |
| `seed/*.json` | Dados de exemplo de cada coleção (hoje estão em `frontend/src/services/db/seed.js`) |
| `acl.json` | Permissões: o que doador, hemocentro e visitante podem fazer |
| `restheart.yml` | Ajustes de configuração (se precisar mudar algum padrão) |

| `visitanteCriaConta` | Visitantes podem criar somente uma conta com papel doador ou hemocentro. |
| `doadorLePublico` | Doadores leem campanhas, hemocentros, horários e agendamentos, sem e-mail ou CNPJ dos hemocentros. |
| `doadorLeSeuCadastro` | Doadores leem apenas o próprio cadastro. |
| `doadorCriaSeuCadastro` | Doadores criam o próprio perfil com e-mail imposto pelo login. |
| `doadorAlteraSeuCadastro` | Doadores atualizam apenas nome, telefone, peso, tipo sanguíneo, sexo e leitura de notificações do próprio perfil. |
| `doadorCriaAgendamento` | Doadores criam agendamentos pendentes vinculados ao próprio perfil. |
| `doadorAlteraSeuAgendamento` | Doadores cancelam ou confirmam presença nos próprios agendamentos. |
| `doadorPreTriagem` | Doadores leem e gravam somente as próprias pré-triagens. |
| `hemocentroLe` | Hemocentros leem campanhas, unidades, horários e agendamentos. |
| `doadorRegistraInteracao` | Doadores gravam visualização ou interesse em campanhas, sempre em nome do próprio perfil (`doadorId` imposto pelo login). |
| `doadorLeSuasInteracoes` | Doadores leem somente as próprias interações (a service confere se já gravou hoje). |
| `hemocentroLe` | Hemocentros leem campanhas, unidades, horários e agendamentos. |
| `hemocentroLeInteracoes` | Hemocentros leem as interações das campanhas (painel). A separação por campanha é da `painelService`: o ACL só separa por perfil. |
| `hemocentroLeDoadores` | Hemocentros leem doadores sem CPF, e-mail ou nascimento. |
| `hemocentroSomaDoacao` | Hemocentros atualizam apenas total de doações e rank dos doadores. |
| `hemocentroCriaSeuCadastro` | Hemocentros criam o próprio perfil com e-mail imposto pelo login. |
| `hemocentroAlteraSeuCadastro` | Hemocentros alteram seus dados institucionais e equipe. |
| `hemocentroCriaCampanha` | Hemocentros criam campanhas vinculadas ao próprio perfil. |
| `hemocentroAlteraSuasCampanhas` | Hemocentros alteram ou apagam somente as próprias campanhas. |
| `hemocentroCriaHorario` | Hemocentros criam horários vinculados ao próprio perfil. |
| `hemocentroRemoveSeuHorario` | Hemocentros removem apenas os próprios horários. |
| `hemocentroAlteraAgendamento` | Hemocentros atualizam o status dos agendamentos. |


## Comportamento e cuidados

O login confere a senha primeiro em `GET /campanhas` e então solicita o JWT em `/token`. Isso é
necessário porque falhas de `/token` não entram no bloqueio de tentativas do RESTHeart. Após cinco
erros em dez segundos, o servidor bloqueia pedidos comuns por dez segundos.

Sair apaga o token do navegador e solicita `DELETE /token`, mas o JWT continua válido até expirar.
O app mantém a sessão no `sessionStorage`; ao expirar, a pessoa volta ao login com um aviso.

Visitantes sem sessão não podem ler coleções. `/users` e `/acl` ficam restritas ao administrador.

O RESTHeart de desenvolvimento usa `admin:secret`. Troque essa credencial e a chave JWT antes de
publicar. Nunca coloque credenciais administrativas em variáveis `VITE_`, pois elas são enviadas ao
navegador.

## Roteiro de teste com o MongoDB ligado

Antes de começar: `docker compose up -d`, `npm run seed:mongo` e `npm run dev` com
`VITE_FONTE_DADOS=restheart`. Cada passo confere um critério de aceite da Sprint 3.

1. **F5 não perde nada.** Cadastre um doador novo com tipo A+, entre, preencha o telefone no Perfil
   e agende na campanha "Estoque regular de A+ e O+". Aperte F5 em Meus agendamentos: a pessoa
   continua logada e o agendamento continua lá, como Pendente.
2. **Dois navegadores veem o mesmo dado.** Abra uma janela anônima e entre como
   `maria.souza@email.com`. Na mesma campanha, o horário escolhido no passo 1 aparece riscado.
   Entre como `contato@hemocentrocontagem.org` em outra janela anônima, abra os agendados da
   campanha e confirme o agendamento: o doador do passo 1 aperta F5 e vê "Confirmado".
3. **E-mail repetido é barrado pelo banco.** Tente cadastrar outro doador com
   `carlos.silva@email.com`: aparece "Este e-mail já tem uma conta" e, no DevTools (aba Rede), o
   `POST /users` responde 409. Com um e-mail novo e o CPF `529.982.247-25`, a mensagem aparece
   embaixo do CPF.
4. **Um hemocentro não altera a campanha de outro, nem pela API.** Peça um token como Contagem e
   tente mudar uma campanha do Hemocentro BH:

   ```sh
   curl -X POST -u contato@hemocentrocontagem.org:hemocentro123 http://localhost:8080/token
   # copie o access_token da resposta e use no lugar de TOKEN
   curl -i -X PATCH -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" \
     -d '{"nomeCampanha":"invadida"}' http://localhost:8080/campanhas/65f1a2b3c4e5f6a7b8c9d003
   ```

   O RESTHeart responde 404: a permissão filtra as campanhas de outros hemocentros, então para
   Contagem essa campanha "não existe". Confira com
   `curl -u admin:secret http://localhost:8080/campanhas/65f1a2b3c4e5f6a7b8c9d003`: o nome continua
   "Estoque de O− em nível crítico".
5. **Nenhuma senha nos perfis.** Rode `docker compose exec mongodb mongosh restheart` e depois
   `db.doadores.findOne()` e `db.hemocentros.findOne()`: não há campo de senha. Em
   `db.users.find({}, { password: 1 })`, cada senha começa com `$2`, o hash bcrypt. Pela API, o
   RESTHeart nem devolve esse campo, nem para o admin.

Mais dois comportamentos para conferir:

- **Sessão expirada:** no DevTools, aba Aplicativo → Armazenamento de sessão, troque uma letra de
  `vemdoar.sessao.token` e aperte F5. Ao abrir qualquer tela, o app volta ao login com "Sua sessão
  expirou." e, depois de entrar, abre a tela em que você estava.
- **Servidor fora do ar:** rode `docker compose stop restheart` com o app aberto e navegue: as telas
  mostram o erro com "Tentar de novo". `docker compose start restheart` e "Tentar de novo" carregam
  os dados de novo.


## Ver os dados

Com o Docker ligado, consulte a API ou abra o shell do MongoDB:

```sh
curl -u admin:secret http://localhost:8080/doadores
docker compose exec mongodb mongosh restheart
```

## Desligar

Na pasta `Codigo/restheart`, estes comandos param os serviços:

```sh
docker compose down
```

`docker compose down` mantém os dados nos volumes. Para apagar os dados junto com os volumes,
use `docker compose down -v`.

## Problemas comuns

- **Docker Desktop está fechado:** abra o Docker Desktop e aguarde ficar pronto antes do compose.
- **A porta 8080 ou 27017 está ocupada:** feche o serviço que está usando a porta ou configure outra.
- **O script diz que RESTHeart não respondeu:** confira o Docker e os logs com `docker compose logs`.
- **Bloqueio de tentativas:** depois de cinco senhas erradas em dez segundos, o RESTHeart bloqueia
  por cerca de dez segundos todos os pedidos originados pelo mesmo computador (IP). Isso inclui
  outras contas e até os pedidos do administrador. Aguarde esses segundos e tente novamente.
- **O login expirou depois de 60 minutos:** entre novamente; o JWT tem validade de uma hora.
- **Alterei o .env e nada mudou:** pare e inicie `npm run dev` novamente para o Vite ler a configuração.
