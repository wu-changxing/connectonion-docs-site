---
title: "¿Cómo descargo vídeos grandes de Google Drive para trabajar con Muse? | ConnectOnion"
description: "Muse incluye un conector de Google Drive. Si vas a editar una grabación, la CLI la guarda en disco sin pasar los datos por el modelo. Basta con indicar la ruta."
heading: "¿Cómo descargo vídeos grandes de Google Drive para trabajar con Muse?"
lead: "Muse incluye un conector de Google Drive. Si vas a editar una grabación, la CLI la guarda en disco sin pasar los datos por el modelo. Basta con indicar la ruta."
source: "f8ecf475a931"
anchors: ["install-connectonion","find-the-recording","save-the-right-file","do-i-need-mcp-or-a-muse-skill","faq","what-if-the-transfer-stops","related"]
---

## 1. Instala ConnectOnion

Usa Python 3.11 o posterior. Ejecuta los comandos en tu equipo o con un agente que tenga acceso a esa terminal. No hemos comprobado si el chat de Muse puede ejecutar co. [Muse Code](https://dev.meta.ai/docs/muse-code) es un agente de programación aparte.

```bash
pip install connectonion
co init
co commands
```

## 2. Busca la grabación

Autoriza la cuenta que recibió el enlace. Cambia demo por el inicio de una palabra del nombre del archivo.

```bash
co auth google
co gdrive search "demo"
```

## 3. Guarda el vídeo

Comprueba la fila, cambia el 1 si procede y sustituye LISTING_ID por el identificador de la lista. Busca el vídeo en Downloads.

```bash
co gdrive get 1 --listing LISTING_ID --to ~/Downloads
```

## 4. ¿Hace falta un servidor MCP o una habilidad específica?

Basta con la CLI. Para Muse y Muse Code, copia la habilidad común `connectonion-cli` en `~/.muse/skills/` según la [guía de integraciones](/guides/muse-integrations). Los permisos se conceden por separado. `co skills link` sirve para Claude Code y Codex. [CLI frente a MCP](/guides/cli-vs-mcp)

## Preguntas frecuentes

### ¿Y si se corta la descarga?

Conserva el archivo .part y repite la descarga al mismo destino. Si la lista caducó, sustituye `1 --listing LISTING_ID` por el ID completo del vídeo.

## Guías relacionadas

- [Google Drive CLI](/cli/gdrive)
- [Muse × Gmail](/guides/muse-gmail)
