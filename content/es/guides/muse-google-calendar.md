---
title: "¿Cómo consulto la próxima cita de Google Calendar para Muse? | ConnectOnion"
description: "Muse tiene un conector de Google Calendar. Si preparas el orden del día con un script, usa la CLI para identificar una reunión concreta por su ID."
heading: "¿Cómo consulto la próxima cita de Google Calendar para Muse?"
lead: "Muse tiene un conector de Google Calendar. Si preparas el orden del día con un script, usa la CLI para identificar una reunión concreta por su ID."
source: "376498580dbe"
anchors: ["install-connectonion","check-todays-schedule","verify-the-next-meeting","do-i-need-mcp-or-a-muse-skill","faq","can-i-use-the-row-number","related"]
---

## 1. Instala ConnectOnion

Usa Python 3.11 o posterior. Ejecuta los comandos en tu equipo o con un agente que tenga acceso a esa terminal. No hemos comprobado si el chat de Muse puede ejecutar co. [Muse Code](https://dev.meta.ai/docs/muse-code) es un agente de programación aparte.

```bash
pip install connectonion
co init
co commands
```

## 2. Comprueba el calendario principal

Autoriza tu cuenta de trabajo y compara las citas de hoy con la vista del calendario.

```bash
co auth google
co gcalendar today
```

## 3. Abre la convocatoria

Lista dos semanas, sustituye EVENT_ID por el identificador de la cita y ejecuta la segunda línea. Revisa la hora y la zona horaria.

```bash
co gcalendar list --days 14
co gcalendar read EVENT_ID
```

## 4. ¿Hace falta un servidor MCP o una habilidad específica?

Basta con la CLI. Para Muse y Muse Code, copia la habilidad común `connectonion-cli` en `~/.muse/skills/` según la [guía de integraciones](/guides/muse-integrations). Los permisos se conceden por separado. `co skills link` sirve para Claude Code y Codex. [CLI frente a MCP](/guides/cli-vs-mcp)

## Preguntas frecuentes

### ¿Sirve el número de fila?

Usa el ID del evento. Una nueva cita puede alterar el orden.

## Guías relacionadas

- [Google Calendar CLI](/cli/gcalendar)
- [Muse × Gmail](/guides/muse-gmail)
