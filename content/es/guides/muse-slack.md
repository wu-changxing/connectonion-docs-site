---
title: "¿Cómo preparo el cambio de turno con Muse y Slack? | ConnectOnion"
description: "Muse incluye un conector de Slack. Con la CLI experimental puedes recoger siempre los diez últimos mensajes del canal en un script local."
heading: "¿Cómo preparo el cambio de turno con Muse y Slack?"
lead: "Muse incluye un conector de Slack. Con la CLI experimental puedes recoger siempre los diez últimos mensajes del canal en un script local."
source: "c9b682a29f0d"
anchors: ["install-connectonion","identify-the-channel","review-ten-messages","do-i-need-mcp-or-a-muse-skill","faq","why-is-a-private-channel-missing","related"]
---

## 1. Instala ConnectOnion

Usa Python 3.11 o posterior. Ejecuta los comandos en tu equipo o con un agente que tenga acceso a esa terminal. No hemos comprobado si el chat de Muse puede ejecutar co. [Muse Code](https://dev.meta.ai/docs/muse-code) es un agente de programación aparte.

```bash
pip install connectonion
co init
co commands
```

## 2. Identifica el canal

Configura la aplicación de Slack, invita al bot y comprueba el espacio de trabajo y el nombre del canal.

```bash
co auth slack
co slack channels
```

## 3. Lee los avisos recientes

Sustituye ops por el nombre del canal. Los diez mensajes salen del más antiguo al más reciente. Revisa cuántas respuestas tiene cada incidencia.

```bash
co slack history ops -n 10
```

## 4. ¿Hace falta un servidor MCP o una habilidad específica?

Basta con la CLI. Para Muse y Muse Code, copia la habilidad común `connectonion-cli` en `~/.muse/skills/` según la [guía de integraciones](/guides/muse-integrations). Los permisos se conceden por separado. `co skills link` sirve para Claude Code y Codex. [CLI frente a MCP](/guides/cli-vs-mcp)

## Preguntas frecuentes

### ¿Por qué falta un canal privado?

El bot necesita su propia invitación. Comprueba sus permisos y si participa en el canal.

## Guías relacionadas

- [Slack CLI](/cli/slack)
- [Muse × Telegram](/guides/muse-telegram)
