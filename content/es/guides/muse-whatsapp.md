---
title: "Conectar Muse con WhatsApp: chat y bandeja | ConnectOnion"
description: "Chatear con Muse en WhatsApp y leer una bandeja de entrada son tareas distintas. Cómo co whatsapp vincula un número dedicado y qué riesgos conviene revisar antes."
heading: "¿Cómo conecto Muse con WhatsApp?"
lead: "Chatear con Muse en WhatsApp y leer una bandeja de entrada son tareas distintas. Cómo co whatsapp vincula un número dedicado y qué riesgos conviene revisar antes."
source: "bbe2e69fa479"
anchors: ["decide-whether-to-link-a-number","link-the-dedicated-phone","check-one-incoming-message","do-i-need-a-muse-mcp-server-or-skill","faq","will-muse-answer-my-whatsapp-messages-automatically","can-i-link-only-one-group","related"]
---

Para chatear con Muse, empieza por la [página de Muse de Meta](https://ai.meta.com/muse/). Para eso no necesitas ConnectOnion. Para leer en una terminal los mensajes de WhatsApp que recibes, `co whatsapp` vincula un dispositivo adicional. No reenvía mensajes a Muse. No hemos verificado que Muse pueda ejecutar la CLI.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Decide si quieres vincular un número

Usa un número dedicado, nunca un número personal ni el número principal de un empleado. El dispositivo vinculado puede ver todos los chats de la cuenta. Automatizar la app de consumo infringe la Business Messaging Policy de WhatsApp, y Meta puede bloquear el número. Lee la [advertencia de la CLI de WhatsApp](/cli/whatsapp) antes de vincularlo. Para la mensajería con clientes, es mejor la API oficial, WhatsApp Cloud API.

## 2. Vincula el teléfono dedicado

Instala primero libmagic (`brew install libmagic` en macOS, `apt install libmagic1` en Debian o Ubuntu). Instala el extra de WhatsApp e inicia el proceso de escucha. En el teléfono dedicado, abre Dispositivos vinculados, elige Vincular un dispositivo y escanea el código QR de la terminal. Deja en marcha el proceso de escucha.

```bash
pip install 'connectonion[whatsapp]'
co whatsapp listen
```

## 3. Comprueba un mensaje entrante

Envía un mensaje de prueba al número dedicado. En otra terminal del mismo equipo, comprueba la conexión y toma el siguiente mensaje de la cola como JSON. Verifica el remitente y el texto antes de compartir nada con un agente. Ninguno de los dos comandos envía una respuesta.

```bash
co whatsapp check
co whatsapp receive
```

## 4. ¿Necesito un servidor MCP o una skill para Muse?

Empieza por la CLI de la app que necesites. Un agente con acceso a un shell puede ejecutarla directamente. `co skills link` enlaza en Claude Code y Codex las skills incluidas en ConnectOnion. No configura Muse. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

## Preguntas frecuentes

### ¿Contestará Muse mis mensajes de WhatsApp automáticamente?

No. El proceso de escucha pone los mensajes en una cola local. Un programa aparte tendría que leerlos y decidir cómo responder.

### ¿Puedo vincular un solo grupo?

Al vincularlo, el dispositivo adicional obtiene acceso a los chats de la cuenta. Un filtro por grupo en la cola no puede limitar ese acceso.

## Relacionado

- [CLI de WhatsApp](/cli/whatsapp)
- [Integraciones de Muse](/guides/muse-integrations)
- [Muse y WeChat](/guides/muse-wechat)

Actualizado el 2026-12-23. Los comandos se comprobaron con la ayuda de la CLI de ConnectOnion y las guías de cada app. No hemos probado ejecutar co desde Muse.
