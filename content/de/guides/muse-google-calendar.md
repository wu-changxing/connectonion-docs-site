---
title: "Wie prüfe ich einen Serientermin in Google Kalender für Muse? | ConnectOnion"
description: "Muse unterstützt Google Kalender. Ein lokales Skript für die Tagesordnung kann per CLI einen bestimmten Termin über seine ID abrufen."
heading: "Wie prüfe ich einen Serientermin in Google Kalender für Muse?"
lead: "Muse unterstützt Google Kalender. Ein lokales Skript für die Tagesordnung kann per CLI einen bestimmten Termin über seine ID abrufen."
source: "376498580dbe"
anchors: ["install-connectonion","check-todays-schedule","verify-the-next-meeting","do-i-need-mcp-or-a-muse-skill","faq","can-i-use-the-row-number","related"]
---

## 1. ConnectOnion installieren

Nutze Python ab Version 3.11. Führe die Befehle selbst aus oder beauftrage einen Agenten mit Terminalzugriff auf diesem Rechner. Ob der normale Muse-Chat co ausführen kann, haben wir nicht geprüft. [Muse Code](https://dev.meta.ai/docs/muse-code) ist ein eigener Programmieragent fürs Terminal.

```bash
pip install connectonion
co init
co commands
```

## 2. Hauptkalender prüfen

Autorisiere das Arbeitskonto und vergleiche die heutigen Termine mit der Kalenderansicht.

```bash
co auth google
co gcalendar today
```

## 3. Nächsten Termin öffnen

Rufe zwei Wochen ab und ersetze EVENT_ID vor dem zweiten Befehl durch die richtige Termin-ID. Prüfe Uhrzeit und Zeitzone.

```bash
co gcalendar list --days 14
co gcalendar read EVENT_ID
```

## 4. Brauche ich MCP oder einen eigenen Skill?

Die CLI läuft ohne MCP-Server. Kopiere für Muse und Muse Code den gemeinsamen Skill `connectonion-cli` nach `~/.muse/skills/` wie im [Leitfaden](/guides/muse-integrations) beschrieben. Rechte vergibst du separat. `co skills link` ist für Claude Code und Codex gedacht. [CLI und MCP im Vergleich](/guides/cli-vs-mcp)

## Häufige Fragen

### Reicht die Zeilennummer?

Nutze die Termin-ID. Neue Einladungen können die Reihenfolge ändern.

## Weitere Anleitungen

- [Google Calendar CLI](/cli/gcalendar)
- [Muse × Gmail](/guides/muse-gmail)
