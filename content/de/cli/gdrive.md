---
title: "Google-Drive-CLI: gdrive-CLI für große Dateien | ConnectOnion"
description: "Eine Google-Drive-CLI (gdrive-CLI) zum Hoch- und Herunterladen großer Dateien. co gdrive get macht nach einer Unterbrechung weiter. Dateien bleiben auf der Festplatte, außerhalb von MCP-Payload und Kontextfenster."
heading: "Google-Drive-CLI (`co gdrive`)"
source: "f96251547b1e"
anchors: ["quick-start","setup","commands","co-gdrive-recent-files","co-gdrive-search-ltquerygt-find-by-name","co-gdrive-info-ltfull-file-idgt-inspect-without-downloading","co-gdrive-get-ltgt-download","co-gdrive-list-all-every-file-with-checksums","co-gdrive-verify-ltfilesgt-is-it-already-on-drive","co-gdrive-share-ltidgt-ltemailgt-and-co-gdrive-access-ltidgt-sharing","co-gdrive-put-ltpathgt-upload","co-gdrive-rm-ltgt-trash","piping","using-it-from-an-agent","troubleshooting","faq","is-co-gdrive-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","see-also"]
---

`co gdrive` ist eine Google-Drive-CLI, auch gdrive-CLI genannt: Damit kannst du Drive-Dateien im Terminal auflisten, durchsuchen, herunter- und hochladen. Es ist derselbe Zugriff auf Drive, den deine Agenten über das [GDrive-Tool](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gdrive.md) bekommen, als Befehl.

Die CLI liest und schreibt die lokale Datei direkt. Große Uploads und Downloads sind deshalb weder durch eine MCP-Payload noch durch das Kontextfenster eines Modells begrenzt. `co gdrive get` schreibt die Datei schon während der Übertragung auf die Festplatte und macht nach einer Unterbrechung weiter. `co gdrive put` lädt die lokale Datei über das Protokoll von Drive für fortsetzbare Uploads hoch.

Seit 1.8.4 gelten standardmäßig die globalen Einstellungen. Ein Projekt wählst du mit `co --env-file /absolute/project/.env gdrive list` aus, siehe [Umgebung auswählen](environment.md).

## Schnellstart

```bash
# Connect your Google account (one-time)
co auth google

# See what changed recently (the zero-arg default)
co gdrive

# Download file #3 from the listing
co gdrive get 3 --listing <listing-id>

# Upload something
co gdrive put report.pdf
```

Jedes Ergebnis nennt einen nächsten Befehl, auch wenn du die Ausgabe weiterleitest.

## Einrichtung

`co gdrive` braucht ein verbundenes Google-Konto mit dem Drive-Scope:

```bash
co auth google
```

Drive kam erst **nach** Gmail und Calendar zu den angefragten Scopes hinzu. Hast du dich davor autorisiert, führ `co auth google` noch einmal aus. Ein erneuertes Token kann keine zusätzlichen Scopes bekommen, ein älteres hat also alles außer Drive. Passiert das, sagt dir der Befehl genau das.

## Befehle

### `co gdrive`: zuletzt geänderte Dateien

```bash
co gdrive                # 20 most recently modified
co gdrive list -n 50
```

Jede Liste und jede Suche gibt eine feste Listing-ID aus. Nummern brauchen bei get, info und rm `--listing <listing-id>`. Vollständige IDs umgehen den Zwischenspeicher. Listing-IDs sind an das von Drive bestätigte Konto und den Bereich Dateien gebunden, laufen nach 15 Minuten ab, und höchstens 128 Listen bleiben gespeichert. Gleichzeitige oder leere Listen können ältere Zeilen nicht verändern. Alte Zwischenspeicher der letzten Liste und bloße Nummern führen jetzt zu einem Fehler, statt womöglich eine andere Datei auszuwählen.

Dateien im Papierkorb sind nicht dabei.

### `co gdrive search <query>`: nach Namen suchen

```bash
co gdrive search report
co gdrive search "Q3 budget" -n 5
```

