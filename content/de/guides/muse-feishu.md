---
title: "Wie verbinde ich Muse mit Feishu oder Lark? | ConnectOnion"
description: "In Metas öffentlichen Muse-Unterlagen fanden wir keinen integrierten Zugang zu Feishu oder Lark. Mit einem Bot kannst du Erwähnungen lokal prüfen."
heading: "Wie verbinde ich Muse mit Feishu oder Lark?"
lead: "In Metas öffentlichen Muse-Unterlagen fanden wir keinen integrierten Zugang zu Feishu oder Lark. Mit einem Bot kannst du Erwähnungen lokal prüfen."
source: "21191cf5ca9d"
anchors: ["install-connectonion","authorize-the-bot","verify-a-mention","do-i-need-mcp-or-a-muse-skill","faq","can-i-read-an-entire-groups-history","related"]
---

## 1. ConnectOnion installieren

Nutze Python ab Version 3.11. Führe die Befehle selbst aus oder beauftrage einen Agenten mit Terminalzugriff auf diesem Rechner. Ob der normale Muse-Chat co ausführen kann, haben wir nicht geprüft. [Muse Code](https://dev.meta.ai/docs/muse-code) ist ein eigener Programmieragent fürs Terminal.

```bash
pip install connectonion
co init
co commands
```

## 2. Bot einrichten

Scanne den QR-Code und lade den Bot in eine Testgruppe ein. Nutze für Lark eigene Zugangsdaten und ersetze die letzte Zeile durch `co lark listen`.

```bash
co auth feishu
co feishu listen
```

## 3. Erwähnung prüfen

Lass das Fenster offen und erwähne den Bot in der Gruppe. Prüfe Text und Absender in einem zweiten Terminal. Bei Lark gilt `co lark ls`.

```bash
co feishu ls
```

## 4. Brauche ich MCP oder einen eigenen Skill?

Die CLI läuft ohne MCP-Server. Kopiere für Muse und Muse Code den gemeinsamen Skill `connectonion-cli` nach `~/.muse/skills/` wie im [Leitfaden](/guides/muse-integrations) beschrieben. Rechte vergibst du separat. `co skills link` ist für Claude Code und Codex gedacht. [CLI und MCP im Vergleich](/guides/cli-vs-mcp)

## Häufige Fragen

### Sehe ich den gesamten Verlauf?

Die Liste zeigt ausstehende Nachrichten an den Bot. Sie bleiben in der Warteschlange und es geht keine Antwort raus.

## Weitere Anleitungen

- [Feishu/Lark CLI](/cli/feishu)
- [Muse × Slack](/guides/muse-slack)
