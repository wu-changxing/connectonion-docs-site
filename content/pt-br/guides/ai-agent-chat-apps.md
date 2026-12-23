---
title: "Conectar um agente de IA ao Telegram, Discord, Feishu ou SMS | ConnectOnion"
description: "Cada app de chat vira uma caixa de entrada de arquivos que o agente lê com receive e responde com reply: co telegram, co discord, co feishu, co lark e co sms. A conexão parte do seu computador, então não há webhook público."
heading: "Como conectar um agente de IA ao Telegram, Discord, Feishu ou SMS"
lead: "Cada app de chat vira uma caixa de entrada de arquivos que o agente lê com receive e responde com reply: co telegram, co discord, co feishu, co lark e co sms. A conexão parte do seu computador, então não há webhook público."
source: "c7bb41be0828"
anchors: ["telegram","discord-experimental","feishu-or-lark","sms","answer-every-message-with-an-agent","faq","do-i-need-a-server-or-public-url","does-it-use-openonion-credits","which-verbs-are-the-same-across-apps","which-parts-are-experimental","related"]
---

Cada app de chat é um comando `co` que transforma um bot em uma caixa de entrada de arquivos: `co telegram`, `co discord`, `co feishu` (e `co lark`) e `co sms`. `listen` mantém a conexão e grava cada mensagem em `~/.co/inbox/`, `receive` entrega a próxima ao agente como uma linha JSON e `reply` responde a ela. A conexão parte do seu lado, então você não hospeda um servidor de webhook nem abre um endpoint público.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Telegram

Crie um bot com o @BotFather e coloque o token em `~/.co/keys.env` como `TELEGRAM_BOT_TOKEN`. O envio é estável; listen, receive e reply são experimentais.

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram listen
co telegram receive
```

## 2. Discord (experimental)

Crie uma aplicação em discord.com/developers, adicione um bot e coloque o token em `~/.co/keys.env` como `DISCORD_BOT_TOKEN`. A escuta usa o Gateway do Discord, então não há endpoint público.

```bash
co discord check
co discord listen
co discord receive
```

## 3. Feishu ou Lark

`co auth feishu` imprime um QR code; escaneie-o e a aplicação do bot é criada no seu próprio tenant. Ele usa a conexão longa do SDK oficial, então funciona atrás de NAT.

```bash
pip install lark-oapi
co auth feishu
co feishu listen
```

## 4. SMS

Pareie um celular Android com o OpenOnion Messages. O celular recebe uma credencial que só permite envio; os SMS são descriptografados localmente.

```bash
co sms pair
co sms inbox --pending
```

## 5. Responda a cada mensagem com um agente

Todas as caixas de entrada têm os mesmos verbos. `consume` executa um comando por mensagem e responde com o stdout dele.

```bash
co telegram consume -- claude -p
co feishu consume -- claude -p
```

## Perguntas frequentes

### Preciso de um servidor ou de uma URL pública?

Não. No Telegram, no Discord e no Feishu, a conexão parte da sua máquina para a plataforma, então tudo funciona em um notebook atrás de NAT.

### Isso usa créditos da OpenOnion?

Telegram, Discord e Feishu chamam a plataforma diretamente com o seu próprio bot, então não há crédito nem credencial da OpenOnion envolvidos.

### Quais verbos são iguais em todos os apps?

`listen`, `receive`, `send`, `reply`, `done`, `check`, `ls`, `chats`, `log` e `consume`, no Telegram, Discord, Feishu e Lark (e no WhatsApp).

### Quais partes são experimentais?

O `co discord` inteiro e, no Telegram, listen, receive e reply. Os dois foram testados com simulações, ainda não com um bot real, e avisam isso na própria ajuda.

## Veja também

- [Bot do Telegram para Claude Code e Codex](/guides/claude-code-telegram)
- [Bot do Discord para Claude Code e Codex](/guides/claude-code-discord)
- [Conectar o Claude Code ou o Codex ao Slack sem servidor MCP](/guides/claude-code-slack)
- [CLI do Feishu](/cli/feishu)
- [CLI de SMS](/cli/sms)
- [Conectar um agente de IA ao WhatsApp](/guides/ai-agent-whatsapp)

Atualizado em 2026-09-26. Comandos verificados no ConnectOnion 1.8.8.
