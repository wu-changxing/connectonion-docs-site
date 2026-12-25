---
title: "¿Cómo exporto una página de Notion a Markdown para Muse? | ConnectOnion"
description: "Muse tiene un conector de Notion. Para comparar versiones en tu equipo puedes extraer una página compartida con la CLI de solo lectura."
heading: "¿Cómo exporto una página de Notion a Markdown para Muse?"
lead: "Muse tiene un conector de Notion. Para comparar versiones en tu equipo puedes extraer una página compartida con la CLI de solo lectura."
source: "90562675262a"
anchors: ["install-connectonion","locate-the-project-plan","preview-markdown","do-i-need-mcp-or-a-muse-skill","faq","why-did-a-search-for-a-paragraph-fail","related"]
---

## 1. Instala ConnectOnion

Usa Python 3.11 o posterior. Ejecuta los comandos en tu equipo o con un agente que tenga acceso a esa terminal. No hemos comprobado si el chat de Muse puede ejecutar co. [Muse Code](https://dev.meta.ai/docs/muse-code) es un agente de programación aparte.

```bash
pip install connectonion
co init
co commands
```

## 2. Busca por título

Elige el espacio de trabajo y comparte la página al autorizar. Sustituye Roadmap por parte del título.

```bash
co auth notion
co notion check
co notion search "Roadmap"
```

## 3. Revisa el Markdown

Si el plan no aparece primero, cambia el número de fila. Comprueba los bloques anidados antes de guardar o compartir el texto.

```bash
co notion page 1 --md
```

## 4. ¿Hace falta un servidor MCP o una habilidad específica?

Basta con la CLI. Para Muse y Muse Code, copia la habilidad común `connectonion-cli` en `~/.muse/skills/` según la [guía de integraciones](/guides/muse-integrations). Los permisos se conceden por separado. `co skills link` sirve para Claude Code y Codex. [CLI frente a MCP](/guides/cli-vs-mcp)

## Preguntas frecuentes

### ¿Por qué no encuentra una frase del documento?

La búsqueda solo consulta títulos de páginas y bases de datos accesibles. Comprueba qué compartiste.

## Guías relacionadas

- [Notion CLI](/cli/notion)
- [Muse × Google Drive](/guides/muse-google-drive)
