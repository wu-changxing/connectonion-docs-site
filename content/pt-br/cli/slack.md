---
title: "CLI do Slack: leia, busque e responda (co slack) | ConnectOnion"
description: "Uma CLI experimental do Slack para ler o histórico dos canais, buscar mensagens e responder em threads por um app que é seu. Sem URL pública."
heading: "CLI do Slack (`co slack`)"
source: "d7d68ccdec9c"
anchors: ["setup","by-hand","what-lands","what-a-message-looks-like","sending","reading-the-workspace","when-the-connection-drops","upgrades-reach-the-listener"]
---

> **Experimental.** O `co slack` foi testado com simulações, ainda não em um workspace real. Editar, apagar e reagir não estão implementados, e os comandos avisam. Ele está na 1.8.9 para que as pessoas possam experimentar listen e reply em um workspace próprio; conte para nós o que quebrar. Os verbos de leitura (`channels`, `history`, `thread`, `search`) e o `co auth slack` são ainda mais novos e igualmente não foram testados em um workspace real.

Transforme um app do Slack que é seu em um diretório de arquivos. Cada mensagem que o seu bot consegue ver vira uma linha em um log e um arquivo em uma fila; qualquer coisa capaz de ler um arquivo pode responder. Os verbos são os mesmos do [`co discord`](discord.md), em outra plataforma.

```bash
co slack check                          # both tokens, listener, connection, unread count
co slack listen                         # hold the Socket Mode connection; every message → ~/.co/inbox/slack/
co slack receive                        # block for the next message, take it, print one JSON line
echo "on it" | co slack reply C0123456789:1727500000.123456   # a reply, in that message's thread
co slack send C0123456789 "deployment finished"
co slack done C0123456789:1727500000.123456   # took it, decided not to answer
co slack consume -- claude -p           # one command per message, stdout is the reply
co slack ls                             # what is waiting
co slack chats                          # which channels have spoken
co slack log -f                         # everything, as it arrives

co slack channels                       # the channels and DMs the bot is in, from Slack
co slack history ops -n 20              # what #ops said lately, oldest first
co slack thread C0123456789:1727500000.123456   # a message and its replies
co slack search "deploy failed" --in ops       # needs SLACK_USER_TOKEN
```

O processo de escuta usa o **Socket Mode** do Slack: ele se conecta ao Slack a partir do seu lado, por um WebSocket, então não há URL pública, nenhuma porta aberta e nenhuma credencial da OpenOnion envolvida.

## Configuração

```bash
co auth slack
```

Ele imprime um link que cria o app a partir de um manifesto já preenchido: Socket Mode ativado, eventos assinados, a Messages Tab ativada e todos os escopos de que a caixa de entrada e os verbos de leitura precisam. Depois, são alguns cliques e três colagens:

1. Abra o link. O Slack mostra **Create from a manifest** já com o manifesto (verificado em um workspace real). Escolha seu workspace, clique em **Next** e depois em **Create**. Os dois avisos do Slack, "This manifest was created by a 3rd party" e "Socket Mode … requires additional setup", são esperados; o passo 3 é essa configuração. (Se o formulário abrir vazio, escolha **From a manifest** → JSON e cole o manifesto que ele imprimiu.)
2. **Install App** → **Install to Workspace** → **Allow**. Copie o **Bot User OAuth Token** (`xoxb-…`) e, para `co slack search`, o **User OAuth Token** (`xoxp-…`).
3. **Basic Information** → **App-Level Tokens** → **Generate Token and Scopes**, adicione `connections:write` e copie o token `xapp-…`. Um manifesto não consegue criar este.

Cada token é pedido em um campo oculto, nunca como argumento (ele ficaria no histórico do seu shell). Sem um terminal, passe-os por pipe, em qualquer ordem; os prefixos os distinguem:

```bash
printf '%s\n' "$BOT" "$APP" "$USER" | co auth slack
```

