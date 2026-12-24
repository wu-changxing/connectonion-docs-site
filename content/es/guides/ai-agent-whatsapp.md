---
title: "Conectar Claude Code o Codex con WhatsApp por QR | ConnectOnion"
description: "co whatsapp vincula un número como dispositivo adicional con un código QR, guarda cada mensaje en ~/.co/inbox/whatsapp/ y permite que un agente reciba, responda y envíe desde la terminal."
heading: "Cómo conectar Codex, Claude Code o cualquier agente de IA con WhatsApp"
lead: "co whatsapp vincula un número como dispositivo adicional con un código QR, guarda cada mensaje en ~/.co/inbox/whatsapp/ y permite que un agente reciba, responda y envíe desde la línea de comandos."
source: "5444002be1e5"
anchors: ["install-the-whatsapp-extra","link-the-number","check-the-setup","receive-and-reply","let-an-agent-answer-every-message","faq","does-the-agent-answer-in-groups","is-this-the-official-whatsapp-business-api","can-it-edit-or-delete-what-it-sent","can-it-create-groups","do-i-need-a-whatsapp-mcp-server","is-there-a-skill-for-whatsapp","related"]
---

Instala el extra de WhatsApp con `pip install 'connectonion[whatsapp]'`, ejecuta `co whatsapp listen` y escanea el código QR desde WhatsApp (Ajustes → Dispositivos vinculados → Vincular un dispositivo). Cada mensaje se guarda en `~/.co/inbox/whatsapp/`. El agente toma el siguiente mensaje con `co whatsapp receive` y contesta con `co whatsapp reply`. El dispositivo vinculado ve todos los chats de ese número, así que usa uno destinado al agente.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala el extra de WhatsApp

Necesita la biblioteca del sistema libmagic. Si falta, el primer `co whatsapp listen` se detiene y te indica el comando para tu plataforma.

```bash
pip install 'connectonion[whatsapp]'
```

## 2. Vincula el número

En la terminal aparece un código QR. En el teléfono: Ajustes → Dispositivos vinculados → Vincular un dispositivo. La vinculación se guarda en `~/.co/inbox/whatsapp/session.db`.

```bash
co whatsapp listen
```

## 3. Comprueba la configuración

`check` indica lo que falta: el extra, un dispositivo sin vincular o el proceso de escucha.

```bash
co whatsapp check
```

## 4. Recibe y responde

`receive` imprime el siguiente mensaje como una línea JSON y lo saca de la cola.

```bash
co whatsapp receive
co whatsapp reply <message-id> "On it."
co whatsapp send <chat> "Deploy finished."
```

## 5. Deja que un agente conteste cada mensaje

`consume` ejecuta un comando por mensaje, con el mensaje en stdin, y responde con su stdout.

```bash
co whatsapp consume -- claude -p
# or with Codex
co whatsapp consume -- codex exec -
```

## Preguntas frecuentes

### ¿Contesta el agente en los grupos?

Un mensaje de grupo se considera dirigido al agente cuando menciona con @ el número vinculado, responde a algo que dijo o contiene su número. Activa `mention_only` en el canal y el agente contestará solo a esos; si lo dejas desactivado, contesta a todo lo que se escriba en el grupo.

### ¿Es la API oficial de WhatsApp Business?

No. Vincula un dispositivo adicional, el mismo mecanismo que WhatsApp Web, así que ve todos los chats en los que está ese número. Usa un número destinado al agente.

### ¿Puede editar o eliminar lo que envió?

Sí. `co whatsapp edit` sustituye el texto de un mensaje enviado por esta cuenta, `co whatsapp delete` elimina uno para todos y `co whatsapp react` reacciona a cualquier mensaje.

### ¿Puede crear grupos?

Sí. `co whatsapp group create` crea un grupo con las personas que indiques, y `co whatsapp group add` añade personas a un grupo que administra la cuenta.

### ¿Necesito un servidor MCP de WhatsApp?

No. `co whatsapp` es un comando normal. `co whatsapp --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para WhatsApp?

Todavía no. Pídele a tu agente que lea `co whatsapp --help`, que explica todas las opciones.

## Relacionado

- [CLI de WhatsApp](/cli/whatsapp)
- [Conectar un agente de IA con Telegram, Discord, Feishu o SMS](/guides/ai-agent-chat-apps)

Actualizado el 2026-12-23. Comandos comprobados con ConnectOnion 1.8.8.
