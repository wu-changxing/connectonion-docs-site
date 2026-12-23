---
title: "CLI MCP : appeler des outils MCP en terminal (co mcp) | ConnectOnion"
description: "Une CLI MCP expérimentale. Listez et appelez depuis n’importe quel shell les serveurs MCP que vous avez déjà dans Codex, sans seconde connexion ni tour de modèle."
heading: "CLI MCP (`co mcp`)"
source: "d15c5c5c90b9"
anchors: ["reading-and-acting","what-it-needs","measured","errors"]
---

> Expérimental. Repose sur le protocole app-server de Codex, que Codex qualifie lui-même d’expérimental.

Appelez depuis le terminal les serveurs MCP et les connecteurs de compte que vous avez déjà dans Codex (Gmail, Google Agenda, GitHub, Vercel, vos propres serveurs), sans seconde connexion ni tour de modèle. Codex détient tous les identifiants ; co démarre `codex app-server`, ouvre une session jetable qui n’apparaît jamais dans votre historique Codex et lui demande d’exécuter un seul outil.

```bash
co mcp ls                                   # servers, tool counts, auth state
co mcp tools codex_apps                     # one line per tool; read-only ones are marked
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

`codex_apps` est le serveur qui se trouve derrière les connecteurs activés dans Codex ou ChatGPT. Un serveur ajouté avec `codex mcp add` apparaît sous son propre nom.

## Lire et agir

Chaque outil indique s’il ne fait que lire (`readOnlyHint`). Un outil en lecture seule s’exécute aussitôt et affiche ses propres données en JSON, inchangées. Tout autre outil (envoyer un e-mail, créer un ticket, supprimer des messages) affiche ce qu’il ferait et ne s’exécute qu’avec `--yes` :

```bash
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}' --yes
```

## Ce qu’il faut

- `codex` dans le PATH, connecté (`codex login`). Les connecteurs s’activent dans Codex ou ChatGPT ; co n’en ajoute aucun et ne se connecte à aucun.
- Rien du côté de Claude Code. Ses connecteurs claude.ai (Gmail, Drive, Agenda) ne sont accessibles que par un tour de Claude (`claude -p --allowedTools mcp__claude_ai_Gmail__search_threads …`), ce qui coûte un appel de modèle ; co mcp ne les appelle pas.

## Mesures

Sur un Mac, le 2026-10-11 (codex-cli 0.162.1) : `codex_apps` listait 537 outils, `gmail.get_profile` a répondu en 3,2 s et `gmail.search_emails` en 1,3 s, avec les ID de messages et de fils dans le résultat. La même recherche Gmail via `claude -p` avec Haiku 4.5 a pris 12,2 s et coûté $0.044.

## Erreurs

| Ce que vous voyez | Que faire |
| --- | --- |
| `Codex is not installed` | `npm install -g @openai/codex && codex login` |
| `Codex has no MCP server named X` | `co mcp ls` |
| `X has no tool named Y` | `co mcp tools X` |
| un serveur affiche `notLoggedIn` | `codex mcp login <server>` |
