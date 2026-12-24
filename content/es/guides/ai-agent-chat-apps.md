---
title: "Conectar un agente de IA con Telegram, Discord, Feishu o SMS | ConnectOnion"
description: "Cada app de chat pasa a ser una bandeja de archivos que el agente lee con receive y contesta con reply: co telegram, co discord, co feishu, co lark y co sms. Las conexiones son salientes: sin webhook público."
heading: "Cómo conectar un agente de IA con Telegram, Discord, Feishu o SMS"
lead: "Cada app de chat pasa a ser una bandeja de archivos que el agente lee con receive y contesta con reply: co telegram, co discord, co feishu, co lark y co sms. Las conexiones son salientes, así que no hace falta un webhook público."
source: "c7bb41be0828"
anchors: ["telegram","discord-experimental","feishu-or-lark","sms","answer-every-message-with-an-agent","faq","do-i-need-a-server-or-public-url","does-it-use-openonion-credits","which-verbs-are-the-same-across-apps","which-parts-are-experimental","related"]
---

Cada app de chat es un comando `co` que convierte un bot en una bandeja de entrada de archivos: `co telegram`, `co discord`, `co feishu` (y `co lark`) y `co sms`. `listen` mantiene la conexión y guarda cada mensaje en `~/.co/inbox/`, `receive` le entrega al agente el siguiente como una línea JSON y `reply` lo contesta. La conexión sale de tu equipo, así que no tienes que alojar un servidor de webhooks ni abrir un endpoint público.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Telegram

Crea un bot con @BotFather y guarda su token en `~/.co/keys.env` como `TELEGRAM_BOT_TOKEN`. El envío es estable; listen, receive y reply son experimentales.

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram listen
co telegram receive
```

## 2. Discord (experimental)

Crea una aplicación en discord.com/developers, añade un bot y guarda su token en `~/.co/keys.env` como `DISCORD_BOT_TOKEN`. La escucha usa el Gateway de Discord, así que no necesita un endpoint público.

```bash
co discord check
co discord listen
co discord receive
```

## 3. Feishu o Lark

`co auth feishu` muestra un código QR; escanéalo y la aplicación del bot se crea en tu propia organización. Usa la conexión persistente del SDK oficial, así que funciona detrás de un NAT.

```bash
pip install lark-oapi
co auth feishu
co feishu listen
```

## 4. SMS

Vincula un teléfono Android con OpenOnion Messages. El teléfono recibe una credencial que solo permite subir datos; los SMS se descifran en tu equipo.

```bash
co sms pair
co sms inbox --pending
```

## 5. Contesta cada mensaje con un agente

Todas las bandejas usan los mismos verbos. `consume` ejecuta un comando por mensaje y responde con su stdout.

```bash
co telegram consume -- claude -p
co feishu consume -- claude -p
```

## Preguntas frecuentes

### ¿Necesito un servidor o una URL pública?

No. En Telegram, Discord y Feishu la conexión con la plataforma es saliente, así que funciona en una computadora portátil detrás de un NAT.

### ¿Consume créditos de OpenOnion?

Telegram, Discord y Feishu llaman directamente a la plataforma con tu propio bot, así que no intervienen créditos ni credenciales de OpenOnion.

### ¿Qué verbos son iguales en todas las apps?

`listen`, `receive`, `send`, `reply`, `done`, `check`, `ls`, `chats`, `log` y `consume`, en Telegram, Discord, Feishu y Lark (y WhatsApp).

### ¿Qué partes son experimentales?

`co discord` entero, y listen, receive y reply de Telegram. Ambos se han probado con simulaciones y todavía no con un bot real, y su propia ayuda lo indica.

## Relacionado

- [Bot de Telegram para Claude Code y Codex](/guides/claude-code-telegram)
- [Bot de Discord para Claude Code y Codex](/guides/claude-code-discord)
- [Conectar Claude Code o Codex con Slack sin servidor MCP](/guides/claude-code-slack)
- [CLI de Feishu](/cli/feishu)
- [CLI de SMS](/cli/sms)
- [Conectar un agente de IA con WhatsApp](/guides/ai-agent-whatsapp)

Actualizado el 2026-09-26. Comandos comprobados con ConnectOnion 1.8.8.
