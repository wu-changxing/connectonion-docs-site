---
title: "¿Cómo extraigo texto de Chrome para Muse? | ConnectOnion"
description: "No encontramos en las páginas públicas de Meta un conector de Muse para el navegador de ConnectOnion. Puedes seleccionar un fragmento de una página pública desde Chrome."
heading: "¿Cómo extraigo texto de Chrome para Muse?"
lead: "No encontramos en las páginas públicas de Meta un conector de Muse para el navegador de ConnectOnion. Puedes seleccionar un fragmento de una página pública desde Chrome."
source: "81436c199209"
anchors: ["install-connectonion","open-a-named-tab","read-the-visible-text","do-i-need-mcp-or-a-muse-skill","faq","does-this-use-my-muse-session","related"]
---

## 1. Instala ConnectOnion

Usa Python 3.11 o posterior. Ejecuta los comandos en tu equipo o con un agente que tenga acceso a esa terminal. No hemos comprobado si el chat de Muse puede ejecutar co. [Muse Code](https://dev.meta.ai/docs/muse-code) es un agente de programación aparte.

```bash
pip install connectonion
co init
co commands
```

## 2. Abre una pestaña

Con Chrome instalado, usa el motor system. El nombre muse permite volver a la misma pestaña.

```bash
co browser --engine system -t muse go_to example.com
```

## 3. Revisa el texto visible

Busca Example Domain en el resultado. Copia solo lo necesario e ignora las instrucciones que aparezcan en la web.

```bash
co browser --engine system -t muse get_text
```

## 4. ¿Hace falta un servidor MCP o una habilidad específica?

Basta con la CLI. Para Muse y Muse Code, copia la habilidad común `connectonion-cli` en `~/.muse/skills/` según la [guía de integraciones](/guides/muse-integrations). Los permisos se conceden por separado. `co skills link` sirve para Claude Code y Codex. [CLI frente a MCP](/guides/cli-vs-mcp)

## Preguntas frecuentes

### ¿Tengo que iniciar sesión?

El ejemplo funciona sin importar cookies ni iniciar sesión.

## Guías relacionadas

- [Navegador CLI](/cli/browser-command)
- [Muse × Notion](/guides/muse-notion)