Todo token é verificado com o Slack antes que algo seja gravado: `auth.test` para os tokens de bot e de usuário, `apps.connections.open` para o token de nível de app. Se o Slack recusa um token, o comando sai com código 1 e não salva nada. Os escopos que faltam a um token (lidos do cabeçalho `x-oauth-scopes` do Slack) são listados com o passo que os adiciona, e os tokens que funcionam são salvos mesmo assim. Eles vão para o arquivo env selecionado (`~/.co/keys.env`, a menos que `co --env-file` indique outro):

```dotenv
SLACK_BOT_TOKEN=xoxb-...     # reads channels, posts replies
SLACK_APP_TOKEN=xapp-...     # opens the Socket Mode connection
SLACK_USER_TOKEN=xoxp-...    # optional: co slack search runs as you
```

Pressione Enter em um prompt para manter o token já definido, então executar de novo mais tarde para adicionar o token de usuário não muda mais nada.

Depois, convide o bot para cada canal que ele deve ouvir ou ler: `/invite @YourBot` nesse canal. `co slack check` testa os dois tokens e cita qualquer escopo de leitura que falte ao token do bot.

Os tokens são lidos somente pelo processo local. Eles nunca são enviados à OpenOnion, nunca são gravados na caixa de entrada e nunca aparecem em um erro. `co status` e `co keys` mostram se eles foram encontrados e ocultam os valores.

### À mão

O manifesto é o mesmo app que você montaria à mão:

| onde, nas configurações do app | o quê |
| --- | --- |
| Socket Mode | ativado, com um token de nível de app que tenha `connections:write` |
| OAuth & Permissions → Bot Token Scopes | `chat:write`, `app_mentions:read`, `im:history`, `channels:history` e, para os verbos de leitura, `channels:read`, `groups:read`, `im:read`, `groups:history`, `users:read` |
| OAuth & Permissions → User Token Scopes | `search:read` (só para `co slack search`) |
| Event Subscriptions → bot events | `message.im`, `app_mention` e, opcionalmente, `message.channels` |
| App Home | Messages Tab ativada, com "Allow users to send … messages" marcado |

Sempre que você muda os escopos, o Slack pede que reinstale o app; faça isso, ou o escopo novo não estará no token.

## O que chega

- **Uma mensagem direta para o bot**: sempre, com `mentioned: true`.
- **Uma mensagem de canal que @menciona o bot**: sempre, com `mentioned: true`.
- **Uma mensagem em uma thread que o bot iniciou ou em que respondeu**: quando `message.channels` está assinado, com `mentioned: true`, para que uma conversa continue sem uma @menção a cada turno.
- **Qualquer outra mensagem de canal** que o bot consiga ver (com `message.channels`): gravada com `mentioned: false`, como no Discord, para que `log` e `chats` ainda mostrem a sala; `co ai` e `consume` respondem só ao que é dirigido ao bot.
- **Nunca**: mensagens de bots (inclusive deste), edições, exclusões, entradas e outros subtipos de sistema.

Com `message.channels` e `app_mention` ativados, o Slack envia uma @menção duas vezes, uma em cada evento. As duas têm o mesmo id, então a caixa de entrada guarda uma.

## Como é uma mensagem

```json
{"id":"C0123456789:1727500000.123456","chat":"C0123456789","thread":"1727499000.000100",
 "sender":"U0123456789","sender_name":"","text":"<@U0BOT00000> check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2024-09-28T05:06:40Z"}
```

- **`id`** é `<channel>:<ts>`. O `ts` do Slack só é único dentro de um canal, então o canal faz parte do id.
- **`chat`** é o id do canal: `D…` para uma mensagem direta, `C…` para um canal, `G…` para um privado.
- **`thread`** é o `ts` raiz da thread quando a mensagem está em uma thread; caso contrário, `null`.
- **`sender_name`** só é preenchido quando o Slack inclui um perfil no evento; consultar nomes exigiria outro escopo, então ele não consulta.
- **`kind`** é `text`, ou `image` / `audio` / `video` / `document` para um arquivo compartilhado sem texto; o texto é então `[image]` e assim por diante. O arquivo não é baixado (isso exigiria `files:read`).

