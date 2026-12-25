---
title: "Google-Calendar-CLI mit Meet-Links (co gcalendar) | ConnectOnion"
description: "Eine CLI für Google Calendar: Termine auflisten, freie Zeiten finden, Termine oder Google-Meet-Links erstellen. Änderungen zeigen eine Vorschau, bis du bestätigst."
heading: "Google-Calendar-CLI (`co gcalendar`)"
source: "ad9df553268b"
anchors: ["see-also"]
---

Führ `co auth google` aus, dann `co gcalendar list`. Termin-IDs sind feste IDs, keine Zeilennummern.

| Befehl | Python-Methode von GoogleCalendar |
| --- | --- |
| `list --days 7 --last 20` | `list_events` |
| `today` | `get_today_events` |
| `read EVENT_ID` | `get_event` |
| `meetings --days 7` | `get_upcoming_meetings` |
| `free 2026-09-07 --minutes 30` | `find_free_slots` |
| `create TITLE START END` | `create_event` |
| `meet TITLE START END --attendees EMAILS` | `create_meet` |
| `update EVENT_ID --title TITLE` | `update_event` |
| `delete EVENT_ID` | `delete_event` |

`co gcalendar` ohne Unterbefehl listet die nächsten Termine auf. Die Optionen stehen im `--help` jedes Befehls. Erstellen, Meet, Ändern und Löschen zeigen standardmäßig nur eine Vorschau, erst `--yes` führt die Änderung aus. Eine Vorschau zeigt die Argumente und beweist nicht, dass du auf das Konto zugreifen kannst. Ist unklar, ob eine Änderung ankam, sieh im Konto nach, bevor du sie wiederholst.

Zeiten mit ISO-Offset werden in UTC umgerechnet, Zeiten ohne Zeitzone gelten als UTC. Es geht nur um den Hauptkalender. Freie Zeiten werden von 09:00 bis 17:00 UTC gesucht, über alle Ergebnisseiten und mit ganztägigen Terminen als belegt, aber ohne die Kalender anderer Teilnehmender. Beim Ändern bleiben weggelassene Felder erhalten, und leere Zeichenketten löschen kein Feld.

Exit-Code 0 bedeutet: gelesen, Vorschau gezeigt oder Änderung erfolgreich beantwortet. 1 ist ein Fehler im Betrieb, mit einem Hinweis zur Lösung, 2 sind ungültige Argumente. Die Ausgabe endet mit genau einem nächsten Befehl, auch in einer Pipe. Siehe [Google-Anmeldung](../integrations/google.md).

## Siehe auch

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Sheets CLI](/cli/gsheet)
