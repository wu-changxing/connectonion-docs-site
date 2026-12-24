---
title: "¿Cómo filtro en Gmail los correos con adjuntos para Muse? | ConnectOnion"
description: "Muse tiene un conector de Gmail. Para revisar facturas cada semana puedes repetir una consulta con la CLI y procesar los identificadores en un script local."
heading: "¿Cómo filtro en Gmail los correos con adjuntos para Muse?"
lead: "Muse tiene un conector de Gmail. Para revisar facturas cada semana puedes repetir una consulta con la CLI y procesar los identificadores en un script local."
source: "b8bd6d952b08"
anchors: ["install-connectonion","check-the-mailbox","find-this-weeks-unread-attachments","do-i-need-mcp-or-a-muse-skill","faq","does-the-search-download-attachments","related"]
---

## 1. Instala ConnectOnion

Usa Python 3.11 o posterior. Ejecuta los comandos en tu equipo o con un agente que tenga acceso a esa terminal. No hemos comprobado si el chat de Muse puede ejecutar co. [Muse Code](https://dev.meta.ai/docs/muse-code) es un agente de programación aparte.

```bash
pip install connectonion
co init
co commands
```

## 2. Verifica la bandeja

Autoriza la cuenta de facturación y compara los asuntos sin leer con los que ves en Gmail.

```bash
co auth google
co gmail inbox --unread
```

## 3. Acota la búsqueda a siete días

Comprueba la cuenta en el JSON y selecciona los ID que te interesan. Si basta con los asuntos, evita compartir el cuerpo del correo.

```bash
co gmail search "is:unread has:attachment newer_than:7d" --json
```

## 4. ¿Hace falta un servidor MCP o una habilidad específica?

Basta con la CLI. Para Muse y Muse Code, copia la habilidad común `connectonion-cli` en `~/.muse/skills/` según la [guía de integraciones](/guides/muse-integrations). Los permisos se conceden por separado. `co skills link` sirve para Claude Code y Codex. [CLI frente a MCP](/guides/cli-vs-mcp)

## Preguntas frecuentes

### ¿Se descargan los adjuntos?

La búsqueda conserva el estado sin leer y no descarga archivos.

## Guías relacionadas

- [Gmail CLI](/cli/gmail)
- [Muse × Outlook](/guides/muse-outlook)
