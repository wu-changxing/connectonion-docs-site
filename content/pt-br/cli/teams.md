---
title: "CLI do Microsoft Teams: ler e enviar chats (co teams) | ConnectOnion"
description: "Uma CLI do Microsoft Teams para contas corporativas ou de estudante. Leia chats, liste equipes e canais e envie uma mensagem depois de uma prévia."
heading: "CLI do Microsoft Teams (`co teams`)"
source: "56bb0ec049a3"
anchors: ["setup","terminal-usage","row-numbers-ids-and-safety","for-agents","what-it-does-not-do","when-it-refuses"]
---

Leia pelo terminal seus chats individuais, em grupo e de reuniões do Microsoft Teams, envie mensagens de texto simples com uma etapa de prévia e liste as equipes de que você participa e os canais delas, com o mesmo login corporativo ou de estudante de `co auth microsoft` (#1907). Os agentes têm o mesmo acesso com `Teams()`.

`check`, `chats`, `ls`, `read`, `teams` e `channels` são somente leitura. `send` imprime uma prévia por padrão e não envia nada até você passar `--yes`.

## Configuração

Conecte uma conta **corporativa ou de estudante** da Microsoft (Entra ID):

```bash
co auth microsoft
co teams check
```

`co teams check` inspeciona o token salvo, informa o tipo de tenant (`work_or_school` ou `personal`) e mostra quais dos quatro escopos delegados do Teams foram concedidos (`Chat.Read`, `ChatMessage.Send`, `Team.ReadBasic.All`, `Channel.ReadBasic.All`). Se a sua organização bloqueia o conjunto completo de consentimentos e você fez login com `co auth microsoft --core`, `Chat.Read` aparece com `✗` até que o seu tenant permita o login completo.

## Uso no terminal

```bash
co teams                                       # recent chats, numbered 1, 2, ...
co teams chats --unread --since 7d             # unread chats active in the last 7 days
co teams ls --ids                              # alias for chats, with full chat IDs
co teams read 1                                # read chat 1 as plain text, oldest first
co teams send 1 "RC27 is green"                # preview target chat ID and message text
co teams send 1 "RC27 is green" --yes          # actually post the message
co teams teams                                 # joined Teams, numbered 1, 2, ...
co teams channels 1                            # channels in team 1
```

Todo subcomando aceita `--json` para uma saída estruturada (com IDs, e com `Next:` enviado para `stderr`, para que `stdout` continue sendo JSON válido):

```bash
co teams check --json
co teams chats --limit 20 --json
co teams read 19:abc@thread.v2 --json
co teams send 19:abc@thread.v2 "On my way" --json
co teams teams --json
co teams channels <team-id> --json
```

## Números de linha, IDs e segurança

- `chats` (`ls`), `teams` e `channels` numeram suas linhas `1, 2, …` e ocultam os IDs longos do Graph, a menos que você passe `--ids`.
- Os números de linha ficam salvos por 15 minutos em `~/.co/teams-listings` (somente IDs, nunca o texto das mensagens nem os assuntos) e vinculados à conta da Microsoft selecionada. Trocar de conta ou listar de novo com resultado vazio invalida os números anteriores. Passe `--listing <id>` da linha `Listing:` para fixar uma lista específica entre comandos, ou passe diretamente o ID completo do chat ou da equipe no Graph.
- `chats` pede `GET /me/chats?$expand=lastMessagePreview&$orderby=lastMessagePreview/createdDateTime desc` e marca `[UNREAD]` sempre que `lastMessagePreview.createdDateTime` é mais recente que `viewpoint.lastMessageReadDateTime` (ou quando um chat com mensagem ainda não foi aberto).
- `read` busca `GET /chats/{id}/messages?$top={limit}`, remove as tags HTML, converte `@mentions` e nomes de anexos em texto simples e limpo e imprime as mensagens em ordem cronológica (as mais antigas primeiro).
- `send` exige `ChatMessage.Send`. Sem `--yes`, ele imprime o chat de destino e o texto da mensagem e sai com `0` sem chamar `POST /chats/{id}/messages`. Passe `-` (ou use um pipe na entrada padrão) para ler o corpo da mensagem de `stdin`.
- Se `send --yes` esgotar o tempo no transporte ou em um gateway intermediário depois de enviar a requisição, o `co teams` nunca sugere tentar de novo às cegas: a mensagem pode já ter sido entregue, então ele indica primeiro `co teams read`.

## Para agentes

```python
from connectonion import Agent, Teams

agent = Agent("teams-assistant", tools=[Teams()])
agent.input("Check my unread Teams chats from today and summarize them.")
```

`Teams()` aproveita o registro de credenciais, a renovação de tokens e as novas tentativas por limite de requisições do `Outlook`, sem expor os métodos de e-mail do `Outlook`. Seus métodos públicos são `check`, `list_chats`, `chat_items`, `read_chat`, `message_items`, `send_message`, `list_teams`, `team_items`, `list_channels` e `channel_items`.

Na política de aprovação de ferramentas, `Teams.send_message` (e `co teams send` no `bash`) é classificado como um efeito externo que exige aprovação humana (`ask`) e como uma ação `as_owner`: um turno de chat sem supervisão e que não seja do dono não consegue publicar mensagens em seu nome.

## O que ele não faz

- **Contas pessoais da Microsoft (`outlook.com`, `hotmail.com`, `live.com`):** as APIs de chat e de equipes do Teams no Microsoft Graph só funcionam em tenants Entra ID corporativos ou de estudante. As contas pessoais trazem o tenant MSA de consumidor `9188040d-6c67-4c5b-b112-36a304b66dad` (ou um tíquete compacto MSA) e são recusadas imediatamente, antes de chamar o Graph, em vez de prender você em um ciclo de reautenticação que não tem como dar certo.
- **Ler mensagens de canais sem consentimento do administrador do tenant:** `co teams channels` lista os canais de uma equipe com `Channel.ReadBasic.All`, que um usuário pode conceder sozinho. Ler as publicações e respostas de um canal (`GET /teams/{id}/channels/{id}/messages`) exige `ChannelMessage.Read.All`, que a Microsoft restringe ao consentimento do administrador do tenant, então o `co teams` não finge ler conversas de canais com um login de usuário comum.
- **Nenhum loop de consulta `co teams listen`:** os Termos de Uso das APIs da Microsoft e a política de consultas do Teams no Graph proíbem consultar os recursos do Teams mais de **uma vez por dia** para verificar mudanças. Loops de consulta contínua correm o risco de ter o acesso à API limitado ou suspenso, e as notificações de mudança do Graph exigem um endpoint de webhook público. Use `co teams chats` e `co teams read` sob demanda.

## Quando ele recusa

| Mensagem | O que fazer |
| --- | --- |
| `Microsoft Teams Graph APIs require a work or school Microsoft account … (tenant 9188040d-6c67-4c5b-b112-36a304b66dad)` | Faça login com uma conta corporativa ou de estudante de uma organização usando `co auth microsoft`; as APIs do Teams no Graph não aceitam contas pessoais `outlook.com` |
| `Missing Microsoft Chat.Read scope` / `Missing Microsoft ChatMessage.Send scope` | Execute `co auth microsoft` sem `--core`, para que os escopos do Teams sejam incluídos |
| `No recent Teams chats list` / `Listing unavailable, expired, or for another account` | Execute `co teams chats` (ou `co teams teams`) para obter números de linha novos, ou passe o ID completo do Graph |
| `Microsoft Teams did not confirm whether the message was sent` | Execute `co teams read <chat>` antes de enviar de novo: a mensagem pode já estar no chat |
