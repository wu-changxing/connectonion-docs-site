---
title: "Google-Sheets-CLI: Zeilen lesen und ändern (co gsheet) | ConnectOnion"
description: "Eine Google-Sheets-CLI für Skripte und KI-Agenten: Zeilen als JSON lesen, eine Zeile anhängen oder über Spaltennamen ändern. In der Vorabversion 1.9.9."
heading: "Google-Sheets-CLI (`co gsheet`)"
source: "1e2cdb420e0a"
anchors: ["commands"]
---

Lies und schreib ein Google Sheet Zeile für Zeile, mit den Spaltennamen aus der Kopfzeile. Ein Agent kann so eine Zeile hinzufügen oder einen Status ändern, ohne die ganze Datei herunterzuladen und danach eine Kopie über die Arbeit anderer hochzuladen, die sie gerade bearbeiten. Der Befehl nutzt dieselbe Google-Anmeldung wie `co gdrive`. Hat sie nur Lesezugriff auf Drive, kann er lesen, aber nicht schreiben.

## Befehle

```bash
co gsheet list                                           # Sheets you can open
co gsheet read "Video tracker" --tab Videos              # JSON rows keyed by the header row
co gsheet read <sheet-id> --where status=filming         # only rows where a column equals a value
co gsheet append <sheet-id> --tab Videos --row '{"topic":"Teaser","status":"to film"}'
co gsheet update <sheet-id> --tab Videos --row 7 --set status=published --set views_7d=1200
```

- Ein Sheet gibst du als URL, ID oder exakten Titel an. Passt ein Titel zu mehr als einem Sheet, wird er abgelehnt, und du bekommst die IDs.
- `read` gibt pro Zeile ein JSON-Objekt aus, mit `_row`, der Zeilennummer für `update`. Leere Zeilen werden weggelassen. `--range A1:F50` liest stattdessen einfache Zeilen.
- `append` und `update` nehmen Spaltennamen aus Zeile 1. Eine unbekannte Spalte wird abgelehnt, und es wird nichts geschrieben. `update` ändert nur die Zellen, die du mit `--set` nennst. Zeile 1 lässt sich damit nicht ändern.
- Werte werden so eingetragen, als hättest du sie ins Sheet getippt. `=SUM(B2:B9)` bleibt also eine Formel, und `1200` wird zu einer Zahl.
