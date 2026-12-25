---
title: "Wie lade ich große Videos aus Google Drive für Muse herunter? | ConnectOnion"
description: "Muse bietet eine Google-Drive-Anbindung. Zum Schneiden kannst du die Aufnahme per CLI direkt auf die Festplatte laden. Dem Modell genügt der Dateipfad."
heading: "Wie lade ich große Videos aus Google Drive für Muse herunter?"
lead: "Muse bietet eine Google-Drive-Anbindung. Zum Schneiden kannst du die Aufnahme per CLI direkt auf die Festplatte laden. Dem Modell genügt der Dateipfad."
source: "f8ecf475a931"
anchors: ["install-connectonion","find-the-recording","save-the-right-file","do-i-need-mcp-or-a-muse-skill","faq","what-if-the-transfer-stops","related"]
---

## 1. ConnectOnion installieren

Nutze Python ab Version 3.11. Führe die Befehle selbst aus oder beauftrage einen Agenten mit Terminalzugriff auf diesem Rechner. Ob der normale Muse-Chat co ausführen kann, haben wir nicht geprüft. [Muse Code](https://dev.meta.ai/docs/muse-code) ist ein eigener Programmieragent fürs Terminal.

```bash
pip install connectonion
co init
co commands
```

## 2. Aufnahme suchen

Melde dich mit dem freigeschalteten Konto an. Ersetze demo durch den Anfang eines Wortes im Dateinamen.

```bash
co auth google
co gdrive search "demo"
```

## 3. Datei speichern

Prüfe die Zeilennummer und ersetze LISTING_ID durch die ID der Ergebnisliste. Das Video landet in Downloads.

```bash
co gdrive get 1 --listing LISTING_ID --to ~/Downloads
```

## 4. Brauche ich MCP oder einen eigenen Skill?

Die CLI läuft ohne MCP-Server. Kopiere für Muse und Muse Code den gemeinsamen Skill `connectonion-cli` nach `~/.muse/skills/` wie im [Leitfaden](/guides/muse-integrations) beschrieben. Rechte vergibst du separat. `co skills link` ist für Claude Code und Codex gedacht. [CLI und MCP im Vergleich](/guides/cli-vs-mcp)

## Häufige Fragen

### Was passiert bei einem Abbruch?

Behalte die .part-Datei und nutze dasselbe Ziel. Ist die Liste abgelaufen, ersetze `1 --listing LISTING_ID` durch die vollständige Datei-ID.

## Weitere Anleitungen

- [Google Drive CLI](/cli/gdrive)
- [Muse × Gmail](/guides/muse-gmail)
