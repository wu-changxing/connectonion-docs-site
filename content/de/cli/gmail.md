---
title: "Gmail-CLI für Claude Code, Codex und Skripte (co gmail) | ConnectOnion"
description: "Eine Gmail-CLI, für die du kein Google-Cloud-Projekt anlegst. Lesen, suchen, entwerfen, senden und antworten im Terminal, oder du überlässt es Claude Code oder Codex."
heading: "Gmail-CLI (`co gmail`)"
source: "0defe3aa7781"
anchors: ["quick-start","setup","how-it-compares-with-other-gmail-command-line-tools","commands","co-gmail-show-the-inbox","co-gmail-read-ltgt-read-one-email","co-gmail-reply-ltgt-ltmessagegt-reply","co-gmail-draft-build-and-review-an-unsent-message","co-gmail-send-lttogt-ltsubjectgt-ltmessagegt-send-immediately","co-gmail-sent-recently-sent","co-gmail-search-ltquerygt-search","piping","structured-pages-and-mailbox-actions","human-output","using-it-from-an-agent","troubleshooting","see-also"]
---

Sende und lies E-Mails aus deinem Gmail-Konto direkt im Terminal. Es ist derselbe Zugriff auf die Gmail-API, den deine Agenten über das [Gmail-Tool](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md) bekommen, nur als Befehl.

## Schnellstart

```bash
# Connect your Google account (one-time)
co auth google

# Check your inbox (the zero-arg default)
co gmail

# Read message #3 from the inbox list
co gmail read 3 --listing <listing-id>

# Create, review, and then explicitly send a draft
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft list               # choose the new draft's row from this listing
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

Nimm die Zeile, die zu deinem Entwurf gehört. `create` gibt seine vollständige ID aus, macht ihn aber nicht zu Zeile 1. Statt noch einmal aufzulisten, kannst du diese ID direkt verwenden.

## Einrichtung

`co gmail` braucht ein verbundenes Google-Konto:

```bash
co auth google
```

Das öffnet den OAuth-Ablauf von Google und speichert die `GOOGLE_*`-Zugangsdaten (Access-Token, Refresh-Token, Scopes, E-Mail) in der ausgewählten env-Datei, standardmäßig global in `~/.co/keys.env`. Mit `co --env-file /absolute/project/.env auth google` wählst du ausdrücklich eine andere Datei. Tokens erneuern sich von selbst: Das Access-Token wird am Anfang jedes Befehls erneuert, du autorisierst also nur einmal. Entwürfe zu erstellen und zu bearbeiten braucht den Scope `gmail.modify`. Verbinde dich neu, wenn ein älteres Token ihn nicht hat.

Welche Scopes angefragt werden, steht unter [Google-Integration](../integrations/google.md).

## Vergleich mit anderen Gmail-Werkzeugen für die Kommandozeile

`co gmail` braucht weder ein Google-Cloud-Projekt noch ein App-Passwort: Du meldest dich einmal im Browser bei Google an. Die anderen Werkzeuge in der Tabelle brauchen ein Projekt, ein App-Passwort oder ein Token, das du selbst bereitstellst.

| Werkzeug | Liest E-Mails | Was du zuerst einrichtest | Passt, wenn |
| --- | --- | --- | --- |
| `co gmail` | Ja | `co auth google`, im Browser | du Gmail im Terminal oder in Claude Code oder Codex willst und Entwürfe vor dem Senden prüfst |
| [`gwscli`](https://developers.google.com/workspace/guides/workspace-cli), die offizielle Workspace-CLI von Google | Ja | Ein Google-Cloud-Projekt und einen OAuth-Client | du das Werkzeug von Google selbst willst |
| [`gog`](https://github.com/openclaw/gogcli) | Ja | Ein Google-Cloud-Projekt und einen Desktop-OAuth-Client | du einen Befehl für fast ganz Google Workspace willst, mit einem Nur-Lese-Modus |
| [Himalaya](https://github.com/pimalaya/himalaya) | Ja | Ein App-Passwort oder ein Token aus einem anderen Programm | du auch E-Mails anderer Anbieter liest, über IMAP, JMAP oder Microsoft Graph |
| [`msmtp`](https://marlam.de/msmtp/) | Nein, es sendet nur | Ein App-Passwort oder ein OAuth-Token | ein Server oder ein Skript nur E-Mails senden muss |

Ein App-Passwort funktioniert nur bei einem Konto mit Bestätigung in zwei Schritten, und Google [empfiehlt App-Passwörter nicht](https://support.google.com/accounts/answer/185833).

Die anderen Werkzeuge sind nach ihrer eigenen Dokumentation beschrieben, gelesen am 1. Januar 2027.

## Befehle

### `co gmail`: den Posteingang anzeigen

Ohne Unterbefehl zeigt der Aufruf deine neuesten E-Mails. Das ist dasselbe wie `co gmail inbox`.

```bash
co gmail                 # 10 most recent
co gmail inbox -n 25     # last 25
co gmail inbox -u        # unread only
```

Jede Liste gibt eine Listing-ID in der Zeile `Listing:` aus. Eine Nummer braucht diese ID, zum Beispiel `co gmail read 3 --listing <listing-id>`. Vollständige IDs brauchen sie nicht. Listen sind 15 Minuten lang eingefroren und an das Konto gebunden, das der Provider bestätigt hat. Rufst du danach Posteingang, Suche, gesendete Mails oder eine leere Liste auf, ändert das keine frühere Zeile. Bis zu 128 Listen werden aufbewahrt. Abgelaufene, verdrängte, beschädigte oder nicht passende Listen enden mit Exit-Code 1. Liste neu auf oder nimm eine vollständige ID. Alte Zwischenspeicher der letzten Liste werden ignoriert. Nummern ohne Listing-ID schlagen jetzt fehl, statt eine mehrdeutige Nachricht zu wählen.

Ein grüner ● markiert Ungelesenes.

### `co gmail read <#>`: eine E-Mail lesen

