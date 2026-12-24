---
title: "CLI do Canny: feedback, votos e changelog (co canny) | ConnectOnion"
description: "Uma CLI do Canny para achar os pedidos mais votados, ler comentários, mudar um status, responder e escrever entradas do changelog. As alterações mostram uma prévia antes."
heading: "CLI do Canny (`co canny`)"
source: "e7023aa5cfe3"
anchors: ["set-up","commands","the-five-most-voted-open-requests","mark-a-request-planned-and-tell-its-voters","changelog","a-post-you-can-open-but-no-listing-shows","free-plan","rate-limits","errors","not-built"]
---

Leia seus boards do Canny, ache os pedidos com mais votos, leia os comentários de um pedido, mude-o para planejado e avise quem votou, responda e escreva entradas do changelog. O `co canny` chama diretamente a API REST do Canny: sem servidor MCP, sem `npx`, nada a instalar além do `connectonion`.

As leituras não alteram nada. `status`, `comment` e `changelog create` imprimem uma prévia e não alteram nada até você acrescentar `--yes`.

## Configuração

1. Copie sua chave de API secreta no Canny: **Settings → API**.
2. Salve-a, criptografada, onde todos os projetos possam lê-la:

   ```bash
   co env set CANNY_API_KEY <key> --secret
   ```
3. Mudar um status ou comentar exige mais uma configuração. O Canny registra qual administrador fez a alteração, e uma chave de API não diz quem você é. Por isso, informe uma vez o seu próprio ID de usuário do Canny:

   ```bash
   co canny check --email you@example.com     # prints your id and whether you are an admin
   co env set CANNY_USER_ID <id>
   ```

   Só um administrador do Canny pode mudar um status. As leituras não precisam desta configuração.
4. Verifique:

   ```bash
   co canny check
   ```

   O comando imprime de onde veio a chave, o workspace (lido das URLs dos seus boards, já que a API não tem um endpoint de empresa), os boards que a chave enxerga e o usuário em nome de quem ele age.

A chave é procurada nesta ordem: no seu shell, no arquivo env selecionado (`~/.co/keys.env` ou o arquivo informado com `co --env-file`) e, por fim, no armazenamento criptografado em que `co env set --secret` grava. É a mesma busca que todo comando `co` faz (`connectonion.environment.setting`). `CANNY_USER_ID` é encontrado do mesmo jeito.

## Comandos

| comando | o que faz | altera o Canny |
| --- | --- | --- |
| `co canny check [--email <address>]` | chave, workspace, boards, usuário em uso; `--email` procura o ID de um usuário | não |
| `co canny boards [--json]` | ID de cada board, número de posts, público ou privado | não |
| `co canny posts [--board <id or name>] [--status <status>] [--sort newest\|oldest\|score\|statusChanged\|trending] [-n 20] [--json]` | posts: ID, votos, status, board, data de criação, título | não |
| `co canny search "<words>" [--board ...] [-n 20] [--json]` | posts que contêm as palavras, com a melhor correspondência primeiro | não |
| `co canny post <id> [--json]` | um post: detalhes, votos, status, responsável, ETA e os 20 comentários mais recentes | não |
| `co canny status <id> <status> [--comment "..."] [--notify] [--yes]` | muda o status; com `--notify`, o Canny envia e-mail aos votantes que não são administradores | com `--yes` |
| `co canny comment <id> "<text>" [--internal] [--yes]` | comenta como o seu usuário administrador; `--internal` restringe o comentário à sua equipe (não disponível no plano Free do Canny) | com `--yes` |
| `co canny changelog [-n 10] [--json]` | entradas do changelog, com as não publicadas primeiro | não |
| `co canny changelog create "<title>" --details <text or -> [--publish] [--yes]` | uma entrada nova; fica como rascunho sem `--publish`; `-` lê o texto do stdin | com `--yes` |

`--status` aceita os status nativos do Canny (`open`, `"under review"`, `planned`, `"in progress"`, `complete`, `closed`), qualquer status personalizado que sua equipe criou e vários deles separados por vírgulas. `--sort score` mostra primeiro os mais votados. Os votos são o `score` do Canny.

`--json` imprime os mesmos campos da listagem em texto, como um único objeto JSON no stdout, e passa a linha `Next:` para o stderr, para que a saída continue fácil de processar.

## Os cinco pedidos abertos mais votados

```bash
co canny posts --status open --sort score -n 5
```

```
5 posts; more match, raise -n to see them
6a2889c586d7b8843bf4cf05    72 votes  open          Feature Requests  2026-09-30  Dark mode
...
Next: co canny post 6a2889c586d7b8843bf4cf05
```

