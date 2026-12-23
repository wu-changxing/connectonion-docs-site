---
title: "Conectar Claude Code o Codex con Feishu o Lark | ConnectOnion"
description: "Escanea un código QR para crear un bot de Feishu o Lark y deja que Claude Code o Codex reciba y conteste sus mensajes desde tu equipo. Sin URL pública."
heading: "Cómo conectar Claude Code o Codex con Feishu o Lark"
lead: "Escanea un código QR para crear un bot de Feishu o Lark y deja que Claude Code o Codex reciba y conteste sus mensajes desde tu equipo. Sin URL pública."
source: "4c85f85cbe00"
anchors: ["install-co-and-create-the-bot","add-the-bot-to-a-group-and-check-it","receive-and-reply","let-an-agent-answer","faq","do-i-need-a-server-or-a-public-address","should-i-use-co-feishu-or-lark-cli","can-it-edit-or-delete-messages","who-can-make-the-agent-do-things","do-i-need-a-feishu-mcp-server","is-there-a-skill-for-feishu","related"]
---

Ejecuta `co auth feishu` y escanea el código QR. Eso crea un bot en tu propio espacio de trabajo de Feishu o Lark y guarda sus credenciales en tu equipo. Añade el bot a un grupo, y Claude Code o Codex podrá recibir sus mensajes y responder con `co feishu`. Sirve para conversar con un bot. Para documentos, calendarios y aprobaciones, la herramienta de la propia Lark, [lark-cli](https://github.com/larksuite/cli), hace más.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co y crea el bot

Escanea el código con Feishu o Lark y apruébalo. Para usar un bot que ya tienes, añade `--app-id cli_…`.

```bash
pip install connectonion
co init
co skills link
co auth feishu
```

![co feishu --help lista listen, receive, send, reply y consume, e indica que edit, delete y react no están implementados](/guides-img/feishu.png)

## 2. Añade el bot a un grupo y compruébalo

Menciona al bot en el grupo o envíale un mensaje directo. Si falta algo, `check` te dice qué es.

```bash
co feishu check
```

## 3. Recibe y responde

`receive` imprime el siguiente mensaje como una línea de JSON. Usa su `id` para responder en el mismo chat.

```bash
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. Deja que conteste un agente

`consume` ejecuta un comando por cada mensaje y envía de vuelta lo que imprime. Empieza con `--once`, que atiende un solo mensaje.

```bash
co feishu consume --once claude -p
co feishu consume -- codex exec -
```

## Preguntas frecuentes

### ¿Necesito un servidor o una dirección pública?

No. El bot se conecta desde tu equipo, así que deja de contestar cuando el equipo está apagado o en reposo.

### ¿Uso co feishu o lark-cli?

Usa `co feishu` cuando quieras que un agente mantenga una conversación con los mismos comandos que usa en WhatsApp, Slack y Telegram. Usa lark-cli para trabajar con documentos, hojas de cálculo, calendarios y tareas.

### ¿Puede editar o eliminar mensajes?

En Feishu y Lark todavía no. Esos comandos dan error y no envían nada.

### ¿Quién puede hacer que el agente actúe?

Cualquiera que pueda escribirle al bot. Ejecuta `consume` con un agente que solo tenga el acceso que deberían tener esas personas.

### ¿Necesito un servidor MCP de Feishu?

No. `co feishu` es un comando normal. `co feishu --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Feishu?

Sí, `co-inbox`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co feishu`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [Versión en chino: cómo conectar Codex y Claude Code con Feishu](/zh/guides/claude-code-feishu)
- [Referencia de co feishu y co lark](/cli/feishu)
- [Conectar Claude Code o Codex con Slack sin servidor MCP](/guides/claude-code-slack)

Actualizado el 2026-12-22. Las capturas son de ConnectOnion 1.9.9a5 en un Mac. Los comandos se comprobaron con la ayuda de la versión estable 1.9.8.
