---
title: "Bot de Telegram para Claude Code y Codex: avisos y respuestas | ConnectOnion"
description: "Crea un bot de Telegram con BotFather, guarda su token y deja que Claude Code o Codex envíe notificaciones o conteste mensajes desde tu equipo con co telegram."
heading: "Bot de Telegram para Claude Code y Codex: envía notificaciones y contesta mensajes"
lead: "Crea un bot de Telegram con BotFather, guarda su token y deja que Claude Code o Codex envíe notificaciones o conteste mensajes desde tu equipo con co telegram."
source: "924d5effb313"
anchors: ["install-connectonion","create-a-bot-and-save-its-token","check-the-bot","find-your-chat-id","send-a-message","let-claude-answer-messages","faq","do-i-need-a-server-or-a-webhook","why-does-the-bot-ignore-messages-in-a-group","what-if-my-computer-is-off","is-it-safe-to-let-claude-answer-everyone","do-i-need-a-telegram-mcp-server","is-there-a-skill-for-telegram","related"]
---

Crea un bot con @BotFather en Telegram, guarda su token en `~/.co/keys.env` como `TELEGRAM_BOT_TOKEN` y ejecuta `co telegram check`. Claude Code o Codex puede entonces enviar mensajes con `co telegram send`. Para que Claude conteste a quienes escriben al bot, ejecuta `co telegram consume -- claude -p`. El envío es estable; recibir y responder son experimentales.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala ConnectOnion

Las llamadas van directamente a Telegram con tu propio bot, así que no gastan créditos de OpenOnion.

```bash
pip install connectonion
```

## 2. Crea un bot y guarda su token

Escríbele a @BotFather, envía `/newbot` y contesta a las preguntas. Añade el token que te da al archivo env. Trátalo como una contraseña.

```bash
# ~/.co/keys.env
TELEGRAM_BOT_TOKEN=123456789:your-token
```

## 3. Comprueba el bot

Esto prueba el token y no envía nada.

```bash
co telegram check
```

## 4. Averigua el ID de tu chat

Un bot no puede iniciar una conversación. Envíale primero un mensaje desde tu propia cuenta de Telegram y luego saca ese mensaje de la cola. El campo `chat` es el ID al que enviar.

```bash
co telegram receive
# {"id":"4242.7","chat":"4242","sender_name":"Ellis Yew","text":"hello",...}
```

## 5. Envía un mensaje

Es un buen primer encargo para un agente de programación: pídele que te avise cuando termine una tarea larga.

```bash
co telegram send 4242 "The tests passed."
```

## 6. Deja que Claude conteste mensajes

`consume` ejecuta un comando por cada mensaje, con el mensaje en la entrada estándar, y envía de vuelta lo que imprime el comando. `--once` atiende un mensaje y se detiene, que es la forma más segura de hacer la primera prueba.

```bash
co telegram consume --once claude -p
co telegram consume -- claude -p
```

## Preguntas frecuentes

### ¿Necesito un servidor o un webhook?

No. El proceso de escucha le pide a Telegram los mensajes nuevos desde tu equipo. Si el bot ya tiene un webhook, o si otro proceso de escucha usa el mismo token, Telegram rechaza este.

### ¿Por qué el bot ignora los mensajes de un grupo?

Por defecto, Telegram solo le pasa a un bot los comandos, las menciones y las respuestas a sus mensajes. Cámbialo con `/setprivacy` en BotFather y vuelve a añadir el bot al grupo.

### ¿Y si mi equipo está apagado?

Telegram conserva las novedades sin leer durante un día. Después de una pausa más corta, el proceso de escucha se pone al día; lo que sea más antiguo se pierde.

### ¿Es seguro dejar que Claude conteste a todo el mundo?

Cualquiera que encuentre el bot puede enviarle un prompt. Prueba con `--once` y no le des al comando acceso a archivos o cuentas a los que un desconocido no debería llegar.

### ¿Necesito un servidor MCP de Telegram?

No. `co telegram` es un comando normal. `co telegram --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Telegram?

Todavía no. Pídele a tu agente que lea `co telegram --help`, que explica todas las opciones.

## Relacionado

- [CLI de Telegram](/cli/telegram)
- [Conectar un agente de IA con WhatsApp](/guides/ai-agent-whatsapp)
- [Conectar un agente de IA con Telegram, Discord, Feishu o SMS](/guides/ai-agent-chat-apps)

Actualizado el 2026-12-22. Comandos comprobados con el texto de ayuda de ConnectOnion 1.9.8.
