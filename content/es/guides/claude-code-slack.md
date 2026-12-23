---
title: "Conectar Claude Code o Codex con Slack sin servidor MCP | ConnectOnion"
description: "Crea una app de Slack propia con co auth slack y deja que Claude Code o Codex lea el historial de los canales, busque mensajes y responda en hilos. Sin URL pública."
heading: "Conectar Claude Code o Codex con Slack sin servidor MCP"
lead: "Crea una app de Slack propia con co auth slack y deja que Claude Code o Codex lea el historial de los canales, busque mensajes y responda en hilos. Sin URL pública."
source: "a8d8d02fc648"
anchors: ["install-connectonion","create-the-slack-app-and-paste-its-tokens","invite-the-bot-and-check-it","read-and-search","ask-your-agent","reply-to-a-message","faq","how-is-this-different-from-the-slack-mcp-server","can-the-bot-read-every-channel","can-it-edit-or-delete-messages-or-send-files","can-claude-answer-slack-messages-on-its-own","is-there-a-skill-for-slack","related"]
---

Ejecuta `co auth slack`. Imprime un enlace que crea una app de Slack en tu espacio de trabajo con los ajustes ya rellenados, y luego te pide que pegues sus tokens. Invita al bot a un canal, y Claude Code o Codex podrá leer el historial, buscar y responder con `co slack`. La conexión sale de tu equipo, así que no necesitas URL pública ni servidor. `co slack` es experimental: pruébalo primero en un canal con poco movimiento.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala ConnectOnion

Los tokens de Slack se quedan en tu equipo y nunca se envían a OpenOnion.

```bash
pip install connectonion
```

## 2. Crea la app de Slack y pega sus tokens

Abre el enlace que se imprime, elige tu espacio de trabajo y crea la app. Después copia el token del bot (`xoxb-`) desde Install App y genera un token de nivel de app (`xapp-`) con `connections:write` en Basic Information. La búsqueda necesita además el token de usuario (`xoxp-`). Slack muestra dos avisos, sobre un manifiesto de terceros y sobre Socket Mode; ambos son normales.

```bash
co auth slack
```

## 3. Invita al bot y compruébalo

En Slack, escribe `/invite @YourBot` en cada canal que el bot deba leer. `check` prueba los tokens e indica los permisos que falten.

```bash
co slack check
co slack channels
```

## 4. Lee y busca

Estos comandos solo leen. El historial funciona en los canales en los que está el bot.

```bash
co slack history ops -n 20
co slack search "deploy failed" --in ops
```

## 5. Pídeselo a tu agente

Enlaza las skills y pídele a Claude Code o Codex algo como "lee los últimos 50 mensajes de #ops y lista las preguntas pendientes".

```bash
co skills link
```

## 6. Responde a un mensaje

`receive` imprime como una línea JSON el siguiente mensaje enviado al bot. `reply` contesta en el hilo de ese mensaje.

```bash
co slack receive
co slack reply <message-id> "On it."
```

## Preguntas frecuentes

### ¿En qué se diferencia del servidor MCP de Slack?

El servidor MCP de la propia Slack se conecta a través de tu cliente MCP y necesita la aprobación del administrador de tu espacio de trabajo. `co slack` usa una app de Slack que creas tú, y el agente lo llama como un comando de shell. Aun así, tu espacio de trabajo puede exigir aprobación para instalar una app.

### ¿Puede el bot leer todos los canales?

No. Lee los canales a los que lo han invitado. La búsqueda es distinta: usa tu token de usuario, así que encuentra lo que tú puedes ver en Slack.

### ¿Puede editar o eliminar mensajes, o enviar archivos?

Todavía no. Los comandos para editar, eliminar y reaccionar dan error y no envían nada. Responder con un archivo o una imagen tampoco es posible en Slack.

### ¿Puede Claude contestar mensajes de Slack por su cuenta?

Sí. `co slack consume -- claude -p` ejecuta Claude para cada mensaje dirigido al bot y publica lo que imprime. Eso significa que cualquiera que pueda escribirle al bot puede darle instrucciones, así que dale a ese proceso solo el acceso que necesita.

### ¿Hay una skill para Slack?

Sí, `co-slack`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co slack`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [CLI de Slack](/cli/slack)
- [Conectar un agente de IA con Telegram, Discord, Feishu o SMS](/guides/ai-agent-chat-apps)
- [CLI vs MCP](/guides/cli-vs-mcp)

Actualizado el 2026-12-22. Comandos comprobados con el texto de ayuda de ConnectOnion 1.9.8.
