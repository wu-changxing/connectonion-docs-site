---
title: "Wie lese ich Outlook-Mails für Muse ohne Lesemarkierung? | ConnectOnion"
description: "Metas öffentliche Muse-Seiten nennen nach unserer Prüfung keinen Outlook-Konnektor. Per CLI kannst du eine Übergabe lesen und für die nächste Schicht ungelesen lassen."
heading: "Wie lese ich Outlook-Mails für Muse ohne Lesemarkierung?"
lead: "Metas öffentliche Muse-Seiten nennen nach unserer Prüfung keinen Outlook-Konnektor. Per CLI kannst du eine Übergabe lesen und für die nächste Schicht ungelesen lassen."
source: "40a7bcc5155f"
anchors: ["install-connectonion","select-the-work-account","read-one-message","do-i-need-mcp-or-a-muse-skill","faq","will-my-team-see-the-message-as-read","related"]
---

## 1. ConnectOnion installieren

Nutze Python ab Version 3.11. Führe die Befehle selbst aus oder beauftrage einen Agenten mit Terminalzugriff auf diesem Rechner. Ob der normale Muse-Chat co ausführen kann, haben wir nicht geprüft. [Muse Code](https://dev.meta.ai/docs/muse-code) ist ein eigener Programmieragent fürs Terminal.

```bash
pip install connectonion
co init
co commands
```

## 2. Arbeitskonto auswählen

Prüfe die angeforderten Microsoft-Berechtigungen. Suche die Mail anhand von Absender, Datum und Betreff.

```bash
co auth microsoft
co outlook inbox --unread
```

## 3. Einzelne Mail öffnen

Ersetze MESSAGE_ID durch die vollständige Nachrichten-ID. Entferne Signatur und Kundendaten vor der Weitergabe.

```bash
co outlook read MESSAGE_ID
```

## 4. Brauche ich MCP oder einen eigenen Skill?

Die CLI läuft ohne MCP-Server. Kopiere für Muse und Muse Code den gemeinsamen Skill `connectonion-cli` nach `~/.muse/skills/` wie im [Leitfaden](/guides/muse-integrations) beschrieben. Rechte vergibst du separat. `co skills link` ist für Claude Code und Codex gedacht. [CLI und MCP im Vergleich](/guides/cli-vs-mcp)

## Häufige Fragen

### Bleibt die Mail ungelesen?

Dieser Befehl erhält den Status. Andere Mailprogramme können ihn ändern.

## Weitere Anleitungen

- [Outlook CLI](/cli/outlook)
- [Muse × Google Calendar](/guides/muse-google-calendar)