Eins solltest du wissen: Drive findet **Wortanfänge, nicht beliebige Teilstrings**. Bei einer Datei namens `HelloWorld` trifft die Suche nach `Hello`, die nach `World` nicht. Das ist das Verhalten der API, nicht unseres.

### `co gdrive info <full-file-id>`: ansehen, ohne herunterzuladen

```bash
co gdrive info <full-file-id>
co gdrive info <full-file-id> --json
```

Liefert das vom Anbieter bestätigte Konto, die aufgelöste Datei-ID, Name, MIME-Typ, Änderungszeit, Weblink, `raw_size` (null, wenn unbekannt), Typ und Endung für den Export und die unbekannte Exportgröße. Nimm eine vollständige ID oder eine Zeile mit `--listing <listing-id>` aus list/search. Das JSON nutzt Schema 1 mit status, complete, data, error und next_command. Exit-Code 0 heißt, die Abfrage ist abgeschlossen, 1 ist ein Fehler im Betrieb, 2 eine falsche Syntax. Verknüpfungen werden über höchstens 20 Einträge aufgelöst. Zyklen, fehlende Ziele und der Papierkorb führen zu einem Fehler. Die Abfrage lädt keine Bytes herunter und ändert keine Freigaben. Ob Empfänger den Link öffnen können, bleibt ungeprüft. Die Gmail-Integration prüft, ob Drive und Gmail dasselbe Konto bestätigen, bevor sie eine Datei als Anhang liest.

### `co gdrive get <#>`: herunterladen

```bash
co gdrive get 3 --listing <listing-id>                       # into the current directory
co gdrive get 3 --listing <listing-id> --to ~/Downloads      # into a directory
co gdrive get 3 --listing <listing-id> --to notes.md         # to an exact path
co gdrive get 1A2b3C4d5E6f7G8h        # by full file id
```

Google Docs, Sheets und Slides haben keine eigenen Datei-Bytes. Sie werden beim Herunterladen **exportiert** und bekommen die passende Endung:

| In Drive | Wird heruntergeladen als |
| --- | --- |
| Google-Dokument | Markdown (`.md`) |
| Google-Tabelle | CSV (`.csv`, erstes Tabellenblatt) |
| Google-Präsentation | PDF (`.pdf`) |
| Google-Zeichnung | PDF (`.pdf`) |

Alles andere wird Byte für Byte heruntergeladen. Für Ordner und Formulare gibt es überhaupt kein Exportformat. Der Befehl bricht dann ab, statt eine kaputte Datei zu schreiben. Verknüpfungen führen zu dem, worauf sie zeigen.

Eine Datei mit eigenen Bytes, etwa ein Video, wird schon während der Übertragung auf die Festplatte geschrieben:

- Sie landet in `NAME.part` und wird erst in `NAME` umbenannt, wenn Größe und md5 zu dem passen, was Drive meldet. Eine `.part`, die nicht passt, wird gelöscht, und der Befehl sagt es.
- Alle 5 Sekunden nennt eine Zeile auf stderr die bisherigen Bytes, die Geschwindigkeit und die Restzeit (`1.2 GB of 3.7 GB (32%), 41.0 MB/s, 62 s left`). Auf stdout steht nur das Ergebnis. `--quiet` schaltet die Zeilen ab.
- Unterbrochen oder abgeschossen? Führ denselben Befehl noch einmal aus. Er findet die `.part` und fragt Drive nur nach dem Rest (`Range`).
- Kommen 60 Sekunden lang keine Daten oder bricht die Verbindung ab, verbindet er sich neu und macht bei dem weiter, was auf der Festplatte liegt, bis zu 5-mal hintereinander. Danach endet er mit Exit-Code 1, sagt, wo die `.part` liegt, und gibt den Befehl aus, der den Download fortsetzt.

```bash
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage          # progress on stderr
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage --quiet  # no progress lines
```

Eine vorhandene Datei wird nie ersetzt: Ist der Name vergeben (oder ein Symlink), wird der Download als `name-1.ext`, `name-2.ext`, … gespeichert, und der ausgegebene Pfad sagt, welcher Name es wurde. Vom Namen in Drive zählt nur der letzte Teil. Eine als `../../.zshrc` freigegebene Datei landet also als `.zshrc` in deinem `--to`-Ordner.

