---
title: "Claude Code oder Codex mit Google Sheets verbinden | ConnectOnion"
description: "Lass Claude Code oder Codex im Terminal Zeilen aus einem Google Sheet lesen, eine Zeile hinzufügen oder eine Zelle ändern, ohne die Datei herunter- und wieder hochzuladen."
heading: "So verbindest du Claude Code oder Codex mit Google Sheets"
lead: "Lass Claude Code oder Codex im Terminal Zeilen aus einem Google Sheet lesen, eine Zeile hinzufügen oder eine Zelle ändern, ohne die Datei herunter- und wieder hochzuladen."
source: "dedad308f188"
anchors: ["install-the-preview-and-connect-google","find-the-sheet-and-read-it","filter-the-rows","add-a-row-or-change-a-cell","ask-your-agent-and-keep-approval-on-for-writes","faq","can-i-undo-a-change","are-formulas-kept","can-it-create-a-new-sheet","the-stable-release-does-not-have-it-what-can-i-use","do-i-need-a-google-sheets-mcp-server","is-there-a-skill-for-google-sheets","related"]
---

Führ `co auth google` aus und nimm dann `co gsheet`. Der Befehl liest ein Sheet als ein JSON-Objekt pro Zeile und verwendet die erste Zeile als Spaltennamen, damit ein Agent leicht filtern kann. Er kann auch eine Zeile hinzufügen oder benannte Zellen ändern, während andere das Sheet bearbeiten. Hinzufügen und Ändern passieren sofort, ohne Vorschau. `co gsheet` gibt es in der Vorabversion 1.9.9, noch nicht in der stabilen Version.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Die Vorabversion installieren und Google verbinden

Mit `--pre` darf pip eine Vorabversion installieren. Die Anmeldung gilt auch für Gmail, Drive, Calendar und YouTube.

```bash
pip install --pre connectonion
co init
co skills link
co auth google
```

## 2. Das Sheet finden und lesen

Nimm einen Link, eine ID oder den genauen Titel. In der ersten Zeile müssen die Spaltennamen stehen.

```bash
co gsheet list
co gsheet read "Video tracker"
```

![co gsheet --help führt list und read als rein lesend auf, append und update schreiben sofort in das Sheet](/guides-img/google-sheets.png)

## 3. Die Zeilen filtern

`_row` in jedem Ergebnis ist die Zeilennummer, die `update` braucht.

```bash
co gsheet read "Video tracker" --where status=filming
```

## 4. Eine Zeile hinzufügen oder eine Zelle ändern

Eine unbekannte Spalte wird abgelehnt, und es wird nichts geschrieben. Probier es zuerst an einer Kopie des Sheets aus.

```bash
co gsheet append "Video tracker" --row '{"topic":"Launch","status":"to film"}'
co gsheet update "Video tracker" --row 7 --set status=published
```

## 5. Deinen Agenten fragen und Schreibzugriffe weiter freigeben

Mit diesen beiden Regeln liest Claude Code selbstständig und fragt trotzdem, bevor es schreibt.

```json
{
  "permissions": {
    "allow": ["Bash(co gsheet list *)", "Bash(co gsheet read *)"]
  }
}
```

## Häufige Fragen

### Kann ich eine Änderung rückgängig machen?

Nimm in Google Sheets „Datei“ und dann „Versionsverlauf“. `co gsheet` hat kein Rückgängig.

### Bleiben Formeln erhalten?

Werte werden so eingetragen, als hättest du sie getippt. `=SUM(B2:B9)` bleibt also eine Formel, und `1200` wird eine Zahl.

### Kann der Befehl ein neues Sheet anlegen?

Nein. Leg es zuerst in Google Sheets an.

### In der stabilen Version fehlt der Befehl. Was kann ich nehmen?

[co gdrive](/guides/claude-code-google-drive) lädt das erste Tabellenblatt eines Sheets als CSV herunter. Zum Lesen reicht das.

### Brauche ich einen MCP-Server für Google Sheets?

Nein. `co gsheet` ist ein gewöhnlicher Befehl. `co gsheet --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Google Sheets?

Noch nicht. Bitte deinen Agenten, `co gsheet --help` zu lesen. Dort ist jede Option erklärt.

## Verwandte Seiten

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Codex × Google Sheets](/guides/codex-google-sheets)
- [Hermes Agent × Google Sheets](/guides/hermes-agent-google-sheets)
- [OpenCode × Google Sheets](/guides/opencode-google-sheets)
- [Grok Bot × Google Sheets](/guides/grok-bot-google-sheets)
- [Referenz zu co gsheet](/cli/gsheet)
- [Claude Code oder Codex mit Google Drive verbinden](/guides/claude-code-google-drive)
- [Claude Code oder Codex mit Gmail verbinden](/guides/claude-code-gmail)

Aktualisiert am 23.12.2026. Wir haben list mit ConnectOnion 1.9.9a5 ausgeführt. Die anderen Befehle haben wir mit dessen Hilfetext abgeglichen.
