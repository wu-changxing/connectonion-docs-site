---
title: "CLI do Asana: tarefas, prazos e comentários (co asana) | ConnectOnion"
description: "Uma CLI do Asana para ler projetos e tarefas, mudar um prazo, concluir uma tarefa ou comentar. As alterações mostram uma prévia até você confirmar."
heading: "CLI do Asana (`co asana`)"
source: "b2e01a971d3a"
anchors: ["setup","rows-names-and-gids","read","for-co-rem-changes-and-show","write-preview-then-yes","errors","limits","testing"]
---

Leia pelo terminal seus projetos e tarefas do Asana e as discussões deles, mude um prazo, marque uma tarefa como concluída ou aberta e comente, sempre em seu próprio nome. O comando usa a API REST do Asana (`https://app.asana.com/api/1.0`) com um token de acesso pessoal. O guia voltado para agentes é a skill `co-asana` (`connectonion/useful_skills/co-asana/SKILL.md`).

`check`, `projects`, `tasks`, `task`, `stories`, `changes` e `show` são somente leitura. `update` e `comment` imprimem uma prévia e não alteram nada até você acrescentar `--yes`.

> Status: os exemplos abaixo foram produzidos em 2026-11-02 pelos comandos reais no workspace sintético de `examples/co-asana-evals` (sem rede). As leituras, o `update` e o `comment` também foram executados em um workspace real durante o desenvolvimento (outubro de 2026). As linhas de `projects` e `tasks` aparecem no layout de colunas que esses comandos imprimem desde 2026-11-12; os dados são os mesmos.

## Configuração

Execute em um terminal:

```bash
co auth asana
```

O comando cria o token no navegador do co, em uma aba própria (`co-auth-asana`; a aba principal compartilhada não é tocada). Se o navegador do co não tiver cookies do Asana, ele pergunta uma vez se pode copiar para lá os cookies do seu Chrome para asana.com (nada mais é copiado) ou espera você entrar na janela dele. Depois abre o console de desenvolvedor do Asana e o formulário de novo token, dá ao token o nome `co on <this computer> <date>` e destaca o que falta você fazer: aceitar os termos da API do Asana e clicar em **Create token**. Em seguida, ele lê o token, verifica com o Asana se funciona e o salva criptografado, como faz `co env set ASANA_ACCESS_TOKEN <pat> --secret` (que também serve). Um token que já funciona é mantido, e nenhum novo é criado. O token nunca é impresso.

Seja qual for o resultado, e antes de pedir que você cole qualquer coisa, a aba do console é substituída por uma única linha, para que o token não fique na tela, e os cookies do Asana que ele copiou ou com os quais você entrou são apagados do navegador do co. Os cookies do Asana que o navegador do co já tinha não são tocados.

