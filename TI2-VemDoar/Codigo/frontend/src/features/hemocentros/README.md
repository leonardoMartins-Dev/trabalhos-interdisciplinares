# hemocentros

**Responsável na Sprint 1:** João Pedro Oliveira (Registrar Hemocentro, CI). **Status: feito.**

Telas: `/hemocentro/cadastro` e `/hemocentro/login`. Conta de teste:
`contato@hemocentrobh.org` / `hemocentro123` (há um segundo hemocentro, `contato@hemocentrocontagem.org`,
com a mesma senha, para testar que um não mexe nas campanhas do outro).

![Cadastro do hemocentro com nome, CNPJ, e-mail institucional, endereço e senha](../../../../../Documentacao/Sprints/sprint1/imagens/03-cadastro-hemocentro.png)

## O que tem nesta pasta

```
hemocentros/
├── components/   CadastroHemocentroForm (nome, CNPJ, e-mail, endereço, senha)
│                 FormularioHorarios, ListaHorariosDoDia, RemoverHorarioDialog (Sprint 2, Gabriel Mota)
└── pages/        AcessoHemocentroPage: abas Cadastro / Login do hemocentro
                  HorariosPage: horários de atendimento (Sprint 2, Gabriel Mota)
```

Lógica de dados em `src/services/hemocentroService.js` (modelo em `src/services/README.md`).

## Dados: coleção `hemocentros`

Documentação + os campos do seu planejamento (`cnpj`, `email`, `senhaHash`):

```json
{
  "_id": "65f1a2b3c4e5f6a7b8c9d006",
  "nome": "Hemocentro Regional de BH",
  "cnpj": "12345678000190",
  "email": "contato@hemocentro.org",
  "senhaHash": "$2b$10$...",
  "endereco": "Rua Francisco Sales, 1111 - Centro, Belo Horizonte - MG",
  "telefone": null,
  "localColeta": null,
  "funcionarios": []
}
```

## Como funciona

- **Login:** `<LoginForm perfil={PERFIL.HEMOCENTRO} />`; o `authService` busca o hemocentro com
  `buscarHemocentroPorEmail` e confere o hash bcrypt, igual ao doador.
- **CNPJ:** aceita o formato numérico e o alfanumérico novo (`cnpjValido` e `formatarCnpj` em `utils/`).
- **Telefone e local de coleta** ficam `null` no cadastro e são completados depois (tela de Perfil,
  próximas sprints). O local de coleta aparece na tela de criar campanha.
- Testes: `src/services/hemocentroService.test.js`.
