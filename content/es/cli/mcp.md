---
title: "CLI de MCP: usa servidores MCP desde la terminal (co mcp) | ConnectOnion"
description: "Una CLI de MCP experimental. Lista y llama desde cualquier shell a los servidores MCP que ya tienes en Codex, sin iniciar sesión otra vez y sin gastar un turno del modelo."
heading: "CLI de MCP (`co mcp`)"
source: "d15c5c5c90b9"
anchors: ["reading-and-acting","what-it-needs","measured","errors"]
---

> Experimental. Se basa en el protocolo app-server de Codex, que el propio Codex marca como experimental.

Llama desde la terminal a los servidores MCP y los conectores de cuenta que ya tienes en Codex (Gmail, Google Calendar, GitHub, Vercel, tus propios servidores), sin iniciar sesión otra vez y sin gastar un turno del modelo. Codex guarda todas las credenciales; co arranca `codex app-server`, abre una sesión desechable que nunca llega a tu historial de Codex y le pide que ejecute una sola herramienta.

```bash
co mcp ls                                   # servers, tool counts, auth state
co mcp tools codex_apps                     # one line per tool; read-only ones are marked
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

`codex_apps` es el servidor que está detrás de los conectores que activaste en Codex o ChatGPT. Un servidor que añadiste con `codex mcp add` aparece con su propio nombre.

## Leer y actuar

Cada herramienta indica si solo lee (`readOnlyHint`). Una herramienta de solo lectura se ejecuta al momento e imprime sus propios datos en JSON, sin cambios. Cualquier otra (enviar un correo, crear un issue, eliminar mensajes) imprime lo que haría y solo se ejecuta con `--yes`:

```bash
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}' --yes
```

## Qué necesita

- `codex` en el PATH, con la sesión iniciada (`codex login`). Los conectores se activan en Codex o ChatGPT; co no añade ninguno ni inicia sesión en ellos.
- Nada de Claude Code. A sus conectores de claude.ai (Gmail, Drive, Calendar) solo se llega a través de un turno de Claude (`claude -p --allowedTools mcp__claude_ai_Gmail__search_threads …`), que cuesta una llamada al modelo; co mcp no los llama.

## Mediciones

En un Mac, el 2026-10-11 (codex-cli 0.162.1): `codex_apps` listó 537 herramientas, `gmail.get_profile` contestó en 3.2 s y `gmail.search_emails` en 1.3 s, con los ID de mensaje e hilo en el resultado. La misma búsqueda de Gmail con `claude -p` en Haiku 4.5 tardó 12.2 s y costó $0.044.

## Errores

| Ves | Haz esto |
| --- | --- |
| `Codex is not installed` | `npm install -g @openai/codex && codex login` |
| `Codex has no MCP server named X` | `co mcp ls` |
| `X has no tool named Y` | `co mcp tools X` |
| un servidor muestra `notLoggedIn` | `codex mcp login <server>` |
