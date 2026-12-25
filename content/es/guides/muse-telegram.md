---
title: "¿Cómo pruebo un bot de Telegram para Muse? | ConnectOnion"
description: "No encontramos un conector de Telegram en la documentación pública de Muse de Meta. Prueba la recepción experimental con un bot propio."
heading: "¿Cómo pruebo un bot de Telegram para Muse?"
lead: "No encontramos un conector de Telegram en la documentación pública de Muse de Meta. Prueba la recepción experimental con un bot propio."
source: "d5fb206eec37"
anchors: ["install-connectonion","prepare-a-test-bot","check-a-direct-message","do-i-need-mcp-or-a-muse-skill","faq","will-muse-reply-automatically","related"]
---

## 1. Instala ConnectOnion

Usa Python 3.11 o posterior. Ejecuta los comandos en tu equipo o con un agente que tenga acceso a esa terminal. No hemos comprobado si el chat de Muse puede ejecutar co. [Muse Code](https://dev.meta.ai/docs/muse-code) es un agente de programación aparte.

```bash
pip install connectonion
co init
co commands
```

## 2. Prepara el bot

Créalo con BotFather y guarda TELEGRAM_BOT_TOKEN en tu equipo siguiendo la guía de la CLI. Nunca lo pegues en el chat.

```bash
co telegram check
co telegram listen
```

## 3. Envía una frase de prueba

Deja abierta la primera terminal y escribe al bot por privado. Comprueba el remitente y el texto desde otra terminal.

```bash
co telegram ls
```

## 4. ¿Hace falta un servidor MCP o una habilidad específica?

Basta con la CLI. Para Muse y Muse Code, copia la habilidad común `connectonion-cli` en `~/.muse/skills/` según la [guía de integraciones](/guides/muse-integrations). Los permisos se conceden por separado. `co skills link` sirve para Claude Code y Codex. [CLI frente a MCP](/guides/cli-vs-mcp)

## Preguntas frecuentes

### ¿Responderá Muse automáticamente?

Consultar la cola no envía respuestas. El bot tampoco puede abrir tus conversaciones personales.

## Guías relacionadas

- [Telegram CLI](/cli/telegram)
- [Muse × Feishu/Lark](/guides/muse-feishu)
