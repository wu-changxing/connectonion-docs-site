---
title: "Usar los servidores MCP de Codex desde la terminal | ConnectOnion"
description: "Usa los servidores MCP y conectores que ya tienes en Codex desde cualquier shell, script o agente con co mcp. Sin iniciar sesión otra vez y sin llamar a un modelo."
heading: "Cómo llamar a tus servidores MCP de Codex desde la terminal"
lead: "Usa los servidores MCP y conectores que ya tienes en Codex desde cualquier shell, script o agente con co mcp. Sin iniciar sesión otra vez y sin llamar a un modelo."
source: "721ae7a70ae3"
anchors: ["install-co-and-sign-in-to-codex","list-your-servers","find-a-tool","call-it","use-it-from-another-agent","faq","can-it-call-the-mcp-servers-i-set-up-in-claude-code","does-it-cost-model-tokens","a-server-shows-notloggedin-what-now","should-i-use-co-mcp-or-co-gmail","related"]
---

Ejecuta `co mcp ls` para ver los servidores MCP y conectores que ya configuraste en Codex, y `co mcp call` para ejecutar una de sus herramientas desde cualquier terminal. Codex guarda las credenciales, así que no vuelves a iniciar sesión, y no se ejecuta ningún modelo. Las herramientas que solo leen se ejecutan de inmediato. Las que cambian algo imprimen una vista previa y necesitan `--yes`. `co mcp` es experimental.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co e inicia sesión en Codex

Necesitas el comando `codex` y al menos un conector o servidor MCP en Codex.

```bash
pip install connectonion
npm install -g @openai/codex
codex login
```

## 2. Lista tus servidores

`codex_apps` contiene los conectores que activaste en Codex o ChatGPT. Los servidores que añadiste tú aparecen con su propio nombre.

```bash
co mcp ls
```

## 3. Busca una herramienta

Cada línea dice `read-only` o `acts`.

```bash
co mcp tools codex_apps | grep google_calendar
```

## 4. Llámala

Los argumentos son JSON. El primer comando lee y se ejecuta de inmediato. El segundo enviaría un correo, así que muestra lo que haría y se detiene.

```bash
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
```

![co mcp lista herramientas de Google Calendar marcadas como read-only o acts, y luego muestra la vista previa de un correo en lugar de enviarlo](/guides-img/mcp.png)

## 5. Úsalo desde otro agente

Claude Code, OpenCode o un script de shell pueden ejecutar el mismo comando, así que un conector que configuraste en Codex funciona fuera de él.

## Preguntas frecuentes

### ¿Puede llamar a los servidores MCP que configuré en Claude Code?

No. Lee los servidores que tiene Codex. Añade el servidor con `codex mcp add` para usarlo aquí.

### ¿Gasta tokens del modelo?

No. Inicia el app server de Codex y ejecuta una herramienta sin un turno del modelo.

### Un servidor muestra notLoggedIn. ¿Qué hago?

Ejecuta `codex mcp login <server>`.

### ¿Uso co mcp o co gmail?

Usa `co gmail` cuando exista un comando `co` para la app; no necesita Codex. Usa `co mcp` para un conector que `co` no cubra.

## Relacionado

- [Referencia de co mcp](/cli/mcp)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [Conectar Codex con tus apps](/guides/connect-codex-to-apps)

Actualizado el 2026-12-22. Las capturas son de ConnectOnion 1.9.9a5 en un Mac. Los comandos se comprobaron con la ayuda de la versión estable 1.9.8.
