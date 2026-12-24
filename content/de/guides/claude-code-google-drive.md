---
title: "Google-Drive-CLI für Claude Code oder Codex | ConnectOnion"
description: "Lade mit der Google-Drive-CLI (gdrive-CLI) aus Claude Code oder Codex große Dateien hoch und herunter. Docs kommen als Markdown an. Die Bytes der Dateien landen nicht im Modellkontext."
heading: "So verbindest du Claude Code oder Codex mit Google Drive"
lead: "Lade mit der Google-Drive-CLI (gdrive-CLI) aus Claude Code oder Codex große Dateien hoch und herunter. Docs kommen als Markdown an. Die Bytes der Dateien landen nicht im Modellkontext."
source: "8c871e5960c3"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","find-a-file","download-it","ask-your-agent","upload-the-result","faq","is-there-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","what-format-do-google-files-arrive-in","can-chatgpt-use-this-too","can-the-agent-delete-my-files","can-it-edit-a-cell-in-a-google-sheet","how-is-this-different-from-google-drive39s-mcp-server","is-there-a-skill-for-google-drive","related"]
---

Führ einmal `co auth google` aus. Danach können Claude Code oder Codex diese Google-Drive-CLI nutzen, auch gdrive-CLI genannt: Dateien mit `co gdrive search` finden, mit `co gdrive get` herunterladen und mit `co gdrive put` hochladen. Die CLI liest und schreibt die lokale Datei. Große Uploads und Downloads sind deshalb weder durch eine MCP-Payload noch durch das Kontextfenster eines Modells begrenzt. Downloads gehen nach einer Unterbrechung weiter. Ein Google Doc kommt als Markdown an, ein Google Sheet als CSV. Beides kann ein Coding-Agent direkt lesen. Ein Google-Cloud-Projekt legst du nicht an.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. ConnectOnion installieren und anmelden

Überspring `co init`, wenn du es auf diesem Computer schon einmal ausgeführt hast.

```bash
pip install connectonion
co init
```

## 2. Dein Google-Konto verbinden

Dieselbe Anmeldung gilt für Gmail, Calendar und YouTube. Wenn du Google verbunden hast, bevor Drive dazukam, führ den Befehl noch einmal aus. Eine alte Anmeldung bekommt neue Zugriffe nicht von selbst.

```bash
co auth google
```

## 3. Eine Datei finden

Die Suche vergleicht mit den Wortanfängen im Dateinamen. Eine Datei namens HelloWorld findest du mit „Hello“, mit „World“ nicht. Den Inhalt der Dokumente durchsucht sie nicht.

```bash
co gdrive search "Q3 budget"
```

## 4. Die Datei herunterladen

Nimm eine vollständige Datei-ID oder eine Zeilennummer zusammen mit der Listing-ID, die über den Zeilen steht. Die Datei wird direkt auf die Festplatte geschrieben. Bricht der Download ab, führ denselben Befehl noch einmal aus, um ihn fortzusetzen. Eine vorhandene lokale Datei wird nie ersetzt. Die neue Kopie bekommt eine Nummer im Namen.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Deinen Agenten fragen

Verlinke die Skills und probier dann: „Lade das Projektbriefing aus meinem Drive herunter und mach eine Aufgabenliste daraus.“

```bash
co skills link
```

## 6. Das Ergebnis hochladen

`put` lädt die lokale Datei sofort hoch, über das Protokoll von Drive für fortsetzbare Uploads. Prüf die Datei also vorher.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## Häufige Fragen

### Gibt es eine Google-Drive-CLI?

`co gdrive` ist eine Google-Drive-CLI, auch gdrive-CLI genannt. Nach `co auth google` kannst du im Terminal suchen, herunterladen und hochladen, und Claude Code oder Codex können es auch.

### Kann diese gdrive-CLI große Dateien hoch- und herunterladen?

Ja. `co gdrive get` schreibt einen Download direkt auf die Festplatte und setzt ihn nach einer Unterbrechung fort. `co gdrive put` lädt die lokale Datei über das Protokoll von Drive für fortsetzbare Uploads hoch.

### Warum die CLI nutzen, statt die Datei in den Modellkontext zu legen?

Die CLI liest und schreibt die lokale Datei direkt. Große Uploads und Downloads sind deshalb weder durch eine MCP-Payload noch durch das Kontextfenster eines Modells begrenzt.

### In welchem Format kommen Google-Dateien an?

Docs werden zu Markdown, Sheets zu CSV (nur das erste Tabellenblatt), Slides und Drawings zu PDF. Andere Dateien werden unverändert heruntergeladen. Ordner und Forms lassen sich nicht herunterladen.

### Kann ChatGPT das auch nutzen?

Codex schon, denn es führt Befehle auf deinem Computer aus. ChatGPT im Browser kann `co` nicht ausführen. Nimm dort die eigene Google-Drive-Verbindung von ChatGPT.

### Kann der Agent meine Dateien löschen?

`co gdrive rm` verschiebt eine Datei sofort in den Papierkorb von Drive, und Drive löscht sie nach 30 Tagen. Lass die Freigabe von Befehlen eingeschaltet, wenn das nicht ohne dich passieren soll.

### Kann er eine Zelle in einem Google Sheet ändern?

Nicht mit `co gdrive`, das arbeitet mit ganzen Dateien. [co gsheet](/guides/claude-code-google-sheets) in der Vorabversion 1.9.9 liest und schreibt Zeilen.

### Was ist der Unterschied zum MCP-Server von Google Drive?

Ein MCP-Server wird in jedem Client einzeln eingerichtet. `co gdrive` ist ein Befehl, den jeder Agent mit einer Shell ausführen kann. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Google Drive?

Ja, `co-google`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co gdrive` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Google-Drive-CLI](/cli/gdrive)
- [Claude Code oder Codex mit Gmail verbinden](/guides/claude-code-gmail)
- [Mit Claude Code oder Codex Dateien auf dem Synology NAS suchen, herunterladen und hochladen](/guides/claude-code-synology)

Aktualisiert am 23.12.2026. Befehle mit dem Hilfetext von ConnectOnion 1.9.8 abgeglichen.