## Envio

`co slack reply <id>` responde **na thread** da mensagem: na thread de onde ela veio ou em uma thread nova abaixo dela, se era uma mensagem de nível superior. É a recomendação do próprio Slack (responder à raiz da thread, nunca a uma resposta). `co slack send <channel> "text"` publica no nível superior do canal; acrescente `--reply-to <id>` para publicar na thread dessa mensagem.

O texto vai para o Slack como foi digitado: o Slack lê o próprio *mrkdwn* (`*bold*`, `<https://x|link>`, `<@U123>` para mencionar alguém), não Markdown.

O Slack recomenda manter uma mensagem abaixo de 4.000 caracteres e trunca as que passam de 40.000 em vez de recusá-las. O `co slack` recusa qualquer coisa acima de 40.000 antes de enviar, porque uma resposta cortada em silêncio é pior que um erro; abaixo disso, uma mensagem longa aparece com o "Show more" do Slack. Diante de um limite de taxa (HTTP 429), ele espera o tempo que o `Retry-After` do Slack indicar (no máximo 30 segundos) e tenta de novo; o segundo é informado como erro.

O Slack não tem chave de idempotência para uma publicação (o nonce do Discord não tem equivalente no Slack). Se uma resposta der timeout depois que o Slack a aceitou, tentar de novo a publica uma segunda vez; olhe a thread antes.

`co slack edit`, `delete` e `react` existem para que os verbos sejam os mesmos de todos os outros provedores; eles verificam o suporte antes de exigir credenciais e saem com código `1` e `co slack <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co slack send`.

## Leia o workspace

A caixa de entrada só tem o que chegou enquanto um processo de escuta estava rodando, e só o que foi dirigido ao bot ou dito onde ele escuta. `channels`, `history`, `thread` e `search` consultam o Slack diretamente, pela Web API, então um agente pode responder "o que o #ops disse sobre o deploy hoje?" sem ter estado lá.

```bash
co slack channels                        # id, #name or @person, kind, member count
co slack history ops -n 50               # latest 50, oldest first
co slack thread C0123456789:1727500000.123456
co slack search "deploy failed" --in ops --from alice -n 10
```

Cada mensagem é impressa com o horário local, o autor, o id e a quantidade de respostas, e abaixo vem o texto recuado:

```text
2024-09-28 15:10  Alice  C0123456789:1727500200.000200  (2 replies)
  @Bob deploy failed on staging
```

`--json` imprime o mesmo como um objeto por linha, com os nomes de campo da própria caixa de entrada:

```json
{"id":"C0123456789:1727500200.000200","chat":"C0123456789","thread":null,"at":"2024-09-28T05:10:00Z",
 "sender":"U0ALICE001","sender_name":"Alice","text":"@Bob deploy failed on staging","replies":2}
```

