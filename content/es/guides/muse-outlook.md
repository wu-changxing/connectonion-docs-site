---
title: "¿Cómo consulto Outlook para Muse sin marcar el correo como leído? | ConnectOnion"
description: "En las páginas públicas de Meta no encontramos un conector nativo de Outlook para Muse. La CLI permite consultar un aviso y dejarlo sin leer para el siguiente turno."
heading: "¿Cómo consulto Outlook para Muse sin marcar el correo como leído?"
lead: "En las páginas públicas de Meta no encontramos un conector nativo de Outlook para Muse. La CLI permite consultar un aviso y dejarlo sin leer para el siguiente turno."
source: "40a7bcc5155f"
anchors: ["install-connectonion","select-the-work-account","read-one-message","do-i-need-mcp-or-a-muse-skill","faq","will-my-team-see-the-message-as-read","related"]
---

## 1. Instala ConnectOnion

Usa Python 3.11 o posterior. Ejecuta los comandos en tu equipo o con un agente que tenga acceso a esa terminal. No hemos comprobado si el chat de Muse puede ejecutar co. [Muse Code](https://dev.meta.ai/docs/muse-code) es un agente de programación aparte.

```bash
pip install connectonion
co init
co commands
```

## 2. Elige la cuenta de trabajo

Revisa los permisos de Microsoft y localiza el correo por fecha, remitente y asunto.

```bash
co auth microsoft
co outlook inbox --unread
```

## 3. Lee un mensaje

Sustituye MESSAGE_ID por el ID completo del correo. Elimina firmas y datos personales del fragmento que vayas a compartir.

```bash
co outlook read MESSAGE_ID
```

## 4. ¿Hace falta un servidor MCP o una habilidad específica?

Basta con la CLI. Para Muse y Muse Code, copia la habilidad común `connectonion-cli` en `~/.muse/skills/` según la [guía de integraciones](/guides/muse-integrations). Los permisos se conceden por separado. `co skills link` sirve para Claude Code y Codex. [CLI frente a MCP](/guides/cli-vs-mcp)

## Preguntas frecuentes

### ¿Seguirá sin leer para mis compañeros?

Este comando conserva el estado, aunque otro cliente de correo puede cambiarlo.

## Guías relacionadas

- [Outlook CLI](/cli/outlook)
- [Muse × Google Calendar](/guides/muse-google-calendar)
