---
title: "¿Qué es un kit CLI para agentes (agent CLI harness)? | ConnectOnion"
description: "Un kit CLI para agentes es un conjunto de herramientas de línea de comandos que un agente de IA ejecuta para llegar al correo, apps de chat, un navegador, archivos y servidores. Cómo funciona y qué incluye ConnectOnion."
heading: "¿Qué es un kit CLI para agentes (agent CLI harness)?"
lead: "Un kit CLI para agentes es un conjunto de herramientas de línea de comandos que un agente de IA ejecuta para llegar al correo, apps de chat, un navegador, archivos y servidores. Cómo funciona y qué incluye ConnectOnion."
source: "61e2eb76c50e"
anchors: ["install-the-harness","give-the-agent-an-identity","connect-the-services-it-needs","hand-it-to-your-coding-agent","see-everything-it-can-do","faq","why-commands-instead-of-an-sdk","which-agents-can-use-an-agent-cli-harness","what-does-the-connectonion-harness-connect-to","is-connectonion-open-source","related"]
---

Un kit CLI para agentes es un conjunto de herramientas de línea de comandos que un agente de IA ejecuta para llegar a servicios reales: correo, apps de chat, un navegador, archivos y servidores. Cada capacidad es un comando de shell normal, así que puede usarla cualquier agente capaz de ejecutar un shell, incluidos Claude Code, Codex y los agentes que construyas tú. Una persona puede ejecutar el mismo comando para ver exactamente lo que ve el agente. ConnectOnion es un kit CLI para agentes de código abierto, y todos sus comandos empiezan por `co`.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala el kit

ConnectOnion estable 1.9.8 es un paquete de Python (3.11 o posterior) que instala el comando `co`.

```bash
pip install connectonion
```

## 2. Dale una identidad al agente

`co init` crea un par de claves y una dirección 0x, inicia sesión en OpenOnion con $5 de crédito para modelos y le da un buzón al agente.

```bash
co init
```

## 3. Conecta los servicios que necesita

Cada servicio es un comando: `co auth google` para Gmail, Calendar y Drive, `co auth microsoft` para Outlook, `co whatsapp listen` para WhatsApp, `co browser` para un navegador real.

```bash
co auth google
co gmail inbox
co browser go_to https://example.com
```

## 4. Pásaselo a tu agente de programación

`co skills link` enlaza en Claude Code y Codex las skills incluidas en ConnectOnion, para que sepan qué comando `co` ejecutar.

```bash
co skills link
```

## 5. Mira todo lo que puede hacer

`co commands` imprime cada comando y subcomando con un resumen de una línea. Hay 42 comandos de primer nivel.

```bash
co commands
```

## Preguntas frecuentes

### ¿Por qué comandos y no un SDK?

Un comando funciona con cualquier agente que tenga un shell, no solo con los agentes escritos en un lenguaje. Su salida es texto que puedes leer, encadenar con una tubería y registrar, y puedes ejecutarlo tú para comprobar qué hizo el agente. ConnectOnion también incluye un SDK de Python para construir tu propio agente, y el SDK expone las mismas capacidades como herramientas.

### ¿Qué agentes pueden usar un kit CLI para agentes?

Cualquier agente que pueda ejecutar comandos de shell: Claude Code, Codex, Cursor y agentes de programación similares, el propio `co ai` de ConnectOnion o un script. `co skills link` añade las skills de ConnectOnion a Claude Code y Codex.

### ¿Con qué se conecta el kit de ConnectOnion?

Gmail, Google Calendar, Meet, Drive y YouTube; el correo, los contactos, el calendario de Outlook y las reuniones de Teams; WhatsApp, Telegram, Discord, Feishu, Lark y SMS; un navegador real con sesión iniciada; un NAS de Synology; agentes remotos; y servidores tuyos. También le da al agente su propia dirección, su buzón y su memoria.

### ¿Es ConnectOnion de código abierto?

Sí. Tiene licencia Apache-2.0. El código fuente está en github.com/openonion/connectonion y el paquete está en PyPI como connectonion.

## Relacionado

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [Todos los comandos co](/cli)
- [Inicio rápido](/quickstart)
- [Conectar Claude Code o Codex con Gmail](/guides/claude-code-gmail)
- [Conectar Claude Code o Codex con Outlook](/guides/claude-code-outlook)

Actualizado el 2026-09-26. Comandos comprobados con ConnectOnion 1.8.8.
