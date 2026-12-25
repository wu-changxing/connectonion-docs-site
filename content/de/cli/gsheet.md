---
title: "Google Sheets CLI (gsheet CLI) zum Lesen, Anfügen und Ändern von Zeilen | ConnectOnion"
description: "Tabellen im Terminal oder per KI-Agent auflisten, JSON mit Spaltennamen als Schlüssel lesen, mit --where filtern, Zeilen anfügen und Zellen ändern. Nur in der Vorschau auf 1.9.9."
heading: "Google Sheets CLI (co gsheet)"
source: "e0b5d536e958"
anchors: ["gsheet-cli-quick-start","commands","use-it-from-claude-code-codex-or-another-agent","gsheet-cli-vs-google-sheets-mcp-gws","faq","is-there-a-gsheet-cli-which-version-do-i-need","do-i-need-a-google-cloud-project","see-also"]
---

## Schnellstart für die gsheet CLI

Installiere die Vorschau auf 1.9.9 und melde dich im Browser an. Wer bereits über `co gdrive` angemeldet ist, kann `co auth google` überspringen.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## Befehle

Gib die URL, die ID oder den genauen Titel an. Hier heißt die Tabelle `Orders`. Die JSON-Schlüssel jeder Zeile stammen aus der Kopfzeile. Mit `--range` erhältst du die reinen Zeilenwerte.

```bash
co gsheet read "Orders" --tab Sales
co gsheet read "Orders" --range A1:F50
co gsheet read "Orders" --where status=pending
```

Prüfe die Bestellnummer und übernimm die Zeilennummer aus `_row`. **`append` und `update` schreiben sofort ohne Vorschau.** Teste beide Beispiele einzeln an einer Kopie und ersetze `7` durch die geprüfte Zeilennummer.

```bash
co gsheet append "Orders" --row '{"order":"DD-001","status":"pending"}'
co gsheet update "Orders" --row 7 --set status=shipped
```

- Ein Sheet gibst du als URL, ID oder exakten Titel an. Passt ein Titel zu mehr als einem Sheet, wird er abgelehnt, und du bekommst die IDs.
- `read` gibt pro Zeile ein JSON-Objekt aus, mit `_row`, der Zeilennummer für `update`. Leere Zeilen werden weggelassen. `--range A1:F50` liest stattdessen einfache Zeilen.
- `append` und `update` nehmen Spaltennamen aus Zeile 1. Eine unbekannte Spalte wird abgelehnt, und es wird nichts geschrieben. `update` ändert nur die Zellen, die du mit `--set` nennst. Zeile 1 lässt sich damit nicht ändern.
- Werte werden so eingetragen, als hättest du sie ins Sheet getippt. `=SUM(B2:B9)` bleibt also eine Formel, und `1200` wird zu einer Zahl.

## Mit Claude Code, Codex oder einem anderen Agenten arbeiten

Lass dir offene Bestellungen mit Zeilennummern zeigen. Der Agent soll den Status erst nach deiner Freigabe ändern.

## gsheet CLI im Vergleich zu Google Sheets MCP und gws

Agenten mit Shell-Zugriff können `co gsheet` direkt ausführen. Prüfe bei Google Sheets MCP, welchen Server dein Client nutzt. Die Community-CLI `gws` benötigt für OAuth ein Google Cloud-Projekt.

## Häufige Fragen

### Gibt es eine gsheet CLI und welche Version brauche ich?

Ja, `co gsheet` gibt es nur in der Vorschau auf ConnectOnion 1.9.9.

### Brauche ich ein Google Cloud-Projekt?

Bei ConnectOnion führst du `co auth google` aus und bestätigst den Zugriff im Browser. Sheets nutzt dieselbe Anmeldung wie `co gdrive`.

## Siehe auch

- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
