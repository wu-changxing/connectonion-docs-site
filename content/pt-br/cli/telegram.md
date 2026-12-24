---
title: "CLI do Telegram: envie e responda mensagens (co telegram) | ConnectOnion"
description: "Uma CLI do Telegram para um bot que é seu. Envie mensagens por um script ou deixe o Claude Code ou o Codex receber e responder. Sem webhook."
heading: "CLI do Telegram (`co telegram`)"
source: "d0be9b5c17ea"
anchors: ["setup","send-from-the-terminal","use-it-as-an-agent-tool","listen-the-bot-as-a-directory-of-files","upgrades-reach-the-listener"]
---

> **`send` é estável; `listen`, `receive`, `reply`, `done` e `consume` são experimentais**: testados com simulações, ainda não com um bot real. Editar, apagar e reagir não estão implementados, e os comandos avisam.

Envie uma mensagem de texto puro do Telegram pelo terminal ou por um agente, com um bot que é seu, e receba o que as pessoas enviam a ele como um diretório de arquivos. Isto chama o Telegram diretamente: não usa créditos OpenOnion nem uma credencial da OpenOnion.

## Configuração

1. Mande uma mensagem ao [@BotFather](https://t.me/BotFather) no Telegram e crie um bot.
2. Coloque o token do bot no seu arquivo global de credenciais:

   ```dotenv
   # ~/.co/keys.env
   TELEGRAM_BOT_TOKEN=123456789:your-token
   ```
3. Inicie uma conversa com o bot, adicione-o ao grupo de destino ou torne-o administrador do canal de destino. O Telegram recusa uma mensagem quando o bot não pode escrever ali.

O token é um segredo. `co status` e `co keys` mostram se ele foi encontrado, mas ocultam o valor por padrão. Use a opção explícita `--reveal` deles somente em um terminal privado, quando você precisar mesmo da credencial completa.

## Envie pelo terminal

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram send @my_channel "Version 1.7 is ready for review"
```

O primeiro argumento é um ID numérico de chat ou o nome de usuário de um canal. Os ids de grupos e canais começam com `-` (`-100123`) e são tratados como ids, não como opções. O comando sai com código 3 quando nenhum token está definido e com 1, o motivo do Telegram e `Next: co telegram check` quando o Telegram recusa, então os scripts sabem se a mensagem foi aceita.

## Use como ferramenta de agente

```python
from connectonion import Agent, send_telegram

agent = Agent("operator", tools=[send_telegram])
agent.input("Tell @my_channel that the deployment needs review")
```

Ou chame diretamente:

```python
from connectonion import send_telegram

result = send_telegram("@my_channel", "Deployment complete")
if not result["success"]:
    print(result["error"])
```

As mensagens são enviadas como texto puro; nenhum modo de interpretação de HTML ou Markdown é ativado.

## Escuta: o bot como um diretório de arquivos

O mesmo bot pode receber. `co telegram listen` faz long polling no `getUpdates` do Telegram com o mesmo token e grava cada mensagem em `~/.co/inbox/telegram/`: uma linha em `received.jsonl` (o log, nunca apagado) e um arquivo em `new/` (a fila). Qualquer coisa capaz de ler um arquivo pode responder. Os verbos são os mesmos do [`co feishu`](feishu.md), e o `send` acima continua exatamente como era:

```bash
co telegram check                  # token, listener, connection, unread count
co telegram listen                 # hold the long poll, write the directory; Ctrl-C stops
co telegram receive                # block for the next message, take it, print one JSON line
echo "on it" | co telegram reply -100123.55   # quotes the message it answers, in its chat
co telegram done -100123.55        # took it, decided not to answer
co telegram consume -- claude -p   # one command per message, stdout is the reply
co telegram ls                     # what is waiting
co telegram chats                  # which conversations exist
co telegram log -f                 # everything, as it arrives
```

```json
{"id":"-100123.55","chat":"-100123","thread":null,"sender":"4242","sender_name":"Ellis Yew",
 "text":"@OpsBot look at the deploy","kind":"text","quoted":null,"mentioned":true,
 "at":"2026-09-02T10:31:07Z"}
```

- **O id é `<chat>.<message_id>`.** O Telegram numera as mensagens por chat, então um `55` sozinho vindo de um segundo grupo teria sido descartado como duplicata do primeiro. `reply` converte o id de volta na citação que o Telegram espera.
- **`thread`** é o tópico do fórum quando o grupo tem tópicos; caso contrário, `null`.
- **`mentioned`** é verdadeiro em um chat privado e, em um grupo, quando a mensagem @menciona o nome de usuário do bot, é um `/command@YourBot` ou responde a uma mensagem do próprio bot. Com o modo de privacidade ativado (o padrão do BotFather), um grupo só entrega mesmo comandos, @menções e respostas ao bot; desative-o com `/setprivacy` e adicione o bot de novo se quiser que ele veja tudo.
- **`kind`** é `text`, ou o nome que o próprio Telegram dá ao que chegou: `photo`, `voice`, `document`, `sticker`… O texto é a legenda, ou `[photo]` quando não há legenda. O arquivo em si ainda não é baixado.

`receive` e `consume` iniciam um processo de escuta se não houver nenhum em execução. Com um token revogado ou digitado errado, esse processo é recusado em um segundo, e os dois comandos avisam e saem com código 3 em vez de esperar mensagens que não têm como chegar. O offset da consulta fica na memória de propósito: o Telegram guarda por um dia as atualizações não confirmadas, então um processo de escuta que ficou parado por uma hora recupera o atraso, e a caixa de entrada descarta o que já registrou. Um processo parado por mais de um dia perde o que chegou nesse meio-tempo; o Telegram não tem mais essas mensagens.

Duas falhas encerram o processo de escuta com código de saída 3 em vez de tentar de novo, porque nenhuma reinicialização as resolve: o token foi revogado (o Telegram responde 401) ou outra pessoa está lendo as atualizações deste bot (409: outro `co telegram listen` com o mesmo token ou um webhook definido no bot). O Telegram entrega cada atualização a um só leitor, então dois processos de escuta veriam, cada um, uma metade aleatória da conversa.

`co telegram edit`, `delete` e `react` existem para que os verbos sejam os mesmos de todos os outros provedores; eles verificam o suporte antes de exigir credenciais e saem com código `1` e `co telegram <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co telegram send`.

## Como as atualizações chegam ao processo de escuta

Um processo de escuta em execução mantém o código com que começou, então, depois de uma atualização, ele se reinicia no mesmo lugar assim que não houver nenhum envio em andamento, e `check` mostra as duas versões enquanto elas forem diferentes. Um processo de escuta iniciado antes do controle de versões não consegue fazer isso; substitua-o com um comando:

```bash
co telegram listen --restart     # stop the running listener, start a background one on the installed code
```

Os detalhes são os mesmos para todos os provedores; veja [WhatsApp: como as atualizações chegam ao processo de escuta](whatsapp.md#upgrades-reach-the-listener).

Para que o seu próprio agente responda, liste o canal em `~/.co/host.yaml`, em `listen:`, como `telegram` e execute `co ai`, exatamente como no Feishu.