Um eine Drive-Datei direkt in einen noch nicht gesendeten Gmail-Entwurf zu legen, behältst du die aktuelle Drive-Liste und nimmst die Zeilennummer:

```bash
co gmail draft list               # select an existing draft independently
co gdrive list -n 20
co gmail draft attach <draft-id> <Drive-file-id> --drive
co gmail draft attach <draft-id> <Drive-file-id> --drive --link
```

Die erste Form liest die Datei in den Gmail-Entwurf, ohne eine lokale Kopie zu schreiben. Die Form mit Link ändert weder den Inhalt noch die Freigaben in Drive.

### `co gdrive list --all`: alle Dateien, mit Prüfsummen

`co gdrive list` zeigt die 20 zuletzt geänderten Dateien. Mit `--all` blättert der Befehl bis zum Ende, und Filter grenzen die Liste ein: `--type video` (oder image, audio, pdf, folder, doc, sheet, slides oder ein MIME-Typ), `--in <folder-id>` für einen Ordner und `--mine` für Dateien, die diesem Konto gehören. `--json` gibt pro Datei ein Objekt aus, mit `md5`, `sha256` und `owned_by_me`, sofern Drive sie kennt. Auch `co gdrive info` zeigt sie.

```bash
co gdrive list --all --type video --mine --json | wc -l
```

### `co gdrive verify <files...>`: liegt die Datei schon in Drive?

Prüf jede lokale Kopie, bevor du sie löschst. Eine Datei ist `on_drive`, wenn diesem Konto eine Drive-Datei mit gleichem Namen, gleicher Größe und gleichem md5 gehört. Sie ist `shared_copy`, wenn dieselben Bytes nur in der Datei einer anderen Person stecken. Löscht diese Person sie, ist sie weg, ein Backup ist das also nicht. Sie ist `differs`, wenn eine Datei dieses Namens andere Bytes hat, und sonst `missing`. Der Befehl liest nur und endet nur dann mit Exit-Code 0, wenn jede Datei `on_drive` ist.

```bash
co gdrive verify ~/video-work/*.mp4 --json
co gdrive verify clip.mp4 --in <folder-id>
```

### `co gdrive share <id> <email>` und `co gdrive access <id>`: Freigaben

`share` gibt einer Person sofort Zugriff auf eine Datei oder einen Ordner, als `reader` (Standard), `commenter` oder `writer`. Drive schickt ihr eine E-Mail, außer du hängst `--no-notify` an. `access` listet auf, wer die Datei öffnen kann, und liest nur.

```bash
co gdrive share <folder-id> intern@example.com --role writer
co gdrive access <folder-id>
```

### `co gdrive put <path>`: hochladen

```bash
co gdrive put report.pdf
co gdrive put ./out/report.pdf --name "Q3 Report.pdf"
```

Lädt in die oberste Ebene deines Drive hoch und gibt den Link aus. Der Befehl liest die lokale Datei und sendet sie über das Protokoll von Drive für fortsetzbare Uploads. Ein großer Upload ist deshalb weder durch eine MCP-Payload noch durch das Kontextfenster eines Modells begrenzt.

### `co gdrive rm <#>`: in den Papierkorb

```bash
co gdrive rm 3 --listing <listing-id>
```

Verschiebt die Datei in den Papierkorb von Drive. Sie wird **nicht** endgültig gelöscht. War es ein Versehen, stell sie auf drive.google.com wieder her.

## In Pipes

Im Terminal siehst du eine Rich-Tabelle mit gekürzten Spalten. Leitest du die Ausgabe weiter, ist jede Datei eine durch Tabs getrennte Zeile mit `name`, `type`, `size`, der **vollständigen Datei-ID** und der **Zeilennummer** für `get`. Die ursprünglichen vier Spalten behalten ihre Position, die Zeilennummer ist Spalte fünf:

```bash
co gdrive list -n 100 | cut -f4      # just the ids
co gdrive search report | cut -f1    # just the names
```

