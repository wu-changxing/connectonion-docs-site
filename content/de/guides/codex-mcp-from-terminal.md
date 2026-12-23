---
title: "Codex-MCP-Server im Terminal aufrufen | ConnectOnion"
description: "Nutze die MCP-Server und Konnektoren, die du in Codex schon hast, mit co mcp aus jeder Shell, jedem Skript und jedem Agenten. Ohne zweite Anmeldung und ohne Modellaufruf."
heading: "So rufst du deine Codex-MCP-Server im Terminal auf"
lead: "Nutze die MCP-Server und Konnektoren, die du in Codex schon hast, mit co mcp aus jeder Shell, jedem Skript und jedem Agenten. Ohne zweite Anmeldung und ohne Modellaufruf."
source: "721ae7a70ae3"
anchors: ["install-co-and-sign-in-to-codex","list-your-servers","find-a-tool","call-it","use-it-from-another-agent","faq","can-it-call-the-mcp-servers-i-set-up-in-claude-code","does-it-cost-model-tokens","a-server-shows-notloggedin-what-now","should-i-use-co-mcp-or-co-gmail","related"]
---

Mit `co mcp ls` siehst du die MCP-Server und Konnektoren, die du in Codex schon eingerichtet hast, und mit `co mcp call` führst du eines ihrer Tools aus jedem Terminal aus. Codex behält die Zugangsdaten. Du meldest dich also nicht noch einmal an, und es läuft kein Modell. Tools, die nur lesen, laufen sofort. Tools, die etwas ändern, geben eine Vorschau aus und brauchen `--yes`. `co mcp` ist experimentell.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. co installieren und bei Codex anmelden

Du brauchst den Befehl `codex` und mindestens einen Konnektor oder MCP-Server in Codex.

```bash
pip install connectonion
npm install -g @openai/codex
codex login
```

## 2. Deine Server auflisten

`codex_apps` enthält die Konnektoren, die du in Codex oder ChatGPT aktiviert hast. Server, die du selbst hinzugefügt hast, erscheinen unter ihrem eigenen Namen.

```bash
co mcp ls
```

## 3. Ein Tool finden

In jeder Zeile steht `read-only` oder `acts`.

```bash
co mcp tools codex_apps | grep google_calendar
```

## 4. Das Tool aufrufen

Argumente sind JSON. Der erste Befehl liest und läuft sofort. Der zweite würde eine E-Mail senden. Deshalb zeigt er, was er tun würde, und stoppt.

```bash
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
```

![co mcp listet Google-Calendar-Tools auf, markiert als read-only oder acts, und zeigt dann eine E-Mail als Vorschau, statt sie zu senden](/guides-img/mcp.png)

## 5. Aus einem anderen Agenten nutzen

Claude Code, OpenCode oder ein Shell-Skript können denselben Befehl ausführen. Ein Konnektor, den du in Codex eingerichtet hast, funktioniert also auch außerhalb davon.

## Häufige Fragen

### Kann ich die MCP-Server aufrufen, die ich in Claude Code eingerichtet habe?

Nein. Der Befehl liest die Server, die Codex hat. Füg den Server mit `codex mcp add` hinzu, um ihn hier zu nutzen.

### Kostet das Modell-Tokens?

Nein. Der Befehl startet den App-Server von Codex und führt ein Tool ohne Modellrunde aus.

### Ein Server zeigt notLoggedIn. Was jetzt?

Führ `codex mcp login <server>` aus.

### Soll ich co mcp oder co gmail nehmen?

Nimm `co gmail`, wenn es für die App einen `co`-Befehl gibt. Dafür brauchst du kein Codex. Nimm `co mcp` für einen Konnektor, den `co` nicht abdeckt.

## Verwandte Seiten

- [Referenz zu co mcp](/cli/mcp)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [Codex mit deinen Apps verbinden](/guides/connect-codex-to-apps)

Aktualisiert am 22.12.2026. Die Screenshots stammen aus ConnectOnion 1.9.9a5 auf einem Mac. Die Befehle haben wir mit der Hilfe der stabilen Version 1.9.8 abgeglichen.