O comando passa para a colagem manual se o navegador do co não estiver disponível, não conseguir dizer quais cookies guarda, tiver cookies do Asana mas nenhum login (um login digitado ali não poderia ser distinguido e apagado) ou não chegar até o token (sem login, ou sem Create em até cinco minutos). Nesse caso, ele abre [https://app.asana.com/0/my-apps](https://app.asana.com/0/my-apps) no seu navegador padrão e pede o token, com a digitação oculta. `co auth asana --paste` vai direto para essa etapa e nunca usa o navegador do co. Sem um terminal, ele lê uma linha da entrada padrão (`co auth asana --paste < token.txt`) e para depois de 30 segundos se nada chegar.

Um `ASANA_ACCESS_TOKEN` exportado no seu shell tem prioridade sobre o salvo. Por fim, verifique:

```text
$ co asana check
✓ Asana: acting as Alex Chen <alex@atlas.example>
  Workspace: Atlas Studio  1209000000000010
Next: co asana projects
```

`co asana` sem argumentos imprime a mesma coisa; `co asana --help` mostra os comandos.

O token age com as suas permissões: os comentários que ele publica são seus, e o Asana avisa os seguidores da tarefa.

## Linhas, nomes e gids

| você informa | de onde vem |
| --- | --- |
| um número de linha para `tasks` | a lista mais recente de `co asana projects` |
| um número de linha para `task`, `stories` | a lista mais recente de `co asana tasks` |
| um nome de projeto para `tasks` | o nome exato, entre aspas se tiver espaços |
| `--workspace` | um nome ou gid de `co asana check`; só é necessário com vários workspaces |
| `--assignee` | `me`, um e-mail ou o gid de um usuário |
| um gid | `--ids`, `--json` ou a primeira linha de `co asana task` |

As linhas duram 15 minutos e pertencem à conta que as listou. Cada lista imprime `Listing: <id>`; `--listing <id>` fixa uma lista anterior. `update` e `comment` recebem o gid de uma tarefa, ou uma linha somente junto com o `--listing` dela. Com `--json`, nenhuma linha é salva: scripts usam gids.

## Ler

```text
$ co asana projects
4 projects in Atlas Studio
1.  2026-11-02  Studio  Atlas Website
2.  2026-10-28  Studio  Marketing
3.  2026-10-25  Studio  Events
4.  2026-10-20  Studio  Archive 2025
Listing: 271aa0b04b894c3db8d4a01ff2db881f (15 min; optional --listing ID pins these rows)
Next: co asana tasks 1

$ co asana tasks 1 --assignee me --due-to 2026-11-09
2 open tasks in Atlas Website
1.  open  due 2026-11-07  Alex Chen  Launch checklist
2.  open  due 2026-11-09  Alex Chen  Renew domain
Listing: 4bfe020dd5fa4e1b8460806551f537b1 (15 min; optional --listing ID pins these rows)
Next: co asana task 1
```

As linhas saem em colunas alinhadas, com o nome por último. Os projetos mostram o dia da última modificação e, quando existem, a equipe, `archived` e o gid; as tarefas mostram status, prazo, responsável e, com `--ids`, o gid. Um responsável ou uma equipe com mais de 16 células de terminal termina em `…`, para que os nomes caibam em uma linha de 80 colunas. Cada linha ainda começa com o seu número (`1.`, `10.`), que é o que `task 1` e `tasks 1` recebem. O layout de texto é para pessoas; scripts devem ler `--json`, cujo formato não mudou.

Em um terminal com cores, `tasks` mostra o prazo em vermelho quando uma tarefa aberta está atrasada, em amarelo quando vence hoje e esmaecido quando a tarefa está concluída ou não tem prazo. O seu próprio nome (o do usuário do token) aparece em negrito, e o `-` de uma tarefa sem responsável, esmaecido. Sem cores (`NO_COLOR`), as palavras transmitem o mesmo significado.

`tasks` lista as tarefas abertas, a menos que você use `--status done` ou `all`: no máximo 20 (`-n` vai até 250), começando pelas modificadas mais recentemente. Uma tarefa sem prazo fica de fora sempre que `--due-from` ou `--due-to` é informado. Uma tarefa com horário de entrega aparece no dia local desse horário.

`co asana task <ref>` mostra status, responsável, prazo, seguidores, projetos, campos personalizados, link, descrição e comentários. `co asana stories <ref>` mostra tudo o que o Asana registrou, do mais antigo para o mais recente, com quem fez cada coisa: os comentários e a atividade do próprio Asana, como atribuições.

```text
$ co asana stories 1
3 stories on Launch checklist
  2026-11-02 09:00 Priya Nair  assigned: Priya Nair assigned to Alex Chen
  2026-11-02 09:01 Priya Nair  comment_added: Alex, can you own this? The site goes live on the 10th.
  2026-11-02 20:00 Alex Chen  comment_added: Yes, I'll finish it by 7 Nov.
Next: co asana task 1
```

`--json` imprime os registros do próprio Asana no stdout e a linha `Next:` no stderr.

## Para o co rem: `changes` e `show`

Uma fonte do REM é o comando `co` correspondente (decisão de design 081, #3249): o REM pergunta ao `co asana changes` o que mudou e pede uma tarefa ao `co asana show`, sem guardar cópia de nenhum dos dois. Ambos são somente leitura, e você mesmo pode executá-los.

`co asana changes --since <time>` lista as tarefas alteradas depois desse horário, da mudança mais antiga para a mais recente. O horário precisa do fuso (`2026-11-01T09:00+11:00` ou `...Z`); sem ele, o comando sai com 2 antes de enviar qualquer coisa. Por padrão, ele lê as tarefas atribuídas a você em todos os workspaces da conta (uma requisição por workspace; `--workspace` lê apenas um). `--project <row, ID or exact name>`, que pode ser repetido, lê em vez disso todas as tarefas desses projetos; com vários workspaces, um nome de projeto também precisa de `--workspace`. As tarefas concluídas entram na lista, porque concluir uma tarefa é uma mudança, e as que receberam um comentário novo também. Tarefas excluídas não são listadas, nem uma tarefa que passou de você para outra pessoa, a menos que `--project` indique o projeto dela. Um `--since` no futuro sai com 2.

```text
$ co asana changes --since 2026-11-01T00:00+11:00
2 tasks assigned to you changed since 2026-11-01 00:00
  2026-11-02 20:30  1209000000000300  Launch checklist
  2026-11-03 20:55  1209000000000330  Book venue
Next: co asana show 1209000000000300
```

Com `--json`:

```json
{
  "since": "2026-11-01T00:00:00+11:00",
  "until": "2026-11-21T07:15:56+00:00",
  "items": [
    {"id": "1209000000000300", "time": "2026-11-02T09:30:00.000Z", "title": "Launch checklist",
     "project": "Atlas Website", "link": "https://app.asana.com/0/1209000000000200/1209000000000300"}
  ]
}
```

`until` é o momento em que a leitura começou: passe-o como o próximo `--since` e nada que mudou nesse intervalo se perde. Uma tarefa alterada durante a leitura pode aparecer nas duas listas; por isso, mantenha uma por `id` e `time`. `time` é o `modified_at` do Asana; ele é `null` quando o Asana não enviou nenhum, e essas tarefas ficam no fim.

`co asana show <ref>` imprime o mesmo que `co asana task`. Com `--json`, é um item no formato que o REM lê de todas as fontes:

```json
{
  "id": "1209000000000300",
  "title": "Launch checklist",
  "text": "Final checks before the Atlas site goes live.\n\nComments (oldest first):\n- 2026-11-02T09:01:00.000Z Priya Nair: Alex, can you own this? ...\n- 2026-11-02T09:30:00.000Z Alex Chen (you): Yes, I'll finish it by 7 Nov.\n\n(1 activity record(s) by Asana, such as assignment or completion, not quoted)",
  "author": "Priya Nair", "author_id": "1209000000000101",
  "time": "2026-11-02T09:30:00.000Z",
  "link": "https://app.asana.com/0/1209000000000200/1209000000000300",
  "status": "open", "completed_at": null,
  "assignee": "Alex Chen", "assignee_id": "1209000000000100", "assigned_to_you": true,
  "due": "2026-11-07",
  "projects": ["Atlas Website"],
  "comments": [
    {"author": "Priya Nair", "author_id": "1209000000000101", "you": false,
     "time": "2026-11-02T09:01:00.000Z", "text": "Alex, can you own this? ..."},
    {"author": "Alex Chen", "author_id": "1209000000000100", "you": true,
     "time": "2026-11-02T09:30:00.000Z", "text": "Yes, I'll finish it by 7 Nov."}
  ]
}
```

`text` é a descrição seguida de todos os comentários, do mais antigo para o mais recente, com `(you)` depois dos que são do dono do token; a atividade do próprio Asana é contada, não citada. `you` e `assigned_to_you` comparam IDs de usuário do Asana, nunca nomes, então um homônimo nunca é confundido com você (para isso, `--json` consulta em nome de quem o token age). `author` é quem criou a tarefa. `completed_at` é quando ela foi concluída (`null` enquanto está aberta); um comentário posterior avança `time`, não `completed_at`. Uma citação `asana:<id>` é aberta com `show`, então mostra a tarefa como ela está agora; compare `time` com o momento da citação para saber se ela mudou. Uma tarefa excluída ou que não está mais visível sai com 1.

## Alterar: prévia e depois `--yes`

```text
$ co asana update 1209000000001001 --due-on 2026-11-14
Preview — would change Launch checklist. Nothing changed in Asana.
  task:        Launch checklist  1209000000001001
  due:         2026-11-07 → 2026-11-14
Next: co asana update 1209000000001001 --due-on 2026-11-14 --yes

$ co asana update 1209000000001001 --due-on 2026-11-14 --yes
✓ Updated Launch checklist  1209000000001001: due 2026-11-14
Next: co asana task 1209000000001001

$ co asana comment 1209000000001003 "Thanks Bob, Wednesday works"
Preview — would comment on Send logo files. Nothing changed in Asana.
  task:        Send logo files  1209000000001003
  comment:     Thanks Bob, Wednesday works
Next: co asana comment 1209000000001003 'Thanks Bob, Wednesday works' --yes
```

- `update` altera apenas o que você informa: `--due-on YYYY-MM-DD`, `--done` ou `--open`. Ele recusa uma tarefa com horário de entrega (código de saída 2), porque `--due-on` apagaria o horário; altere essa no Asana.
- `comment <gid> -` lê o texto da entrada padrão. O texto é enviado exatamente como foi dado, inclusive com a quebra de linha final.
- Uma alteração cujo resultado é desconhecido (o Asana demorou demais ou respondeu 5xx depois do envio da requisição) sai com 1, com "the change may have been saved. Check before running it again." e um `Next:` que lê a tarefa. Ela nunca é reenviada automaticamente.

## Erros

Toda falha imprime `✗ <cause>` e um comando `Next:` no stderr.

| saída | causa | impresso (exemplos) | Next |
| --- | --- | --- | --- |
| 1 | sem token | `ASANA_ACCESS_TOKEN is not set in ~/.co/keys.env. Create a personal access token at https://app.asana.com/0/my-apps; co auth asana saves it (or co env set ASANA_ACCESS_TOKEN <pat> --secret)` | `co auth asana` |
| 1 | token recusado | `Asana rejected ASANA_ACCESS_TOKEN: Not Authorized. Make a new token at https://app.asana.com/0/my-apps and save it with co auth asana` | `co auth asana` |
| 1 | o token salvo não abre | `ASANA_ACCESS_TOKEN is saved encrypted but cannot be opened: no agent key at ~/.co/keys/agent.key. …` | `co init` (sem a chave do agente); nos outros casos, salve o token de novo |
| 1 | tarefa desconhecida ou oculta | `No Asana task 1209000000009999, or this token cannot see it (… HTTP 404)` | `co asana tasks "<project>"` |
| 1 | limite de requisições após as novas tentativas | `Read 0 tasks, incomplete; nothing was listed: Asana asked to wait 30 s before the next request (HTTP 429). Try again later` | `co asana check` |
| 1 | a lista parou no meio | `Read 1 task, incomplete; nothing was listed: Asana: Server Error (HTTP 500)` | `co asana check`; listar de novo é seguro |
| 1 | resultado da alteração desconhecido | `Asana: Server Error (HTTP 500); the change may have been saved. Check before running it again.` | `co asana task <gid>` / `co asana stories <gid>` |
| 2 | lista expirada ou ausente | `No recent Asana projects list to take row 1 from` | `co asana projects` |
| 2 | linha em uma alteração sem `--listing` | `Row 1 needs the --listing it came from before anything is changed; or give the task gid` | `co asana tasks "<project>"` |
| 2 | nome de projeto ou workspace desconhecido | `No project named 'Website' in Atlas Studio` | `co asana projects` |
| 2 | data inválida, `--done` com `--open` | `--due-on takes a date like 2026-10-16, not '14/11/2026'` | `co asana update --help` |
| 2 | tarefa com horário de entrega | `Task … is due at a time (…); --due-on would drop the time. Change it in Asana` | `co asana task <gid>` |

## Limites

- Não cria, não exclui, não atribui, não renomeia, não remove um prazo nem move uma tarefa que tenha horário de entrega.
- `tasks` lê todas as páginas e filtra localmente; um projeto muito grande exige tantas requisições quantas páginas de 100 ele tiver.
- `changes` sem `--project` vê apenas as tarefas atribuídas a você agora: uma tarefa que passa para outra pessoa some sem que uma mudança seja listada.
- `changes` usa `modified_at`. O Asana documenta que um comentário novo ou excluído atualiza esse campo; um comentário editado pode não atualizar, então essa tarefa pode não ser listada.
- Somente tokens de acesso pessoal; não há OAuth.

## Testes

```bash
pytest tests/unit/test_asana.py tests/unit/test_asana_commands.py   # fake Asana, no network
cd examples/co-asana-evals
co benchmark check co-asana
co eval run co-asana --agent agent.py --skill co-asana --invoke explicit --runs 1 --max-iterations 15
```

A avaliação executa os comandos reais no workspace sintético; ela nunca acessa o Asana. Veja [examples/co-asana-evals/README.md](https://github.com/openonion/connectonion/blob/main/examples/co-asana-evals/README.md).
