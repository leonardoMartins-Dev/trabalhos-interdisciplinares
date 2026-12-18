# VemDoar: frontend

Aplicação React + Vite do VemDoar. A explicação completa (estrutura, quem faz o quê, padrão de
dados, como ligar o MongoDB) está em [`../README.md`](../README.md).

```bash
npm install
cp .env.example .env   # opcional
npm run dev            # http://localhost:5173
```

Contas de teste (já existem quando a aplicação abre):

| Perfil | Onde entrar | E-mail | Senha |
|---|---|---|---|
| Doador | `/login` | `carlos.silva@email.com` | `doador123` |
| Hemocentro | `/hemocentro/login` | `contato@hemocentrobh.org` | `hemocentro123` |
| Outro hemocentro | `/hemocentro/login` | `contato@hemocentrocontagem.org` | `hemocentro123` |

Molde visual de todas as telas (Igor): `npm run dev` e abra http://localhost:5173/preview/telas.html

| Comando | O que faz |
|---|---|
| `npm run dev` | Modo desenvolvimento |
| `npm test` | Testes automáticos (Vitest) |
| `npm run lint` | Lint (oxlint) |
| `npm run build` / `npm run preview` | Versão final |

Leituras importantes:
- [`src/services/README.md`](src/services/README.md): camada de dados e troca pelo MongoDB
- [`DESIGN.md`](DESIGN.md): cores, fontes e componentes
- `src/features/*/README.md`: o que entra na pasta de cada membro
