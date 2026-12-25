---
title: "Wie exportiere ich eine Notion-Seite für Muse als Markdown? | ConnectOnion"
description: "Muse unterstützt Notion. Für einen lokalen Versionsvergleich kannst du eine freigegebene Seite mit der schreibgeschützten CLI abrufen."
heading: "Wie exportiere ich eine Notion-Seite für Muse als Markdown?"
lead: "Muse unterstützt Notion. Für einen lokalen Versionsvergleich kannst du eine freigegebene Seite mit der schreibgeschützten CLI abrufen."
source: "90562675262a"
anchors: ["install-connectonion","locate-the-project-plan","preview-markdown","do-i-need-mcp-or-a-muse-skill","faq","why-did-a-search-for-a-paragraph-fail","related"]
---

## 1. ConnectOnion installieren

Nutze Python ab Version 3.11. Führe die Befehle selbst aus oder beauftrage einen Agenten mit Terminalzugriff auf diesem Rechner. Ob der normale Muse-Chat co ausführen kann, haben wir nicht geprüft. [Muse Code](https://dev.meta.ai/docs/muse-code) ist ein eigener Programmieragent fürs Terminal.

```bash
pip install connectonion
co init
co commands
```

## 2. Projekt suchen

Wähle den Workspace und gib die Seite bei der Anmeldung frei. Ersetze Roadmap durch einen Teil des Titels.

```bash
co auth notion
co notion check
co notion search "Roadmap"
```

## 3. Markdown prüfen

Passe die Zeilennummer an, falls der Plan nicht an erster Stelle steht. Lies vor der Weitergabe auch die verschachtelten Blöcke.

```bash
co notion page 1 --md
```

## 4. Brauche ich MCP oder einen eigenen Skill?

Die CLI läuft ohne MCP-Server. Kopiere für Muse und Muse Code den gemeinsamen Skill `connectonion-cli` nach `~/.muse/skills/` wie im [Leitfaden](/guides/muse-integrations) beschrieben. Rechte vergibst du separat. `co skills link` ist für Claude Code und Codex gedacht. [CLI und MCP im Vergleich](/guides/cli-vs-mcp)

## Häufige Fragen

### Warum findet die Suche einen Satz nicht?

Sie durchsucht nur Titel zugänglicher Seiten und Datenbanken. Prüfe die Freigabe.

## Weitere Anleitungen

- [Notion CLI](/cli/notion)
- [Muse × Google Drive](/guides/muse-google-drive)
