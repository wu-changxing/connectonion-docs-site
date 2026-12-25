---
title: "OpenCode mit Google Sheets verbinden | ConnectOnion"
description: "Lass OpenCode zuerst nur die Bestellungen lesen. Filtere mit co gsheet in der Vorschau auf 1.9.9 offene Bestellungen und prüfe vor jeder Änderung die Zeilennummer."
heading: "OpenCode mit Google Sheets verbinden"
lead: "Lass OpenCode zuerst nur die Bestellungen lesen. Filtere mit co gsheet in der Vorschau auf 1.9.9 offene Bestellungen und prüfe vor jeder Änderung die Zeilennummer."
source: "2ecfe33164b0"
anchors: ["sign-in-once","read-pending-orders","try-this-request-in-opencode","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Lass OpenCode den aktuellen Status und den Vorschlag nebeneinander anzeigen, bevor du die Änderung freigibst.

## 1. Einmal bei Google anmelden

Führe die Befehle im Terminal des Agenten aus und bestätige den Zugriff im Browser. Die Standardberechtigungen umfassen Gmail, Kalender, Drive und YouTube. Sheets nutzt die Drive-Anmeldung und erfordert die Vorschau auf 1.9.9.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 2. Offene Bestellungen lesen

Nutze eine Kopie namens `Orders` mit `order` und `status` als Spaltennamen in der ersten Zeile. Bitte OpenCode, nur die folgende Abfrage auszuführen. In jedem JSON-Objekt steht die ursprüngliche Zeilennummer in `_row`.

```bash
co gsheet read "Orders" --where status=pending
```

## 3. Beispielauftrag für OpenCode

Zeig den aktuellen Status neben der vorgeschlagenen Änderung. Frag mich vor jedem Schreibbefehl.

## Häufige Fragen

### Muss ich mich für Sheets erneut anmelden?

Bei ConnectOnion führst du `co auth google` aus und bestätigst den Zugriff im Browser. Sheets nutzt dieselbe Anmeldung wie `co gdrive`.

### Welche Befehle ändern die Tabelle?

`append` und `update` schreiben sofort ohne Vorschau. Prüfe vor der Freigabe nochmals die Bestellnummer und `_row`.

## Siehe auch

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Sheets CLI](/cli/gsheet)
- [OpenCode × Google Drive](/guides/opencode-google-drive)
- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