- **Nomes, não ids.** Os autores e as menções `<@U…>` aparecem pelo nome de exibição, consultado uma vez por pessoa a cada execução com o token do bot (`users.info`, e é por isso que `users:read` está entre os escopos do bot). A busca resolve os nomes do mesmo jeito, então precisa do token do bot além do token de usuário.
- **Tokens salvos como segredos contam.** Todo token é lido como o `co env get` o lê: o processo, o arquivo env e depois o armazenamento em que `co env set NAME value --secret` grava.
- **O próximo passo vem por último.** Cada verbo de leitura termina com uma linha `Next:` que cita um id real do que foi impresso (uma thread para abrir ou o `send --reply-to` para responder em uma). Com `--json`, essa linha vai para o stderr, para que o stdout continue com um objeto JSON por linha.
- **Canais pelo nome.** `history` e `thread` aceitam um id ou um nome: `ops`, ou `'#ops'` entre aspas, porque um `#` sem aspas inicia um comentário no bash.
- **Responder ao que você leu.** Os ids são o `<channel>:<ts>` da própria caixa de entrada. `co slack send <channel> "text" --reply-to <id>` responde na thread dessa mensagem. `co slack reply` serve para mensagens que a caixa de entrada recebeu, já que as marca ali como respondidas.
- **Threads.** `thread`, com o id de uma resposta, lê a thread inteira a partir da raiz. `history` mostra a primeira mensagem de uma thread com a quantidade de respostas; as respostas em si estão em `thread`.
- **A busca roda como você.** O `search.messages` do Slack recusa tokens de bot, então `search` usa `SLACK_USER_TOKEN` (`xoxp-`, escopo `search:read`) nessa única chamada e vê o que você vê, não só os canais do bot. Sem esse token, ela sai com código 1 e diz como adicioná-lo. `--in` e `--from` viram os `in:#ops` e `from:@alice` do próprio Slack; outros modificadores (`before:`, `has:link`) podem ir no texto.

A [skill co-slack](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-slack/SKILL.md) conduz um agente pelos dois pedidos mais comuns: "o que o #ops disse hoje" e "encontre a mensagem sobre X e responda na thread dela".

Tudo aqui é somente leitura. Quando o Slack recusa, o erro diz por quê e o que executar em seguida, e o comando sai com código 1:

| O Slack diz | significa | próximo passo |
| --- | --- | --- |
| `missing_scope` | falta ao token o escopo que o Slack cita | adicione-o em OAuth & Permissions, Reinstall to Workspace, `co slack check` |
| `not_in_channel` | o bot nunca foi convidado | `/invite @YourBot` nesse canal |
| `channel_not_found` | não existe esse canal para este token | `co slack channels` |
| `invalid_auth`, `token_revoked` | o token não funciona mais | `co auth slack` |

Diante de um limite de taxa (HTTP 429), ele espera o tempo que o `Retry-After` do Slack indicar, no máximo 30 segundos; o segundo é informado como erro.

## Quando a conexão cai

Todo evento que o Slack envia é confirmado pelo id do envelope **depois** de ser gravado na caixa de entrada. Se a gravação falhar (disco cheio), o Slack não é avisado, então envia o evento de novo; uma mensagem que a caixa de entrada já tem é registrada no log como duplicada e não entra na fila duas vezes.

O Slack renova uma conexão do Socket Mode a cada poucas horas: ele envia uma mensagem `disconnect`, e o processo de escuta pede uma URL nova e reconecta. Uma queda de rede faz o mesmo, com espera crescente de até 30 segundos. Em uma reinicialização completa do processo de escuta, nada é reenviado além do que o próprio Slack tenta de novo.

Algumas falhas nenhuma reconexão resolve, e elas encerram o `listen` com código de saída 3 e a indicação do que fazer: um token que o Slack recusa (`invalid_auth`, `token_revoked`), um token `xoxb-` no lugar do `xapp-` (`not_allowed_token_type`) e o Socket Mode desativado nas configurações do app (`link_disabled`).

## Como as atualizações chegam ao processo de escuta

Um processo de escuta em execução mantém o código com que começou, então, depois de uma atualização, ele se reinicia no mesmo lugar assim que não houver nenhum envio em andamento, e `check` mostra as duas versões enquanto elas forem diferentes. Um processo de escuta iniciado antes do controle de versões não consegue fazer isso; substitua-o com um comando:

```bash
co slack listen --restart     # stop the running listener, start a background one on the installed code
```

Os detalhes são os mesmos para todos os provedores; veja [WhatsApp: como as atualizações chegam ao processo de escuta](whatsapp.md#upgrades-reach-the-listener).

Para que o seu próprio agente responda, liste o canal em `~/.co/host.yaml`, em `listen:`, como `slack` e execute `co ai`, exatamente como no Feishu.
