---
title: "CLI do Linear: liste, crie e atualize issues (co linear) | ConnectOnion"
description: "Uma CLI do Linear para o terminal e agentes de IA. Busque, leia, crie, atualize e comente issues. As gravações mostram uma prévia até você acrescentar --yes."
heading: "CLI do Linear (`co linear`)"
source: "357412b79284"
anchors: ["setup","names-not-ids","commands","read","write-preview-then-yes","errors","limits","testing"]
---

Liste, leia, busque, crie, atualize e comente issues do Linear pelo terminal, como você mesmo. Usa a API GraphQL do Linear (`https://api.linear.app/graphql`) com uma chave de API pessoal (#2049).

Toda leitura é somente leitura. `create`, `update` e `comment` imprimem uma prévia e não mudam nada até você acrescentar `--yes`.

> Status: executado em um workspace real em 2026-10-01 (todas as leituras, uma issue e um estado desconhecidos, e criar → comentar → atualizar pelo teste real_api) e com um Linear simulado nos testes unitários; veja [Testes](#testing).

## Configuração

1. No Linear, abra **Settings → Security & access → Personal API keys** e crie uma chave. Ela começa com `lin_api_`.
2. Salve-a, criptografada:

   ```bash
   co env set LINEAR_API_KEY lin_api_... --secret
   ```

   Sem `--secret`, ela é gravada em texto puro em `~/.co/keys.env`, o que também funciona. Uma `LINEAR_API_KEY` exportada no seu shell tem prioridade sobre as duas.
3. Verifique:

   ```bash
   co linear check
   # ✓ Linear workspace Acme linear.app/acme
   #   Acting as Ellis <ellis@example.com>
   # Next: co linear issues --mine
   ```

A chave age com as suas permissões. As issues e os comentários que ela cria são seus.

## Nomes, não ids

As issues são indicadas pelo identificador que as pessoas usam, `ENG-123`. Todo o resto é indicado como o Linear mostra, e o comando procura o id:

| você informa | significa | liste com |
| --- | --- | --- |
| `--team ENG` | a chave de uma equipe (ou o nome exato dela) | `co linear teams` |
| `--state "In Progress"` | um estado do fluxo de trabalho; em `update`, da própria equipe da issue | `co linear states --team ENG` |
| `--project "Q4 Launch"` | o nome de um projeto | `co linear projects` |
| `--label bug` | uma etiqueta dessa equipe ou do workspace | `co linear labels --team ENG` |
| `--assignee me` / `--assignee bo@example.com` | você, ou o e-mail de um membro | `co linear users` |
| `--priority 2` / `--priority high` | 0 nenhuma, 1 urgente, 2 alta, 3 média, 4 baixa |  |

Os nomes são comparados sem diferenciar maiúsculas de minúsculas. Um nome desconhecido sai com código 1, lista os válidos e indica o comando que os lista:

```text
✗ No label in ENG 'bgu'. Valid: Bug, auth
Next: co linear labels --team ENG
```

## Comandos

### Leitura

```bash
co linear issues --mine                         # your open issues, newest update first
co linear issues --team ENG --state "In Progress" -n 50
co linear issues --project "Q4 Launch" --json
co linear issue ENG-123                         # details, labels, link, description, comments
co linear search "login redirect"               # Linear's full-text search, open or closed
co linear teams | projects | states | labels | users
co linear check
```

`issues` deixa de fora as issues concluídas e canceladas, a menos que `--state` indique um desses estados (`--state Done` lista o trabalho concluído). As listas imprimem uma linha por issue:

```text
2 open issues assigned to you
ENG-2  In Progress  High         Ellis  2026-09-30  Login redirect loops
ENG-1  Todo         No priority  -      2026-09-01  Old crash
Next: co linear issue ENG-2
```

`--json` imprime os mesmos campos (`id`, `title`, `state`, `assignee`, `priority`, `updated`) como um array JSON no stdout; a linha `Next:` vai para o stderr, para que o stdout possa ser interpretado. `co linear issue ENG-123 --json` acrescenta `url`, `team`, `project`, `labels`, `created`, `description` e `comments`.

### Gravação: prévia e depois `--yes`

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority 2 --assignee me
co linear update ENG-123 --state Done --assignee me --priority 1
co linear comment ENG-123 "Fixed in #42"
```

Cada um imprime o que faria, com os nomes já resolvidos, e o comando exato para executar com `--yes`:

```text
Preview — would change ENG-2 Login redirect loops. Nothing changed in Linear.
  state:       In Progress → Done
Next: co linear update ENG-2 --state Done --yes
```

Uma descrição ou um comentário longo pode vir da entrada padrão com `-`:

```bash
cat report.md | co linear create "Crash on login" --team ENG --description - --yes
echo "Fixed in #42" | co linear comment ENG-123 - --yes
```

`create` coloca a issue no estado padrão da equipe. `update` muda apenas os campos que você informar. O Linear avisa os inscritos na issue sobre atualizações e comentários.

## Erros

Toda falha sai com código 1 e imprime no stderr a causa e um comando `Next:`.

| causa | mensagem impressa | próximo passo |
| --- | --- | --- |
| sem chave | `LINEAR_API_KEY is not set in ~/.co/keys.env. Create a personal API key in Linear Settings → Security & access → Personal API keys, then save it` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| chave revogada ou errada | `Linear rejected LINEAR_API_KEY: You need to authenticate to access this operation. …` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| issue desconhecida | `No issue ENG-999 in this workspace` | `co linear search "<words from its title>"` |
| nome desconhecido | `No team 'XYZ'. Valid: ENG, OPS` | o comando que lista os nomes |
| qualquer outro erro do GraphQL | `Linear: <Linear's message>` | `co linear check` |

`update` sem nada para mudar sai com código 2 e indica `co linear update --help`.

## Limites

- As listagens leem uma página de até 250 registros (equipes, estados, etiquetas, projetos, membros). Um workspace maior que isso ainda não é paginado.
- Os responsáveis são `me` ou um e-mail; um nome de exibição não é reconhecido.
- Nesta versão não há exclusão, arquivamento, edição de etiquetas, ciclos nem OAuth.

## Testes

```bash
pytest tests/unit/test_linear_commands.py                 # fake Linear, no network
pytest -m real_api tests/e2e/real_api/test_real_co_linear.py -s
```

O teste real encontra a chave do mesmo jeito que os comandos (shell, `~/.co/keys.env` e depois o armazenamento `--secret`) e é pulado quando ela não está definida em nenhum lugar.

O teste real lê todas as listagens e depois cria uma issue com o título `[co linear real_api test] safe to close …` na primeira equipe (ou em `LINEAR_TEST_TEAM`), comenta nela e a move para um estado concluído. A issue fechada permanece no workspace.