Cada linha começa com o ID do post que `post`, `status` e `comment` recebem.

## Marque um pedido como planejado e avise quem votou

```bash
co canny status 6a2889c586d7b8843bf4cf05 planned --comment "On the roadmap for October" --notify
```

```
Change "Dark mode" (6a2889c586d7b8843bf4cf05): open -> planned.
Comment: On the roadmap for October
Votes: 72; this emails its non-admin voters
Recorded as Canny user 6a2889c586d7b8843bf4cf07 (CANNY_USER_ID)
Nothing changed: this was a preview.
Next: co canny status 6a2889c586d7b8843bf4cf05 planned --comment 'On the roadmap for October' --notify --yes
```

Execute a linha `Next:` para fazer a alteração. O Canny aceita que você defina o status que um post já tem, mas não registra nada nem envia e-mail; a prévia avisa isso. Um `co canny comment` simples não envia e-mail a ninguém; para avisar os votantes, mude o status com `--notify`.

## Changelog

```bash
co canny changelog -n 5
cat notes.md | co canny changelog create "Dark mode" --details - --yes
```

Uma entrada é um rascunho, a menos que você use `--publish`. O Canny não envia e-mail aos inscritos sobre entradas criadas aqui pela API; envie esse aviso pelo editor de changelog do Canny. A API do Canny não tem como excluir uma entrada, então confira a prévia.

## Um post que você consegue abrir, mas que nenhuma listagem mostra

As listagens (`posts`, `search`) e a contagem de posts de um board vêm da lista do próprio Canny, que pode deixar um post de fora mesmo que ele ainda abra pelo ID. Vimos isso em 2026-10-01 na conta de teste: um post criado por `posts/create` com texto que parecia de teste ("[co canny test] ...", "Safe to delete.") abriu com `co canny post <id>`, aceitou uma mudança de status e um comentário e, uma hora depois, ainda não aparecia em `posts/list`, em `search` nem na contagem de posts do board. Um segundo post, criado do mesmo jeito com texto comum, foi listado e contado na hora. A diferença que a API do Canny mostra está em `posts/retrieve`: o post listado tem uma `idea` (`source: api`) e o voto do autor (`score: 1`); o oculto tem `idea: null` e `score: 0`, e `ideas/list` não o contém. Esse comportamento é do Canny, não da requisição: o `co canny` lista com a chamada documentada `posts/list`. A causa mais provável é a revisão de spam do Canny (Autopilot), que retém posts considerados provável spam até que um administrador os aprove; não confirmamos isso na área de administração do Canny. Se faltar um post que você esperava, abra-o pelo ID e procure-o na caixa de entrada de administrador do Canny.

## Plano Free

O plano Free do Canny não tem comentários internos. `co canny comment --internal --yes` é recusado com `plan does not support internal comments`, e a linha `Next:` traz o mesmo comentário sem `--internal`, como prévia, porque esse é público.

## Limites de requisições

O Canny permite de 5 a 20 requisições por segundo, de 100 a 600 por minuto e de 1.000 a 15.000 por hora, dependendo do plano; acima disso, responde HTTP 429 com um cabeçalho `Retry-After`. O `co canny` espera um `Retry-After` de até 60 segundos e tenta mais uma vez. Uma espera maior (uma janela de uma hora) ou um segundo 429 sai com 1 e informa os segundos e o comando a executar de novo. Nenhuma espera passa de um minuto, então um agente nunca fica bloqueado por uma hora.

## Erros

Toda falha sai com 1, imprime a causa no stderr e termina com uma linha `Next:`.

| saída | impresso | próximo |
| --- | --- | --- |
| 1 | `CANNY_API_KEY is not set in ~/.co/keys.env` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny rejected the API key (HTTP <code>: ...)` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny records which admin changed a status ...` (sem `CANNY_USER_ID`) | `co canny check --email you@example.com` |
| 1 | `No Canny board is named "..."` | `co canny boards` |
| 1 | `Canny refused v1/posts/retrieve (HTTP 400): invalid post id` | `co canny posts` |
| 1 | `Canny refused v1/comments/create (HTTP 400): plan does not support internal comments` | o mesmo comentário sem `--internal` (público) |
| 1 | `Canny's rate limit is reached (HTTP 429) ...` | o mesmo comando, depois da espera |
| 2 | um erro de uso (flag desconhecida, `-n 0`) | `co canny <command> --help` |

## O que não foi implementado

Criar posts, votar em nome de usuários, mesclar posts, tags, categorias e excluir posts ou comentários. A API do Canny oferece tudo isso; até agora, nada aqui precisou.
