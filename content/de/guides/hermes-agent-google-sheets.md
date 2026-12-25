---
title: "Hermes Agent mit Google Sheets verbinden | ConnectOnion"
description: "Lass Hermes Agent zuerst nur die Bestellungen lesen. Filtere mit co gsheet in der Vorschau auf 1.9.9 offene Bestellungen und prüfe vor jeder Änderung die Zeilennummer."
heading: "Hermes Agent mit Google Sheets verbinden"
lead: "Lass Hermes Agent zuerst nur die Bestellungen lesen. Filtere mit co gsheet in der Vorschau auf 1.9.9 offene Bestellungen und prüfe vor jeder Änderung die Zeilennummer."
source: "c5593c4cba97"
anchors: ["sign-in-once","read-pending-orders","try-this-request-in-hermes-agent","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Bitte Hermes Agent bei regelmäßigen Berichten auch um eine Fehlermeldung, damit ein Abfragefehler nicht wie eine leere Bestellliste aussieht.

## 1. Einmal bei Google anmelden

Führe die Befehle im Terminal des Agenten aus und bestätige den Zugriff im Browser. Die Standardberechtigungen umfassen Gmail, Kalender, Drive und YouTube. Sheets nutzt die Drive-Anmeldung und erfordert die Vorschau auf 1.9.9.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 2. Offene Bestellungen lesen

Nutze eine Kopie namens `Orders` mit `order` und `status` als Spaltennamen in der ersten Zeile. Bitte Hermes Agent, nur die folgende Abfrage auszuführen. In jedem JSON-Objekt steht die ursprüngliche Zeilennummer in `_row`.

```bash
co gsheet read "Orders" --where status=pending
```

## 3. Beispielauftrag für Hermes Agent

Fasse offene Bestellungen ohne Änderungen zusammen. Auch bei regelmäßiger Ausführung darfst du nur lesen. Brich bei Fehlern ab.

## Häufige Fragen

### Muss ich mich für Sheets erneut anmelden?

Bei ConnectOnion führst du `co auth google` aus und bestätigst den Zugriff im Browser. Sheets nutzt dieselbe Anmeldung wie `co gdrive`.

### Welche Befehle ändern die Tabelle?

`append` und `update` schreiben sofort ohne Vorschau. Prüfe vor der Freigabe nochmals die Bestellnummer und `_row`.

## Siehe auch

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Sheets CLI](/cli/gsheet)
- [Hermes Agent × Google Drive](/guides/hermes-agent-google-drive)
- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
