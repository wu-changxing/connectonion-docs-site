---
title: "Google Workspace CLI mit einer Anmeldung für Gmail, Drive, Kalender und Sheets | ConnectOnion"
description: "Melde dich mit co auth google für Gmail, Drive, Kalender und Sheets an. Vergleiche die Einrichtung mit gws und gwscli, bevor du einem Agenten Zugriff erteilst."
heading: "Google Workspace CLI mit einer Anmeldung für Gmail, Drive, Kalender und Sheets"
lead: "Melde dich mit co auth google für Gmail, Drive, Kalender und Sheets an. Vergleiche die Einrichtung mit gws und gwscli, bevor du einem Agenten Zugriff erteilst."
source: "d5f130e6af8f"
anchors: ["sign-in-once","commands-by-app","how-setup-compares-with-gws-and-gwscli","which-google-workspace-cli-is-best-for-you","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Bei ConnectOnion führst du `co auth google` aus und bestätigst den Zugriff im Browser. Sheets nutzt dieselbe Anmeldung wie `co gdrive`.

## 1. Einmal bei Google anmelden

Führe die Befehle im Terminal des Agenten aus und bestätige den Zugriff im Browser. Die Standardberechtigungen umfassen Gmail, Kalender, Drive und YouTube. Sheets nutzt die Drive-Anmeldung und erfordert die Vorschau auf 1.9.9.

```bash
pip install --pre connectonion
co auth google
```

## 2. Befehle nach App

| App | Beispiel | Anleitung für Agenten |
|---|---|---|
| [Gmail](/cli/gmail) | `co gmail` | [Claude Code × Gmail](/guides/claude-code-gmail) |
| [Google Drive](/cli/gdrive) | `co gdrive` | [Claude Code × Google Drive](/guides/claude-code-google-drive) |
| [Google Calendar](/cli/gcalendar) | `co gcalendar` | [Claude Code × Google Calendar](/guides/claude-code-google-calendar) |
| [Google Sheets](/cli/gsheet) | `co gsheet list` | [Claude Code × Google Sheets](/guides/claude-code-google-sheets) |

## 3. Einrichtung im Vergleich zu gws und gwscli

Die Community-CLI `gws` benötigt für OAuth ein Google Cloud-Projekt. Für `gws auth setup` brauchst du die gcloud CLI. Bei manueller Einrichtung konfigurierst du Zustimmungsbildschirm und OAuth-Client, besorgst dir `client_secret.json` und trägst dich als Testnutzer ein.

Für die offizielle `gwscli` brauchst du ein Google Cloud-Projekt und die jeweils erforderlichen Projektdienste der Apps.

## 4. Welche Google Workspace CLI passt zu dir?

Wenn du eine Alternative zu gws suchst, kläre, wer ein Cloud-Projekt erstellen kann und welche Schritte nötig sind. Kann dein Agent Shell-Befehle ausführen? Kannst du vor dem Schreiben die Zielzeile prüfen?

## Häufige Fragen

### Muss ich mich für Sheets erneut anmelden?

Bei ConnectOnion führst du `co auth google` aus und bestätigst den Zugriff im Browser. Sheets nutzt dieselbe Anmeldung wie `co gdrive`.

### Welche Befehle ändern die Tabelle?

`append` und `update` schreiben sofort ohne Vorschau. Prüfe vor der Freigabe nochmals die Bestellnummer und `_row`.

## Siehe auch

- [Codex × Google Sheets](/guides/codex-google-sheets)
- [Hermes Agent × Google Sheets](/guides/hermes-agent-google-sheets)
- [OpenCode × Google Sheets](/guides/opencode-google-sheets)
- [Grok Bot × Google Sheets](/guides/grok-bot-google-sheets)
