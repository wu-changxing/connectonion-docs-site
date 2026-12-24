---
title: "MCP-CLI: MCP-Server-Tools im Terminal aufrufen (co mcp) | ConnectOnion"
description: "Eine experimentelle MCP-CLI. Liste die MCP-Server auf, die du in Codex schon hast, und ruf sie aus jeder Shell auf, ohne zweite Anmeldung und ohne Modellaufruf."
heading: "MCP-CLI (`co mcp`)"
source: "d15c5c5c90b9"
anchors: ["reading-and-acting","what-it-needs","measured","errors"]
---

> Experimentell. Baut auf dem App-Server-Protokoll von Codex auf, das Codex selbst als experimentell kennzeichnet.

Ruf die MCP-Server und Konto-Konnektoren, die du in Codex schon hast (Gmail, Google Calendar, GitHub, Vercel, deine eigenen Server), aus dem Terminal auf, ohne zweite Anmeldung und ohne Modellaufruf. Alle Zugangsdaten bleiben bei Codex. co startet `codex app-server`, öffnet eine Wegwerfsitzung, die nie in deinem Codex-Verlauf erscheint, und lässt sie ein Tool ausführen.

```bash
co mcp ls                                   # servers, tool counts, auth state
co mcp tools codex_apps                     # one line per tool; read-only ones are marked
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

`codex_apps` ist der Server hinter den Konnektoren, die du in Codex oder ChatGPT aktiviert hast. Ein Server, den du mit `codex mcp add` hinzugefügt hast, erscheint unter seinem eigenen Namen.

## Lesen und handeln

Jedes Tool sagt, ob es nur liest (`readOnlyHint`). Ein rein lesendes Tool läuft sofort und gibt seine eigenen Daten unverändert als JSON aus. Jedes andere Tool, etwa eine E-Mail senden, ein Issue anlegen oder Nachrichten löschen, gibt aus, was es tun würde, und läuft nur mit `--yes`:

```bash
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}' --yes
```

## Was du brauchst

- `codex` im PATH und angemeldet (`codex login`). Konnektoren aktivierst du in Codex oder ChatGPT. co fügt keine hinzu und meldet sich bei keinem an.
- Nichts aus Claude Code. Dessen Konnektoren von claude.ai (Gmail, Drive, Calendar) sind nur über einen Durchlauf von Claude erreichbar (`claude -p --allowedTools mcp__claude_ai_Gmail__search_threads …`), der einen Modellaufruf kostet. co mcp ruft sie nicht auf.

## Gemessen

Auf einem Mac, 2026-10-11 (codex-cli 0.162.1): `codex_apps` listete 537 Tools auf, `gmail.get_profile` antwortete in 3,2 s und `gmail.search_emails` in 1,3 s, mit Nachrichten- und Thread-IDs im Ergebnis. Dieselbe Gmail-Suche über `claude -p` mit Haiku 4.5 dauerte 12,2 s und kostete $0.044.

## Fehler

| Du siehst | Mach das |
| --- | --- |
| `Codex is not installed` | `npm install -g @openai/codex && codex login` |
| `Codex has no MCP server named X` | `co mcp ls` |
| `X has no tool named Y` | `co mcp tools X` |
| ein Server zeigt `notLoggedIn` | `codex mcp login <server>` |
