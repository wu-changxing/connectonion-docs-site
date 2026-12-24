---
title: "Wie nutze ich Slack mit Muse für die Schichtübergabe? | ConnectOnion"
description: "Muse bietet eine Slack-Anbindung. Mit der experimentellen CLI kannst du bei jedem Schichtwechsel die letzten zehn Beiträge lokal abrufen."
heading: "Wie nutze ich Slack mit Muse für die Schichtübergabe?"
lead: "Muse bietet eine Slack-Anbindung. Mit der experimentellen CLI kannst du bei jedem Schichtwechsel die letzten zehn Beiträge lokal abrufen."
source: "c9b682a29f0d"
anchors: ["install-connectonion","identify-the-channel","review-ten-messages","do-i-need-mcp-or-a-muse-skill","faq","why-is-a-private-channel-missing","related"]
---

## 1. ConnectOnion installieren

Nutze Python ab Version 3.11. Führe die Befehle selbst aus oder beauftrage einen Agenten mit Terminalzugriff auf diesem Rechner. Ob der normale Muse-Chat co ausführen kann, haben wir nicht geprüft. [Muse Code](https://dev.meta.ai/docs/muse-code) ist ein eigener Programmieragent fürs Terminal.

```bash
pip install connectonion
co init
co commands
```

## 2. Kanal bestimmen

Richte die Slack-App ein und lade den Bot ein. Prüfe Workspace und Kanalnamen.

```bash
co auth slack
co slack channels
```

## 3. Meldungen sichten

Ersetze ops durch den Kanalnamen. Die zehn Beiträge erscheinen in zeitlicher Reihenfolge. Prüfe bei Störungen auch die Anzahl der Antworten.

```bash
co slack history ops -n 10
```

## 4. Brauche ich MCP oder einen eigenen Skill?

Die CLI läuft ohne MCP-Server. Kopiere für Muse und Muse Code den gemeinsamen Skill `connectonion-cli` nach `~/.muse/skills/` wie im [Leitfaden](/guides/muse-integrations) beschrieben. Rechte vergibst du separat. `co skills link` ist für Claude Code und Codex gedacht. [CLI und MCP im Vergleich](/guides/cli-vs-mcp)

## Häufige Fragen

### Warum fehlt ein privater Kanal?

Der Bot benötigt eine eigene Einladung. Prüfe seine Mitgliedschaft und die App-Rechte.

## Weitere Anleitungen

- [Slack CLI](/cli/slack)
- [Muse × Telegram](/guides/muse-telegram)
