---
title: "Outlook-CLI: Mail, Kalender und Teams (co outlook) | ConnectOnion"
description: "Eine Outlook-CLI ohne Azure-App-Registrierung. Mails lesen, suchen, entwerfen, planen und senden, dazu Kalender und Teams-Besprechungen verwalten."
heading: "Outlook-CLI (co outlook)"
source: "28e7ff50cf52"
anchors: ["quick-start","poll-a-shared-mailbox-without-writing-to-it","listen-for-new-mail","more-than-one-microsoft-account","setup","commands","co-outlook-contact-manage-contacts","co-outlook-show-the-inbox","co-outlook-inbox-list-received-email","co-outlook-read-ltgt-read-one-message","co-outlook-reply-ltgt-ltmessagegt-reply","co-outlook-send-lttogt-ltsubjectgt-ltmessagegt-send","co-outlook-sent-list-sent-email","co-outlook-search-ltquerygt-search","co-outlook-scheduled-co-outlook-cancel-ltgt-manage-scheduled-sends","co-outlook-calendar-your-calendar","same-functions-in-your-agent","troubleshooting"]
---

Verwalte E-Mails, Kontakte und Kalender deines Outlook-Kontos direkt im Terminal. Es ist derselbe Zugriff auf Microsoft Graph, den deine Agenten über das [Outlook-Tool](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md) und das [Microsoft-Calendar-Tool](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/microsoft_calendar.md) bekommen, als Befehle.

Outlook ist ein Produkt mit drei Bereichen, nämlich Mail, Kalender und Personen. `co outlook --help` ist genauso gegliedert: **Mail**, **Send**, **Scheduled sends**, **Contacts**, **Calendar**.

## Schnellstart

```bash
# Connect your Microsoft account (one-time)
co auth microsoft

# Check your inbox (the zero-arg default)
co outlook

# Read message #3 from that list (the listing prints its token)
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read

# Send a message
co outlook send alice@example.com "Hello" "Thanks for the meeting today!"

# Save and find contacts
co outlook contact add "Nadia Marsh" marsh@example.com
co outlook contact search nadia

# Your calendar
co outlook calendar today
co outlook calendar teams "Design review" 2026-09-10T10:00:00Z 2026-09-10T11:00:00Z --attendees a@x.com --yes
```

Das ist der ganze Umfang. Alles Weitere sind Einzelheiten. Jeder Befehl nennt am Ende den nächsten, auch in einer Pipe. Ein Agent, der `co outlook` bedient, muss also nie einen Befehlsnamen raten.

## Ein gemeinsames Postfach abfragen, ohne darin zu schreiben

Zuerst muss der Besitzer des Postfachs dem angemeldeten Konto in Exchange Lesezugriff geben. Nimm eine eigene env-Datei, wenn du zum Senden auch ein Konto mit vollem Zugriff nutzt.

```bash
co auth microsoft --read-only
co outlook folders --mailbox quotes@example.com --json
co outlook inbox --mailbox quotes@example.com --folder "Inbox/Quotes" --since 2026-12-10T10:00:00Z --until 2026-12-10T10:10:00Z --json
co outlook read MESSAGE_ID --mailbox quotes@example.com --json
co outlook download MESSAGE_ID --mailbox quotes@example.com --dir ./samples
```

Das Profil nur für Lesezugriff fragt `User.Read Mail.Read Mail.Read.Shared offline_access` an. Eine weiter gehende Zustimmung lehnt es ab. Der Anmeldedienst von OpenOnion muss das Profil `read-only` unterstützen. Bei einem öffentlichen Client in Microsoft Entra, der deinem Tenant gehört, aktivierst du die Flows für öffentliche Clients, erteilst dieselben delegierten Berechtigungen und nimmst stattdessen den folgenden Befehl. Anmeldung und Token-Erneuerung laufen dann direkt zu Microsoft.

```bash
co auth microsoft --read-only --app-id APPLICATION_UUID --tenant DIRECTORY_UUID
```

Gib den angezeigten Code nur bei einer Anmeldung ein, die du selbst gestartet hast. Ein Client-Secret ist nicht nötig. Mit `co auth microsoft` ersetzt du den Lesezugang durch vollen Zugriff. Die vorhandene Option `--core` enthält Rechte zum Schreiben und Senden.

