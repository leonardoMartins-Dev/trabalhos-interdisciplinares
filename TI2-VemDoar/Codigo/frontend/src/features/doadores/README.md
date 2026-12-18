# doadores: Cadastro de Usuários (Doador)

**Responsável:** Leonardo Martins (RF 2 – Cadastro de Usuários).

| Cadastro (o cartão se monta ao vivo) | Depois do login |
|---|---|
| ![Cadastro do doador com o cartão sendo preenchido no painel vermelho](../../../../../Documentacao/Sprints/sprint1/imagens/02-cadastro-doador.png) | ![Página inicial com o cartão do doador](../../../../../Documentacao/Sprints/sprint1/imagens/04-inicio-doador.png) |

## O que tem aqui

| Arquivo | O que faz |
|---|---|
| `components/CadastroDoadorForm.jsx` | Formulário de cadastro (elementos 2 a 10 do wireframe) |
| `components/SeletorTipoSanguineo.jsx` | Os 8 tipos + "Não sei" como botões de rádio (salva o enum, ex.: `O_NEGATIVO`) |
| `components/CartaoDoador.jsx` | Cartão do doador (prévia ao vivo no cadastro e cartão real depois do login) |
| `components/TermosDialog.jsx` | Termos de Uso e Política de Privacidade (texto provisório) |
| `pages/PerfilPage.jsx` | Perfil do doador, rota `/perfil` (Sprint 2, Igor): nome, telefone, peso, sexo (opcional, Sprint 3) e tipo sanguíneo |
| `pages/ConquistasPage.jsx` | Conquistas e nível do doador, rota `/conquistas` (Sprint 3, Henrique) |
| `components/ConquistaItem.jsx` | Uma conquista, alcançada (com a data) ou a alcançar (com o que falta) |
| `pages/InicioDoadorPage.jsx` | Início do doador, rota `/inicio` (Sprint 3, Igor): campanha compatível, próxima doação e hemocentro próximo |
| `pages/HemocentrosPage.jsx` | Lista pública em `/hemocentros`, ordenada por distância ou por nome sem localização |
| `components/DestaqueCampanha.jsx` | Campanha compatível em destaque e registro diário de interesse |
| `components/ProximaDoacao.jsx` | Data estimada de elegibilidade e nível do doador |
| `components/HemocentroProximo.jsx` | Mapa, endereço, telefone e rota para o hemocentro |

Regras de validação: `src/utils/validacoes.js`. Gravação: `src/services/doadorService.js`.

A seleção do destaque e a ordenação dos hemocentros ficam em `src/utils/inicio.js`; a previsão de
elegibilidade usa `src/utils/proximaDoacao.js`. A localização do navegador é usada somente para
calcular distâncias; a posição não é salva. A lista pública usa
`hemocentroService.listarHemocentrosPublicos()`, que retorna apenas os dados de contato necessários.
O sino/contador de notificações depende do artefato 2, ainda não disponível nesta base.

## O que o cadastro valida

| Campo | Regra |
|---|---|
| Nome completo | nome e sobrenome |
| CPF | máscara `000.000.000-00`, dígitos verificadores, não pode repetir |
| Data de nascimento | máscara `DD/MM/AAAA`, data real, idade de 16 a 69 anos (aviso de autorização para 16–17) |
| E-mail | formato válido, não pode repetir (é o login) |
| Tipo sanguíneo | um dos 8 tipos ou "Não sei" (`DESCONHECIDO`) |
| Senha | pelo menos 8 caracteres (salva só como hash bcrypt) |
| Confirmar senha | igual à senha (não é salva) |

O doador é criado com `rank: "INICIANTE"`, `qtdDoacoes: 0`, `telefone: null` e `pesoMenor50kg: null`
(esses dois são preenchidos na tela de Perfil).

## Perfil do doador (Sprint 2)

Tela `/perfil`, só para doador. A gravação é `atualizarPerfil(id, dados, usuario)` em `doadorService.js`
(PATCH só dos campos que mudaram); as regras estão em `validarPerfil` (`utils/validacoes.js`) e a máscara
em `formatarTelefone` (`utils/mascaras.js`).

| Campo | Regra |
|---|---|
| Nome completo | nome e sobrenome, igual ao cadastro |
| Telefone | máscara `(00) 00000-0000`, com DDD. Obrigatório para agendar; quem já tem telefone não pode apagar |
| Peso | "50 kg ou mais" ou "Menos de 50 kg": salva só `pesoMenor50kg` (true/false) |
| Tipo sanguíneo | editável só enquanto for `DESCONHECIDO`; depois, só o hemocentro altera |
| E-mail, CPF, nascimento | só leitura; `senhaHash`, `rank` e `qtdDoacoes` também nunca mudam por aqui |

Ao salvar um nome novo, a sessão é atualizada (`atualizarUsuario` do `useAuth`) e o menu mostra a inicial certa.
"Doador desde" vem do início do `_id` (o ObjectId guarda a data de criação), porque o documento não tem data de cadastro.
