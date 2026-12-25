---
title: "¿Cómo conecto Muse con Feishu o Lark? | ConnectOnion"
description: "En la documentación pública de Meta no encontramos un conector de Muse para Feishu o Lark. Puedes recoger las menciones a un bot en tu equipo."
heading: "¿Cómo conecto Muse con Feishu o Lark?"
lead: "En la documentación pública de Meta no encontramos un conector de Muse para Feishu o Lark. Puedes recoger las menciones a un bot en tu equipo."
source: "21191cf5ca9d"
anchors: ["install-connectonion","authorize-the-bot","verify-a-mention","do-i-need-mcp-or-a-muse-skill","faq","can-i-read-an-entire-groups-history","related"]
---

## 1. Instala ConnectOnion

Usa Python 3.11 o posterior. Ejecuta los comandos en tu equipo o con un agente que tenga acceso a esa terminal. No hemos comprobado si el chat de Muse puede ejecutar co. [Muse Code](https://dev.meta.ai/docs/muse-code) es un agente de programación aparte.

```bash
pip install connectonion
co init
co commands
```

## 2. Autoriza el bot

Escanea el QR e invita al bot a un grupo de pruebas. Para Lark usa sus propias credenciales y sustituye la última línea por `co lark listen`.

```bash
co auth feishu
co feishu listen
```

## 3. Comprueba la mención

Deja la sesión abierta y menciona al bot con una frase de prueba. En otra terminal comprueba el grupo y el remitente. En Lark usa `co lark ls`.

```bash
co feishu ls
```

## 4. ¿Hace falta un servidor MCP o una habilidad específica?

Basta con la CLI. Para Muse y Muse Code, copia la habilidad común `connectonion-cli` en `~/.muse/skills/` según la [guía de integraciones](/guides/muse-integrations). Los permisos se conceden por separado. `co skills link` sirve para Claude Code y Codex. [CLI frente a MCP](/guides/cli-vs-mcp)

## Preguntas frecuentes

### ¿Veré el historial del grupo?

Solo verás los mensajes pendientes que recibió el bot. Consultarlos no los retira de la cola ni envía respuestas.

## Guías relacionadas

- [Feishu/Lark CLI](/cli/feishu)
- [Muse × Slack](/guides/muse-slack)