Für dein eigenes Konto reicht `--folder` allein. Wählst du Ordner oder Postfach zusammen mit `--since`, werden alle Seiten gelesen, außer `-n` begrenzt auf die neuesten Nachrichten. Im Zeitraum ist der Anfang eingeschlossen und das Ende nicht. Hast du das vollständige JSON-Array erfolgreich verarbeitet, nimm die bisherige Endzeit als nächsten Anfang. Lass die Zeiträume etwas überlappen und entferne Duplikate nach Postfach und unveränderlicher `id`, damit verspätete Nachrichten nicht fehlen. Die JSON-Liste enthält, sofern vorhanden, `folderPath`, `internetMessageId`, `parentFolderId`, `webLink` und `hasAttachments`. Gib bei jedem Lesen und Herunterladen dasselbe Postfach an. Angehängte Nachrichten werden als MIME-Dateien mit der Endung `.eml` gespeichert. Weder beim Lesen gemeinsamer Postfächer noch beim Lesen mit JSON ist `--mark-read` erlaubt.

Siehe bei Microsoft die Anleitungen zu [delegiertem Mailzugriff](https://learn.microsoft.com/en-us/graph/outlook-share-messages-folders), [unveränderlichen IDs](https://learn.microsoft.com/en-us/graph/outlook-immutable-id) und zur [Anmeldung mit Gerätecode](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code).

## Auf neue Mails warten

`co outlook listen` behandelt ein Postfach wie den Posteingang einer Chat-App, genauso wie `co telegram listen`. Es folgt der Delta-Abfrage von Microsoft Graph und schreibt jede neue E-Mail nach `~/.co/inbox/outlook`. Von dort gibt `co outlook receive` sie als eine JSON-Zeile aus. Der Befehl liest nur: Er markiert, verschiebt und löscht nie eine Mail. Eine Anmeldung mit `--read-only` reicht also.

```bash
co outlook listen                         # runs in the background; one listener per computer
co outlook receive -t 60                  # the next email as JSON; exit 124 if none came
co outlook reply ID "Thanks, quote attached"   # replies and marks the listened email done
co outlook done ID                        # handled without a reply
co outlook ls                             # queued, not yet taken
co outlook log --since 7d                 # everything the listener has seen
co outlook check                          # sign-in, mailbox, folders and queue
```

Jede E-Mail kommt mit Betreff und reinem Text in `text`, der Adresse des Absenders in `sender` und der Unterhaltung in `chat`. Die IDs sind unveränderlich. `co outlook read ID` und `co outlook reply ID` funktionieren deshalb auch noch, wenn eine Regel die E-Mail verschoben hat. Eine E-Mail mit Dateien nennt den passenden Befehl mit `co outlook download`.

Die Einstellungen sind Umgebungsvariablen, zum Beispiel in der `.env` des Projekts:

| Variable | Standard | Was sie macht |
| --- | --- | --- |
| `CO_OUTLOOK_MAILBOX` | dein eigenes Postfach | Ein gemeinsames Postfach, etwa `quotes@example.com`. Braucht `Mail.Read.Shared`, das `co auth microsoft --read-only` anfragt |
| `CO_OUTLOOK_FOLDERS` | `Inbox` | Ordnerpfade, durch Kommas getrennt, so wie `co outlook folders` sie ausgibt |
| `CO_OUTLOOK_FROM` | alle | Nur diese Absender, durch Kommas getrennt. Ist die Variable gesetzt, wird auch Junk Email gelesen |
| `CO_OUTLOOK_EVERY` | `60s` | Wie oft nachgesehen wird: `90`, `90s`, `5m`. Nie öfter als alle 15 Sekunden |
| `CO_OUTLOOK_SINCE` | jetzt | Wie weit der erste Lauf von listen zurückreicht: `7d`, `12h` oder ein Datum |

Junk Email wird nur mit `CO_OUTLOOK_FROM` gelesen. Eine Angebotsanfrage neuer Kunden landet oft dort, aber ohne Absenderliste würde der Listener deinem Agenten jede Spam-Nachricht zum Beantworten vorlegen.

Der Listener antwortet nicht von selbst. Ein Handler in `host.yaml`, der Mails beantwortet, antwortet im Thread nur aus deinem eigenen Postfach. Eine Antwort im Namen eines gemeinsamen Postfachs sendest du selbst mit `co outlook reply`.

## Mehr als ein Microsoft-Konto

Verbinde ein zweites Konto, etwa ein Postfach, das dir eine Partnerfirma in ihrem eigenen Microsoft-365-Tenant eingerichtet hat, ohne dich bei deinem eigenen abzumelden:

```bash
co auth microsoft --add                         # sign in to the second account; your default stays
co outlook accounts                             # list them; * marks the default
co outlook --account sam@partner.example inbox  # one command as the second account
co outlook accounts default sam@partner.example # make it the default from now on
co outlook accounts remove sam@partner.example  # forget it on this computer
```

`--account` steht vor dem Befehl und funktioniert bei jedem `co outlook`-Befehl, auch bei Kalender und Kontakten. Ohne die Angabe nutzen die Befehle das Standardkonto.

Das Standardkonto ist wie bisher der Datensatz `MICROSOFT_*` in `~/.co/keys.env`. Mit nur einem Konto ändert sich also nichts. Jedes weitere Konto ist eine eigene Datei in `~/.co/microsoft-accounts/`, die nur die Anmeldung dieses Kontos enthält. Eine Token-Erneuerung bei einem Konto berührt die anderen deshalb nie. `co outlook accounts default` tauscht die Datensätze der beiden Dateien, keine der Anmeldungen geht verloren. Das Standardkonto lässt sich erst entfernen, wenn ein anderes Konto Standard ist.

Für ein Konto, das zu einem eigenen Projekt gehört, nimmst du `co --env-file PATH auth microsoft` und `co --env-file PATH outlook inbox`. Es bleibt dann in der env-Datei dieses Projekts.

## Einrichtung

`co outlook` braucht ein verbundenes Microsoft-Konto:

```bash
co auth microsoft
```

Das öffnet den OAuth-Ablauf von Microsoft und speichert die Zugangsdaten `MICROSOFT_*` (Access-Token, Refresh-Token, Scopes, E-Mail-Adresse, Ablauf) in der globalen `~/.co/keys.env` oder in der Datei, die du mit `co --env-file PATH auth microsoft` nennst. Ein Projektverzeichnis wählt nie von sich aus Zugangsdaten aus.

Das gespeicherte Access-Token wird so lange genutzt, wie es gültig ist. Erneuert wird es nur in den letzten fünf Minuten vor dem Ablauf oder wenn Microsoft Graph mit 401 antwortet. Vor 1.8.4 verwarf jeder Befehl das gespeicherte Token und ging zuerst über den Broker für die Erneuerung. Fiel oo-api aus, sah ein völlig erreichbares Postfach deshalb wie abgelaufen aus (#1312).

Microsoft-Zugangsdaten bleiben lokal bei der CLI. oo-api übernimmt den OAuth-Austausch und die Erneuerung als zustandsloser Proxy, während Outlook gewechselte Tokens in die ausgewählte env-Datei zurückschreibt. Das Backend behält das Token-Paar nicht.

Befehle für Kontakte brauchen `Contacts.ReadWrite`, Befehle für den Kalender brauchen `Calendars`. Hast du dich angemeldet, bevor diese angefragt wurden, führ `co auth microsoft` noch einmal aus, um sie zu erteilen. Eine Token-Erneuerung kann keine Scopes hinzufügen. Alle angefragten Scopes stehen unter [Microsoft-Integration](../integrations/microsoft.md).

## Befehle

### `co outlook contact`: Kontakte verwalten

Kontakte sind bewusst klein gehalten: ein Anzeigename und eine E-Mail-Adresse.

```bash
# Create
co outlook contact add "Nadia Marsh" marsh@example.com

# List (25 by default)
co outlook contact list
co outlook contact list -n 50

# Find by a case-insensitive name or email substring
co outlook contact search nadia
co outlook contact search gmail.com -n 10
```

`list` und `search` geben im Terminal eine Rich-Tabelle aus. In einer Pipe ist jeder Kontakt eine durch Tabs getrennte Zeile mit `name`, `email` und vollständiger Microsoft-Graph-ID. Skripte bekommen also keine gekürzten Werte.

### `co outlook`: den Posteingang zeigen

Ohne Unterbefehl siehst du deine neuesten E-Mails. Dasselbe wie `co outlook inbox`.

```bash
co outlook
```

### `co outlook inbox`: empfangene E-Mails auflisten

```bash
co outlook inbox                 # last 10
co outlook inbox -n 25           # last 25  (alias: --last)
co outlook inbox -u              # only unread  (alias: --unread)
```

Ungelesene Nachrichten sind mit einem grünen `●` markiert. Das `#` ganz links ist die Nummer der E-Mail. Jede Liste aus Posteingang oder Suche gibt außerdem eine Zeile `Listing: <listing-id> (expires in 15 minutes ...)` aus. Eine Nummer meint nur eine Zeile aus *dieser* Liste. Gib deshalb beides an: `co outlook read 3 --listing <listing-id>`. Die Listing-ID ist an das verbundene Konto gebunden und läuft nach 15 Minuten ab. Eine spätere Liste (auch eine leere) ändert nie, worauf die Zeilen einer älteren Listing-ID zeigen. Eine bloße Nummer ohne `--listing` wird abgelehnt, statt zu raten. Vor 1.8.9 gab es nur eine gespeicherte Nummerierung. Sie überdauerte `inbox --json` und leere Suchen, und `reply 1` konnte jemand anderem antworten als der Person auf dem Bildschirm (#1754). Die Ausgabe mit `--json` enthält vollständige Nachrichten-IDs und legt keine Liste fest. Vollständige IDs funktionieren überall ohne Listing-ID.

**Optionen**

- `--last, -n`: wie viele angezeigt werden (Standard: 10)
- `--unread, -u`: nur ungelesene Nachrichten

### `co outlook read <#>`: eine Nachricht lesen

```bash
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read
co outlook read <message-id>
```

Gibt die ganze Nachricht aus (Absender, Betreff, Datum, Inhalt). Der Befehl nimmt ein `#` mit der `--listing`-ID der Liste aus Posteingang oder Suche, in der es stand, oder eine vollständige Graph-Nachrichten-ID. Standardmäßig bleibt die Nachricht ungelesen. Nimm `--mark-read`, wenn sie mit dem Öffnen als gelesen gelten soll. Diese Option braucht den Scope `Mail.ReadWrite`.

### `co outlook reply <#> <message>`: antworten

```bash
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply <message-id> "Sounds good, see you then."
```

Sendet eine Antwort im Thread auf eine E-Mail aus dieser Liste (oder mit vollständiger Nachrichten-ID). Mit `-` als Nachricht wird der Text der Antwort von stdin gelesen. Mit `--at +2h` (oder einer ISO-Zeit in UTC) planst du die Antwort wie eine geplante E-Mail. Eine geplante Antwort ist ein Antwortentwurf, den Exchange bis dahin zurückhält. Sie braucht deshalb den Scope `Mail.ReadWrite` und erscheint in `co outlook scheduled` wie jede andere geplante E-Mail.

**Optionen**

- `--listing`: Listing-ID, die mit der Tabelle ausgegeben wird, bei einem `#` erforderlich
- `--all`: allen in der E-Mail antworten (ursprüngliches An und Cc), nicht nur dem Absender
- `--cc`: CC-Empfänger (durch Kommas getrennt), die Antwort bleibt in ihrem Thread
- `--bcc`: BCC-Empfänger (durch Kommas getrennt)
- `--attach, -a FILE`: eine lokale Datei anhängen, für mehrere wiederholen
- `--at`: Zustellung planen: `+30m`, `+2h` oder eine ISO-Zeit in UTC

**Eine dritte Person in Kopie:** `--cc` und `--bcc` werden an der Antwortaktion von Graph gesetzt (oder mit `--at` am aufgeschobenen Antwortentwurf). Die Nachricht behält damit ihre Header `In-Reply-To` / `References` und landet in der vorhandenen Unterhaltung. Vor 1.8.4b1 ging das nur mit einem neuen `co outlook send` mit „RE:“ im Betreff, das beim Empfänger als neuer Thread ohne Verlauf ankam (#1247):

```bash
co outlook reply 3 "Looping in Sam so he has the context." --listing <listing-id> --cc sam@example.com
```

**In einem Gruppen-Thread antworten:** Eine einfache Antwort erreicht nur den Absender. `--all` ruft `replyAll` von Graph auf (oder erstellt mit `--at` einen Entwurf über `createReplyAll`). Alle im ursprünglichen An und Cc bekommen die Antwort dann im selben Thread. Vor 1.8.9b19 erreichtest du alle nur mit einem neuen `co outlook send` mit „Re:“ im Betreff, was bei jedem Empfänger ein neuer Thread war (#1834):

```bash
co outlook reply 3 "Thanks both, Thursday works." --listing <listing-id> --all
```

`--all` lässt sich mit `--cc`, `--bcc`, `--attach` und `--at` kombinieren. Mit `--cc` kommen die genannten Personen zum ursprünglichen Cc hinzu, statt es zu ersetzen. Du selbst stehst nicht im Cc.

**Anhänge:** dieselben Dateien, dieselbe Grenze und dasselbe Flag wie bei `send`, und es bleibt eine echte Antwort:

```bash
co outlook reply 3 "Signed copy attached." --listing <listing-id> \
    --attach signed.pdf --attach cover.png
```

Die Dateien hängen an der Antwortaktion von Graph. Die Nachricht bleibt also in der ursprünglichen Unterhaltung und geht nicht als neue E-Mail raus. Anhänge und `--at` lassen sich kombinieren: Eine geplante Antwort behält ihre Dateien (sie werden dem Antwortentwurf hinzugefügt, bevor er geplant wird).

### `co outlook send <to> <subject> <message>`: senden

```bash
co outlook send bob@example.com "Subject line" "Body text"
```

Alle drei Argumente sind Pflicht und richten sich nach der Position. `to`, `--cc` und `--bcc` nehmen mehrere Adressen durch Kommas getrennt.

**Optionen**

- `--cc`: CC-Empfänger (durch Kommas getrennt)
- `--bcc`: BCC-Empfänger (durch Kommas getrennt)
- `--attach, -a FILE`: eine lokale Datei anhängen, für mehrere wiederholen
- `--at`: Zustellung planen: `+30m`, `+2h` oder eine ISO-Zeit in UTC

**Anhänge:** Screenshots, PDFs, Bilder, was du willst:

```bash
co outlook send bob@example.com "Report" "See attached." \
    --attach report.pdf --attach screenshot.png
```

> Die Grenze von `sendMail` in Graph liegt bei insgesamt ~3MB für alle Anhänge. Ein Mensch, der die CLI aufruft, darf ausdrücklich eine Datei außerhalb des Projekts nennen. Die `Outlook()`-Tools für Agenten bleiben auf Projektdateien beschränkt.

**Planen:** Die Nachricht wird als Entwurf mit aufgeschobener Sendezeit angelegt, und Exchange hält sie bis dahin zurück. Den Entwurf anzulegen braucht den Scope `Mail.ReadWrite`, den `co auth microsoft` standardmäßig erteilt. Ein Token aus der Zeit davor braucht noch einmal `co auth microsoft`:

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook send bob@example.com "Launch" "We're live!" --at 2026-07-06T15:30:00Z
```

`+30m` / `+2h` zählen ab jetzt, alles andere gilt als ISO-Zeit in UTC. Die Bestätigung nennt den Weg zurück, denn eine geplante E-Mail willst du am ehesten noch zurücknehmen (#1314):

```
✓ Scheduled for 2026-09-09T22:30:00Z to bob@example.com
  From: you@example.com
  Cancel before it goes out: co outlook scheduled, then co outlook cancel <#>
Next: co outlook scheduled
```

**Als Entwurf speichern:** `--draft` legt die Nachricht in deine Outlook-Entwürfe, statt sie zu senden. Du stellst sie fertig und sendest sie selbst. Die Option nimmt `--cc`, `--bcc` und `--attach`, braucht denselben Scope `Mail.ReadWrite` und gibt einen Link aus, der den Entwurf öffnet. `reply --draft` behält die Antwort in ihrem Thread, mit ausgefülltem An und Cc. Ein Entwurf wird nie gesendet, deshalb wird `--draft` zusammen mit `--at` abgelehnt (#2729):

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
co outlook drafts          # unsent drafts, newest first, numbered, with links; scheduled sends are left out
co outlook send-draft 1               # send draft 1 as it now reads in Outlook
co outlook send-draft 1 --at +2h      # or schedule it: it moves to co outlook scheduled
co outlook delete-draft 2             # delete draft 2
```

`send-draft` und `delete-draft` nehmen Nummern nur aus der letzten Liste von `co outlook drafts` und lesen die Nachricht zuerst. Alles, was kein Entwurf ist (eine empfangene oder gesendete E-Mail), wird abgelehnt und weder gesendet noch gelöscht.

**Lange Texte:** Mit `-` als Nachricht wird der Text von stdin gelesen:

```bash
co outlook send alice@example.com "Weekly update" - < body.txt
```

### `co outlook sent`: gesendete E-Mails auflisten

```bash
co outlook sent            # last 10
co outlook sent -n 25      # last 25
```

### `co outlook search <query>`: suchen

```bash
co outlook search "quarterly report"
co outlook search invoice -n 25
```

Findet Treffer in Betreff und Text über die Suche von Microsoft Graph.

### `co outlook scheduled` / `co outlook cancel <#>`: geplante E-Mails verwalten

```bash
co outlook scheduled      # what's queued, and when it sends
co outlook cancel 1       # cancel it before Exchange sends it
```

Zeigt jede E-Mail, die auf ihre geplante Zustellung wartet (Entwürfe mit aufgeschobener Sendezeit), nummeriert zum Abbrechen, mit Empfänger, Betreff und lokaler Sendezeit:

```
                     ⏰ Outlook — scheduled sends
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━┓
┃ To                          ┃ Subject                ┃ Sends at     ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━┩
│ greta.holloway@unsw.edu.au │ RE: Access to the MCIC │ Jul 07 08:00 │
└─────────────────────────────┴────────────────────────┴──────────────┘
```

Geplante E-Mails liegen bis zur Zustellung in den Entwürfen. `cancel` löscht die wartende Nachricht, sodass sie nie rausgeht. (Manche Exchange-Tenants für Arbeit, Schule oder Uni lehnen das Löschen mit 403 ab. Nimm dort „Cancel Send“ in Outlook selbst.)

### `co outlook calendar`: dein Kalender

Das Microsoft-Gegenstück zu dem, was `co gcalendar` für Google macht, Unterbefehl für Unterbefehl (`teams`, wo Google `meet` hat). Termin-IDs sind stabile Graph-IDs, nie Zeilennummern. Lesen läuft sofort. Jeder Schreibvorgang zeigt standardmäßig eine Vorschau und gibt genau den Befehl mit `--yes` aus, der ihn ausführt.

| Befehl | Python-Methode von `MicrosoftCalendar` |
| --- | --- |
| `list --days 7 -n 20` | `list_events` |
| `today` | `get_today_events` |
| `read EVENT_ID` | `get_event` |
| `meetings --days 7` | `get_upcoming_meetings` |
| `free 2026-09-10 --minutes 30` | `find_free_slots` |
| `create TITLE START END [--attendees … --location … --description …]` | `create_event` |
| `teams TITLE START END --attendees EMAILS` | `create_teams_meeting` |
| `update EVENT_ID --title … --start … --end …` | `update_event` |
| `delete EVENT_ID` | `delete_event` |

```bash
co outlook calendar                                 # bare = upcoming events
co outlook calendar today
co outlook calendar free 2026-09-10 --minutes 30
co outlook calendar create "Standup" 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00
# {"mode": "preview", "operation": "create", ...}
# No changes made.
# Next: co outlook calendar create Standup 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00 --yes
```

Zeiten: Ein ISO-Offset wird in UTC umgerechnet, eine Zeit ohne Offset gilt als UTC. Graph bekommt jeden Termin mit `timeZone: UTC`. Jede ausgegebene Zeit nennt ihre Zone: Listen sagen `UTC`, und ein mit Offset eingegebener Termin wird mit diesem Offset bestätigt (`Start: 2026-09-10 09:00 AM +10:00`). So kannst du ihn mit deiner Eingabe vergleichen. Vor 1.8.9 standen Zeiten ohne Zone da, und eine Besprechung in Sydney um 16 Uhr las sich als `06:00 AM` (#1755). `update` behält weggelassene Felder. Leere Strings löschen kein Feld. `free` deckt 09:00–17:00 UTC ab, und nur in diesem Kalender, nicht in denen der Teilnehmenden. Braucht den Scope `Calendars`.

Exit-Code 0 steht für eine Leseabfrage, eine Vorschau oder einen erfolgreichen Schreibvorgang, 1 für einen Fehler im Betrieb mit einem Befehl zur Behebung, 2 für ungültige Argumente. Ein Graph-Fehler gibt seinen HTTP-Status und einen nächsten Befehl aus, nie den Text der Antwort.

## Dieselben Funktionen in deinem Agenten

Die CLI ist eine dünne Hülle um das [Outlook-Tool](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md). Alles, was `co outlook` kann, kann dein Agent auch:

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Check my inbox and send the report to alice@example.com")
```

Oder ruf das Tool direkt auf:

```python
outlook = Outlook()
outlook.list_inbox(last=10, unread=True)
outlook.add_contact("Nadia Marsh", "marsh@example.com")
outlook.list_contacts(max_results=25)
outlook.search_contacts("nadia")
outlook.send(
    "alice@example.com", "Report", "See attached.",
    attachments=["report.pdf"],
    send_at="2026-07-06T15:30:00Z",
)
```

## Fehlerbehebung

Jeder Fehler nennt die Ebene, die wirklich kaputt ist. Die ausgegebene Zeile `Next:` ist deshalb die Lösung (#1313). Drei Ebenen können ausfallen, und jede hat ihren eigenen Befehl:

| Ausgegebene Ursache | Ebene | Nächster Befehl |
| --- | --- | --- |
| `Microsoft account not connected` | kein lokaler Datensatz | `co auth microsoft` |
| `Microsoft <scope> permission missing` (Mail, `Contacts.ReadWrite`, `Calendars`) | der Datensatz ist älter als der Scope | `co auth microsoft`, eine Token-Erneuerung kann keine Scopes hinzufügen |
| `No OpenOnion API key …` / `OpenOnion authentication failed while refreshing provider access.` | dein OpenOnion-Schlüssel fehlt oder gilt nicht mehr, die Zustimmung bei Microsoft ist in Ordnung | `co auth` |
| `Microsoft authorization expired or was revoked.` | Microsoft hat das Refresh-Token abgelehnt | `co auth microsoft` |
| `Microsoft access token is expiring and the saved record has no refresh token.` | unvollständiger lokaler Datensatz | `co auth microsoft` |
| `Microsoft Graph API error (HTTP nnn).` | Graph hat den Aufruf abgelehnt, der Text wird nie ausgegeben | der nächste Schritt des jeweiligen Befehls (`co outlook inbox`, `co outlook calendar list`) |

Weitere Fälle:

- **`No email #N in your inbox`** → die Nummer gibt es nicht. Führ `co outlook inbox` aus, um die Liste zu erneuern.
- **`co outlook cancel` wird mit 403 abgelehnt** → manche Exchange-Tenants für Arbeit, Schule oder Uni sperren aufgeschobene Nachrichten gegen das Löschen über die API. Nimm dann Cancel Send in Outlook. Bei persönlichen outlook.com-Konten funktioniert das Abbrechen normal.

Teams-Besprechungen brauchen ein Microsoft-Konto für Arbeit, Schule oder Uni. Bevor `co outlook calendar teams` etwas anlegt, liest es `allowedOnlineMeetingProviders` des Kalenders. Steht `teamsForBusiness` nicht darin (ein persönliches outlook.com-Konto meldet `unknown`), endet es mit Exit-Code 1 und "This Microsoft account can't create Teams meetings". Es wird kein Termin angelegt und keine Einladung gesendet. Ohne diese Prüfung würde Graph den Wunsch nach Teams ignorieren, den Termin trotzdem anlegen und allen Teilnehmenden eine Einladung ohne Link schicken.

Liefert das Anlegen bei einem Konto, das Teams erlaubt, trotzdem einen Termin ohne brauchbaren Besprechungslink, endet der Befehl mit Exit-Code 1 und behält die Termin-ID. Sieh dir diesen Termin mit `co outlook calendar read EVENT_ID` an und leg ihn nicht noch einmal an. Fehlt die Termin-ID, liste zuerst den Kalender auf, bevor du wieder schreibst.
