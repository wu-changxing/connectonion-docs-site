---
title: "Wie finde ich ungelesene Gmail-Nachrichten mit Anhang für Muse? | ConnectOnion"
description: "Muse unterstützt Gmail. Für die wöchentliche Belegprüfung kannst du dieselbe Suche per CLI wiederholen und die Nachrichten-IDs lokal verarbeiten."
heading: "Wie finde ich ungelesene Gmail-Nachrichten mit Anhang für Muse?"
lead: "Muse unterstützt Gmail. Für die wöchentliche Belegprüfung kannst du dieselbe Suche per CLI wiederholen und die Nachrichten-IDs lokal verarbeiten."
source: "b8bd6d952b08"
anchors: ["install-connectonion","check-the-mailbox","find-this-weeks-unread-attachments","do-i-need-mcp-or-a-muse-skill","faq","does-the-search-download-attachments","related"]
---

## 1. ConnectOnion installieren

Nutze Python ab Version 3.11. Führe die Befehle selbst aus oder beauftrage einen Agenten mit Terminalzugriff auf diesem Rechner. Ob der normale Muse-Chat co ausführen kann, haben wir nicht geprüft. [Muse Code](https://dev.meta.ai/docs/muse-code) ist ein eigener Programmieragent fürs Terminal.

```bash
pip install connectonion
co init
co commands
```

## 2. Postfach prüfen

Autorisiere das Konto für Rechnungen und vergleiche die ungelesenen Betreffzeilen mit Gmail.

```bash
co auth google
co gmail inbox --unread
```

## 3. Auf sieben Tage eingrenzen

Prüfe das Konto im JSON und wähle die passenden IDs aus. Für eine Übersicht reichen oft schon die Betreffzeilen.

```bash
co gmail search "is:unread has:attachment newer_than:7d" --json
```

## 4. Brauche ich MCP oder einen eigenen Skill?

Die CLI läuft ohne MCP-Server. Kopiere für Muse und Muse Code den gemeinsamen Skill `connectonion-cli` nach `~/.muse/skills/` wie im [Leitfaden](/guides/muse-integrations) beschrieben. Rechte vergibst du separat. `co skills link` ist für Claude Code und Codex gedacht. [CLI und MCP im Vergleich](/guides/cli-vs-mcp)

## Häufige Fragen

### Werden Anhänge gespeichert?

Die Suche lädt keine Dateien herunter und lässt die Nachrichten ungelesen.

## Weitere Anleitungen

- [Gmail CLI](/cli/gmail)
- [Muse × Outlook](/guides/muse-outlook)