```bash
co gmail read 3 --listing <listing-id>                    # by listing number
co gmail read 18f2c9d0a1b2c3d4     # by full message id
co gmail read 3 --listing <listing-id> --mark-read         # explicitly consume it
```

Gibt die Kopfzeilen in einem Kasten aus und darunter den Text. Standardmäßig bleibt eine ungelesene Nachricht ungelesen. `--mark-read` ändert das ausdrücklich und braucht `gmail.modify` oder die Berechtigung für das ganze Postfach. Eine bekannte reine Leseberechtigung endet mit Exit-Code 1. Fehlen lokal Angaben zu den Scopes, entscheidet der Provider. Der Befehl meldet nie Erfolg, wenn das gewünschte Markieren als gelesen fehlgeschlagen ist.

### `co gmail reply <#> <message>`: antworten

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Sounds good, see you then."
cat reply.txt | co gmail reply 18f2c9d0a1b2c3d4 -
```

Mit Thread: Die Antwort landet in der ursprünglichen Unterhaltung. Bei `-` als Nachricht wird der Text aus stdin gelesen.

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Signed copy attached." --cc sam@example.com --attach signed.pdf
co gmail reply 18f2c9d0a1b2c3d4 "Thanks both" --all
co gmail reply 18f2c9d0a1b2c3d4 "Draft for review" --draft --attach signed.pdf
```

