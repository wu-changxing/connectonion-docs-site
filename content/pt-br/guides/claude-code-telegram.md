---
title: "Bot do Telegram para Claude Code e Codex: avisos e respostas | ConnectOnion"
description: "Crie um bot do Telegram com o BotFather, salve o token e deixe o Claude Code ou o Codex enviar notificações ou responder a mensagens pelo seu computador com o co telegram."
heading: "Bot do Telegram para Claude Code e Codex: envie notificações e responda a mensagens"
lead: "Crie um bot do Telegram com o BotFather, salve o token e deixe o Claude Code ou o Codex enviar notificações ou responder a mensagens pelo seu computador com o co telegram."
source: "924d5effb313"
anchors: ["install-connectonion","create-a-bot-and-save-its-token","check-the-bot","find-your-chat-id","send-a-message","let-claude-answer-messages","faq","do-i-need-a-server-or-a-webhook","why-does-the-bot-ignore-messages-in-a-group","what-if-my-computer-is-off","is-it-safe-to-let-claude-answer-everyone","do-i-need-a-telegram-mcp-server","is-there-a-skill-for-telegram","related"]
---

Crie um bot com o @BotFather no Telegram, coloque o token em `~/.co/keys.env` como `TELEGRAM_BOT_TOKEN` e execute `co telegram check`. Depois disso, o Claude Code ou o Codex pode enviar mensagens com `co telegram send`. Para que o Claude responda a quem escreve ao bot, execute `co telegram consume -- claude -p`. O envio é estável; receber e responder são experimentais.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o ConnectOnion

As chamadas vão direto ao Telegram com o seu próprio bot, então não usam créditos da OpenOnion.

```bash
pip install connectonion
```

## 2. Crie um bot e salve o token

Mande uma mensagem ao @BotFather, envie `/newbot` e siga as perguntas. Adicione ao arquivo env o token que ele der. Trate-o como uma senha.

```bash
# ~/.co/keys.env
TELEGRAM_BOT_TOKEN=123456789:your-token
```

## 3. Verifique o bot

Isto testa o token e não envia nada.

```bash
co telegram check
```

## 4. Descubra o ID do seu chat

Um bot não pode iniciar uma conversa. Primeiro, mande uma mensagem a ele pela sua própria conta do Telegram e depois retire essa mensagem da fila. O campo `chat` é o ID para o qual enviar.

```bash
co telegram receive
# {"id":"4242.7","chat":"4242","sender_name":"Ellis Yew","text":"hello",...}
```

## 5. Envie uma mensagem

Esta é a primeira tarefa útil para um agente de código: peça que ele avise você quando uma tarefa longa terminar.

```bash
co telegram send 4242 "The tests passed."
```

## 6. Deixe o Claude responder às mensagens

`consume` executa um comando para cada mensagem, com a mensagem na entrada padrão, e envia de volta o que o comando imprime. `--once` trata uma mensagem e para, o que é mais seguro para um primeiro teste.

```bash
co telegram consume --once claude -p
co telegram consume -- claude -p
```

## Perguntas frequentes

### Preciso de um servidor ou de um webhook?

Não. O processo de escuta pede mensagens novas ao Telegram a partir do seu computador. Se o bot já tiver um webhook, ou se um segundo processo de escuta usar o mesmo token, o Telegram recusa este.

### Por que o bot ignora mensagens em um grupo?

Por padrão, o Telegram só entrega a um bot comandos, menções e respostas a ele. Mude isso com `/setprivacy` no BotFather e depois adicione o bot ao grupo de novo.

### E se o meu computador estiver desligado?

O Telegram guarda as atualizações não lidas por um dia. Depois de uma pausa menor, a escuta recupera o que faltou; o que for mais antigo se perde.

### É seguro deixar o Claude responder a todo mundo?

Qualquer pessoa que encontre o bot pode mandar um prompt a ele. Teste com `--once` e não dê ao comando acesso a arquivos ou contas que um estranho não deveria alcançar.

### Preciso de um servidor MCP do Telegram?

Não. O `co telegram` é um comando comum. `co telegram --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Telegram?

Ainda não. Peça ao seu agente para ler `co telegram --help`, que explica todas as opções.

## Veja também

- [CLI do Telegram](/cli/telegram)
- [Conectar um agente de IA ao WhatsApp](/guides/ai-agent-whatsapp)
- [Conectar um agente de IA ao Telegram, Discord, Feishu ou SMS](/guides/ai-agent-chat-apps)

Atualizado em 2026-12-22. Comandos verificados no texto de ajuda do ConnectOnion 1.9.8.