Diese Befehle geben außerdem am Ende eine Tippzeile aus, die keine Dateizeile ist. Wenn du Zeilen parst, filtere zuerst auf fünf durch Tabs getrennte Felder:

```bash
co gdrive list | awk -F '\t' 'NF == 5 { print $4 }'
```

Der Tipp nennt eine vollständige ID. Zeilennummern bleiben in Spalte fünf und brauchen die ausgegebene Listing-ID. Filtere Metadaten- und Tippzeilen heraus, wenn du die durch Tabs getrennten Zeilen parst.

## Aus einem Agenten nutzen

```python
from connectonion import Agent, GDrive

agent = Agent("assistant", tools=[GDrive()])
agent.input("What did I change in Drive this week?")
```

Oder ruf das Tool direkt auf:

```python
drive = GDrive()
drive.list_files(last=20)
drive.search_files("report")
drive.download("1A2b3C4d5E6f7G8h", dest="downloads")   # inside the project
GDrive(allow_external_downloads=True).download("1A2b3C4d5E6f7G8h", dest="~/Downloads")
drive.upload("report.pdf")
```

## Fehlerbehebung

| Exit-Code / Ergebnis | Befehl zur Behebung |
| --- | --- |
| 0, Liste oder Suchergebnisse | `co gdrive get <full-file-id>` |
| 0, Suche ohne Treffer | `co gdrive list` |
| 1, Berechtigung fehlt | `co auth google` |
| 1, unbekannte Zeile oder unlesbarer Zwischenspeicher | `co gdrive list` |
| 1, Datei zum Hochladen fehlt | `co gdrive put <path to an existing file>` |
| 1, Fehler beim Anbieter, bei der Verbindung oder bei lokalen Dateien | `co gdrive list` |
| 2, Argument für den Download fehlt | `co gdrive get --help` |

Fehlertexte des Anbieters werden weggelassen. Geht die Antwort auf einen Upload verloren, heißt das nicht, dass der Upload fehlgeschlagen ist. Sieh in der neuesten Liste nach, bevor du noch einmal hochlädst, sonst hast du die Datei doppelt. Der ausgegebene Befehl zur Behebung bleibt auch in Pipes sichtbar.

- **"Google account not connected"** → führ `co auth google` aus.
- **"Google Drive permission missing"** → dein Token ist älter als die Drive-Unterstützung. Führ `co auth google` noch einmal aus, um neu zuzustimmen.
- **`No file #N in your last listing`** → die Nummer gibt es nicht oder die Liste hat sich geändert. Führ `co gdrive` aus, um neue Nummern zu bekommen.
- **Eine Suche findet nicht, was du in Drive siehst** → Drive findet Wortanfänge, keine Teilstrings. Versuch es mit dem Anfang eines Worts aus dem Namen.

## Häufige Fragen

### Ist `co gdrive` eine Google-Drive-CLI?

Ja. `co gdrive` ist die Google-Drive-CLI (oder gdrive-CLI) in ConnectOnion. Nach `co auth google` kannst du im Terminal suchen, herunterladen und hochladen oder Claude Code oder Codex dieselben Befehle ausführen lassen.

### Kann diese gdrive-CLI große Dateien hoch- und herunterladen?

Ja. `co gdrive get` schreibt eine Datei schon während der Übertragung auf die Festplatte, zuerst als `.part`-Datei, macht nach einer Unterbrechung mit Range weiter, versucht es bei Stillstand erneut und prüft vor dem Umbenennen Größe und md5. `co gdrive put` lädt die lokale Datei über das Protokoll von Drive für fortsetzbare Uploads hoch.

### Warum die CLI nutzen, statt die Datei in den Modellkontext zu legen?

Die CLI liest und schreibt die lokale Datei. Die Bytes der Datei müssen weder durch eine MCP-Payload laufen noch im Kontextfenster eines Modells liegen. Für große Uploads und Downloads gelten diese Grenzen also nicht.

## Siehe auch

- [`co gmail`](/cli/gmail): dasselbe Prinzip für dein Gmail-Postfach
- [Google-Integration](../integrations/google.md): die angefragten OAuth-Scopes
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