- `--cc`, `--bcc` und `--attach/-a` (mehrfach möglich) funktionieren wie bei `co gmail send`, und die Antwort bleibt in ihrem Thread. Eine fehlende Datei endet mit Exit-Code `1`, bevor etwas gesendet wird.
- `--all` behält auch das ursprüngliche An und Cc. Deine eigenen Adressen fallen heraus, ebenso doppelt aufgeführte.
- `--draft` speichert die Antwort ungesendet im selben Thread (threadId, `In-Reply-To`, `References`) und gibt die Entwurfs-ID aus. Gmail speichert die Antwort mit allen Anhängen in einem Entwurf. Besteht ein lokaler Anhang die Prüfung nicht, bricht der Befehl ab, bevor er den Entwurf anlegt. Danach funktionieren `co gmail draft attach`, `review` und `send` damit, und er bleibt im Thread.
- Ein `--at` gibt es nicht. Die Gmail-API kann nicht zeitversetzt senden. Bis es das Zurückhalten auf dem Server (#934) gibt, hältst du eine Antwort mit `--draft` zurück.

### `co gmail draft`: eine Nachricht vorbereiten und prüfen

Sobald Anhänge oder Drive-Dateien im Spiel sind, ist der Weg über den Entwurf der sichere. Erstellen, anhängen, entfernen, ersetzen und ansehen senden keine Mail. `draft review` ist die maßgebliche letzte Prüfung. `preview` bleibt für bestehende Aufrufe ein Befehl zum Nachsehen. Senden braucht ein Token aus genau dieser Prüfung oder die Bestätigung in einem echten Terminal, die standardmäßig auf Nein steht. Ein per Pipe übergebenes `yes` kann nichts freigeben.

```bash
co gmail draft list
co gmail draft create alice@example.com "Report" "Please review."
co gmail draft list               # select the matching row before using a number
co gmail draft attach <draft-id> report.pdf
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

Entwurfsnummern brauchen `--listing <listing-id>` aus `co gmail draft list`, und für Konto und Ablauf gelten dieselben Regeln wie bei Nachrichten. Listing-IDs von Nachrichten finden keine Entwürfe. Eine vollständige Entwurfs-ID von Gmail funktioniert ohne Liste. Anhangsnummern kommen aus `draft preview` und beziehen sich weiterhin auf das aktuelle Anhangsverzeichnis dieses Entwurfs. Beim Erstellen eines Entwurfs wird seine ID ausgegeben, eingefrorene Listen ändern sich nicht. Der Zwischenspeicher, der nur IDs enthält, liegt in `gmail-listings/` im globalen Konfigurationsverzeichnis. Er speichert einen Hash des Kontos, nicht die Kontoadresse und keine Nachrichteninhalte. Antwortest du mit Nein, beendest du die Eingabe oder unterbrichst du die Rückfrage, bleibt der Entwurf erhalten, der Exit-Code ist 1, und der Befehl zum Prüfen wird noch einmal ausgegeben.

Nimm lokale Dateien oder Dateien aus Drive, ohne den Drive-Inhalt vorher auf die Festplatte zu kopieren:

```bash
co gdrive list -n 20
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id>          # attach Drive row 3 as bytes
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id> --link   # append its Drive URL instead
co gmail draft remove <draft-id> 2
co gmail draft replace <draft-id> 1 corrected.pdf
co gmail draft replace <draft-id> 1 3 --drive --drive-listing <Drive-listing-id>
co gmail draft replace <draft-id> 1 <Drive-file-id> --drive --link
```

Google Docs, Sheets, Slides und Drawings werden in denselben Formaten exportiert wie bei `co gdrive get`. Ein Drive-Link ändert die Freigabe der Datei nicht. Die Empfänger brauchen weiterhin selbst Zugriff. Alle dekodierten Anhänge zusammen dürfen höchstens 25.000.000 Bytes groß sein, das fertige MIME höchstens 35.000.000 Bytes. Das sind dezimale MB, wie in der bestehenden SDK-Konstante. `review --json` enthält Konto, Absender, An/Cc/Bcc, Text samt Hash, Entwurfs- und Thread-ID, das Quellenverzeichnis, die Größen pro Datei und insgesamt, die Größe des fertigen MIME und als Base64, Grenzen, Warnungen und das Token der Prüfung. Das Feld `items` nennt zuerst Dateien, dann verwaltete Links. Das alte `attachments` enthält wie bisher nur Dateien. Unbekannte Größen von Links sind `null`.

Verwaltete Drive-Einträge bleiben im MIME des Providers erhalten. Beliebige URLs im Text werden nie zu verwalteten Einträgen. Bei Links bleibt die Freigabe unverändert, und der Zugriff der Empfänger ist nicht geprüft. Willst du den Text eines verwalteten Links für sich bearbeiten, musst du den Eintrag entfernen oder ersetzen. Gewöhnliche Änderungen ändern das Token der Prüfung. Quellangaben werden aus der ausgehenden Nachricht entfernt, nachdem sie in den Hash der Prüfung eingeflossen sind.

Beim Senden wird der Entwurf neu geholt und jedes geänderte Token abgelehnt. Dann geht genau das geprüfte MIME mit der Entwurfs-ID in einer einzigen Gmail-Anfrage `drafts.send` raus. Eine späte Änderung beim Provider kann die ausgehenden Bytes nicht austauschen, beim Verbrauchen des Entwurfs aber verloren gehen. Gmail bietet für Entwürfe kein Compare-and-Swap. Bearbeite sie also nicht gleichzeitig an zwei Orten. Beim Erstellen und Ändern werden ungültige Quellen und zu großes MIME abgelehnt, bevor beim Provider geschrieben wird. Geht dessen Antwort auf eine Änderung verloren, kann sie trotzdem gelungen sein. Sieh dir den Entwurf an, bevor du es wiederholst.

Vor dem Absenden wird im globalen Verzeichnis `gmail-send-attempts/` ein privater Versandvermerk für dieses Konto und diesen Entwurf gespeichert. Er enthält Hashes und Beleg-IDs, nie den Inhalt der Nachricht. Bei einer mehrdeutigen Antwort prüft ein weiterer Sendebefehl zuerst die vorhersagbare Message-ID. Gmail kann diesen Header umschreiben. Neue Versuche tragen deshalb zusätzlich `X-ConnectOnion-Send-Attempt` im geprüften MIME. Fehlt die Message-ID, sieht sich die Wiederherstellung höchstens 100 Metadateneinträge gesendeter Nachrichten seit fünf Minuten vor dem Absenden an und verlangt genau einen passenden Header. Gibt es eine weitere Ergebnisseite, einen doppelten Vermerk oder keinen Treffer, bleibt das Ergebnis ungewiss, und es wird nicht erneut gesendet. Ältere Versuche ohne diesen Header bleiben geschützt, können diesen Ausweg aber nicht nutzen. Entferne den Eintrag nicht, um eine Wiederholung zu erzwingen. Ein bestätigter Beleg lässt sich auch dann zurückgeben, wenn Gmail den Entwurf schon entfernt hat. Nach einer ausdrücklichen HTTP-Ablehnung kannst du es später bewusst noch einmal versuchen. Das schützt lokal vor doppeltem Senden. Es ist keine Garantie von Gmail, dass über andere Clients oder Computer hinweg genau einmal gesendet wird. Das bestehende direkte Senden und Antworten läuft weiter davon getrennt.

Das Skript für den Live-Abnahmetest prüft den beim Provider gespeicherten Inhalt und meldet getrennt, ob das Label des Posteingangs zu sehen war. Wohin das Postfach sortiert, ändert den Versandbeleg nicht, und ein unabhängiger Beweis für die Zustellung per SMTP ist das nicht.

### `co gmail send <to> <subject> <message>`: sofort senden

```bash
co gmail send alice@example.com "Report" "See notes below."
co gmail send alice@example.com "Report" - < body.txt
co gmail send a@x.com,b@y.com "Update" "Shipping today" --cc lead@x.com
co gmail send alice@example.com "Report" "Attached" -a report.pdf -a chart.csv
```

Mehrere Empfänger trennst du mit Kommas. `--cc` und `--bcc` funktionieren genauso. Bei `-` als Nachricht wird der Text aus stdin gelesen. Für mehrere Dateien wiederholst du `-a`/`--attach`. Zusammen dürfen sie höchstens 25 MB groß sein. Weil ein Mensch diese Pfade ausdrücklich wählt, darf die CLI eine Datei außerhalb des aktuellen Projekts anhängen. Die `Gmail()`-Tools für Agenten bleiben auf Projektdateien beschränkt.

Dieser Befehl sendet sofort und existiert aus Gründen der Abwärtskompatibilität und für Automatisierung. Nimm `co gmail draft`, wenn ein Mensch vor dem Versand Empfänger, Text und Anhänge ansehen soll.

### `co gmail sent`: zuletzt gesendet

```bash
co gmail sent
co gmail sent -n 25
```

Eine rein lesende Liste mit vollständigen Nachrichten-IDs und eigener Listing-ID. Lies eine gesendete Nachricht direkt über ihre ID oder über ihre Zeile mit dieser Listing-ID. Ältere Listen aus Posteingang und Suche behalten ihre Zeilen.

### `co gmail search <query>`: suchen

Versteht die vollständige Suchsyntax von Gmail, nicht nur einfache Wörter:

```bash
co gmail search "invoice"
co gmail search "from:alice@example.com is:unread"
co gmail search "subject:meeting after:2026/07/01" -n 25
```

Für Suchergebnisse gelten dieselben Regeln zu vollständigen IDs und `--listing` wie für den Posteingang.

## Weiterverarbeiten per Pipe

### Strukturierte Seiten und Postfachaktionen

```bash
co gmail inbox --json
co gmail search "in:sent" -n 25 --json
co gmail search "in:sent" -n 25 --cursor <next-cursor> --json
co gmail read <message-id> --json
co gmail draft list --json
co gmail draft preview <draft-id> --json
co gmail mark <message-id> --read
co gmail mark <message-id> --unread
co gmail archive <message-id>
co gmail star <message-id> --remove
co gmail label list --json
co gmail label add <message-id> <label-name-or-id>
co gmail label remove <message-id> <label-name-or-id>
co gmail attachments <message-id> --json
co gmail download <message-id> --all --to ~/Downloads --json
co gmail download <message-id> --attachment <attachment-id> --to ~/Downloads --json
co gmail unanswered --within-days 30 --last 20 --json
```

Jeder neue Postfachbefehl versteht `--json`, ebenso inbox, sent, search, read, draft list, preview, review und send. `co gmail --json` ist der normale Posteingang. JSON nutzt ein einziges Envelope mit Schema 1: `provider`, `account`, `operation`, `status`, `complete`, `data`, `error`, `next_command`. Es gibt keine Rückfragen und keinen zusätzlichen Text auf stdout aus. Neue Befehle schreiben Hinweise für Menschen nach stderr. Fehler im Betrieb und Teilfehler enden mit Exit-Code 1, ungültige Optionen und fehlende Argumente mit 2. Ein Lesebefehl mit `--mark-read` schlägt fehl, wenn diese Änderung fehlschlägt. Bei unbekannten Scopes entscheidet der Provider.

`data.next_cursor` führt Konto, Suche, Filter und Limit 15 Minuten lang fort. `data.truncated` meldet weitere mögliche Seiten. `complete` heißt, dass diese angefragte Seite oder Aktion fertig ist, nicht, dass das ganze Postfach geholt wurde. Nachrichten und Entwürfe erlauben 1–500 Einträge. unanswered durchsucht 1–100 Threads pro Seite und kann weniger Treffer liefern. Zahlen des Providers sind Schätzungen. Bei unanswered bezieht sich die Schätzung ausdrücklich auf die durchsuchten Threads. Live-Seiten können Zeilen wiederholen oder auslassen, wenn sich die Mails ändern. Auch Listen für Menschen melden, ob es beim Provider weitere Ergebnisse gibt.

unanswered nimmt die nach dem Zeitstempel des Providers neueste Nachricht, die kein Entwurf ist, prüft, ob sie eingegangen ist und im gewählten Zeitraum liegt, und schließt Unterhaltungen ein, die du begonnen hast. Die genaue normalisierte Postfachidentität und der SENT-Nachweis des Providers verhindern Teiltreffer und geratene Aliasse. `--exclude-automated` ist optional und filtert nach Auto-Submitted sowie den Headern für Massenmails, Listen und Junk. Absendernamen wie support, billing und invoice werden nicht automatisch gefiltert.

Eingehende Anhänge umfassen verschachtelte benannte Dateien und ausdrücklich eingebettete Teile. Die Anhang-IDs des Providers und die Kennungen `part:<partId>` für eingebettete Teile bleiben innerhalb der Nachricht gleich. Eine angehängte Nachricht wird als eine Datei heruntergeladen. Ihre verschachtelten Teile werden auch aufgelistet, wenn der Provider sie als MIME-Teile liefert. Downloads brauchen ein vorhandenes Zielverzeichnis und genau eine Auswahl: `--all` oder `--attachment ID`. Namen werden bereinigt, bei Überschneidungen kommt ein Zusatz dazu. Vorhandene Dateien und Symlinks werden nie überschrieben. Private temporäre Dateien werden erst sichtbar, wenn die Prüfungen von Base64 und Größe bestanden sind. Grenzen: 25 MB pro Datei, 100 MB pro Aufruf, 100 Anhänge, MIME-Tiefe 30 und 1.000 Knoten sowie 40 MB pro gestreamter API-Antwort. Dateisysteme, die Hardlinks nicht atomar anlegen können, melden einen Fehler. Bei einem Teilergebnis bleiben fertige Dateien erhalten, und jeder Pfad, Hash oder Fehler wird genannt. Sieh sie dir an, bevor du es wiederholst.

Aktionen brauchen `gmail.modify` oder die Berechtigung für das ganze Postfach. Lesen, Auflisten und Herunterladen brauchen Lesezugriff auf Gmail. Labels anlegen, automatisch antworten, Drive-Dateien freigeben oder zeitversetzt senden kommt hier nicht dazu. [DD-068](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/068-gmail-mailbox-pages-and-downloads.md) hält die Entscheidungen zu Übertragung und Blättern fest.

### Ausgabe für Menschen

Im Terminal siehst du eine Rich-Tabelle mit gekürzten Spalten. In einer Pipe bekommst du stattdessen die einfache Liste mit **vollständigen Nachrichten-IDs**, damit Skripte und Agenten nie einen gekürzten Wert erhalten:

```bash
co gmail inbox -n 50 | grep "ID:"
co gmail draft list | cat
co gmail draft preview <draft-id> | cat
```

Die einfache Form in der Pipe behält den wörtlichen Hinweis auf den nächsten Befehl, auch nach Fehlern. So sehen Skripte und Agenten immer, wie es weitergeht.

## Aus einem Agenten nutzen

Die CLI nutzt dasselbe `Gmail`-Tool wie deine Agenten:

```python
from connectonion import Agent, Gmail

agent = Agent("assistant", tools=[Gmail()])
agent.input("Any unread mail from Alice?")
```

Oder ruf es direkt auf:

```python
gmail = Gmail()
gmail.list_inbox(last=10, unread=True)
gmail.list_search("from:alice@example.com")
gmail.send("alice@example.com", "Report", "See attached.")

draft = gmail.create_draft("alice@example.com", "Report", "Please review.")
gmail.add_draft_attachment(draft["id"], "report.pdf")
gmail.get_draft(draft["id"])
```

## Fehlerbehebung

| Exit-Code / Ergebnis | Befehl zur Lösung |
| --- | --- |
| 0, Ergebnis aus Posteingang oder Suche | `co gmail read <full-message-id>` |
| 1, fehlende Berechtigung | `co auth google` |
| 1, unbekannte Nachrichtennummer oder unlesbarer Zwischenspeicher der Nummern | `co gmail inbox` |
| 1, Verbindungsfehler beim Senden oder Antworten | `co gmail sent` |
| 1, Bestätigung des Entwurfs abgelehnt oder veraltet | `co gmail draft review <draft-id> --json` |
| 1, unklar, ob der Entwurf gesendet wurde | `co gmail sent --json` |
| 2, Argument zum Lesen fehlt | `co gmail read --help` |

Lies die ausgegebene Ursache und den nächsten Befehl auch dann, wenn du die Ausgabe weiterleitest. Fehlertexte des Providers werden weggelassen. Ein Verbindungsfehler nach dem Senden kann heißen, dass nur die Antwort verloren ging und die Mail zugestellt ist. Sieh in den gesendeten Mails nach, bevor du das Senden oder Antworten wiederholst.

- **"Google account not connected"** → führ `co auth google` aus.
- **Fehlende Gmail-Scopes** → führ `co auth google` noch einmal aus, um erneut zuzustimmen.
- **Entwurfsliste nicht verfügbar** → führ `co gmail draft list` aus und nimm die vollständige ID oder die Nummer mit `--listing`.
- **`Draft has no attachment #N`** → führ `co gmail draft preview <draft>` aus und nimm die aktuelle Nummer aus dem Verzeichnis.
- **Ein Drive-Link zeigt beim Empfänger „Zugriff verweigert“** → ändere die Freigabe selbst in Drive oder häng die Datei mit `--drive` statt mit `--link` an.
- **Nachrichtenliste nicht verfügbar** → liste mit `co gmail inbox` neu auf und nimm dann eine vollständige ID oder die neue Listing-ID. Passt das Konto nicht, wird nie auf eine andere Liste ausgewichen.
- **Ein gewolltes Projektkonto ist nicht mehr ausgewählt** → nimm `co --env-file /absolute/project/.env gmail inbox`. Standardmäßig gelten die globalen Einstellungen, siehe [Umstieg bei der Umgebung](environment.md).

## Siehe auch

- [`co outlook`](outlook.md): dieselben Befehle für ein Outlook-Postfach
- [`co email`](email.md): die eigene Adresse deines Agenten, ohne OAuth
- [Gmail-Tool](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md): die vollständige Methodenliste für Agenten
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
