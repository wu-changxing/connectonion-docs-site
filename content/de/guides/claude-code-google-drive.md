---
title: "Claude Code oder Codex mit Google Drive verbinden | ConnectOnion"
description: "Lass Claude Code oder Codex Dateien in Google Drive finden, herunterladen und hochladen. Google Docs kommen als Markdown an, Sheets als CSV, direkt lesbar für einen Agenten."
heading: "So verbindest du Claude Code oder Codex mit Google Drive"
lead: "Lass Claude Code oder Codex Dateien in Google Drive finden, herunterladen und hochladen. Google Docs kommen als Markdown an, Sheets als CSV, direkt lesbar für einen Agenten."
source: "94827de5c78d"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","find-a-file","download-it","ask-your-agent","upload-the-result","faq","what-format-do-google-files-arrive-in","can-chatgpt-use-this-too","can-the-agent-delete-my-files","can-it-edit-a-cell-in-a-google-sheet","related"]
---

Führ einmal `co auth google` aus. Danach können Claude Code oder Codex Dateien mit `co gdrive search` finden, mit `co gdrive get` herunterladen und mit `co gdrive put` hochladen. Ein Google Doc kommt als Markdown an, ein Google Sheet als CSV. Beides kann ein Coding-Agent direkt lesen. Ein Google-Cloud-Projekt legst du nicht an.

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

Nimm eine vollständige Datei-ID oder eine Zeilennummer zusammen mit der Listing-ID, die über den Zeilen steht. Eine vorhandene lokale Datei wird nie ersetzt. Die neue Kopie bekommt eine Nummer im Namen.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Deinen Agenten fragen

Verlinke die Skills und probier dann: „Lade das Projektbriefing aus meinem Drive herunter und mach eine Aufgabenliste daraus.“

```bash
co skills link
```

## 6. Das Ergebnis hochladen

`put` lädt sofort hoch. Prüf die Datei also vorher.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## Häufige Fragen

### In welchem Format kommen Google-Dateien an?

Docs werden zu Markdown, Sheets zu CSV (nur das erste Tabellenblatt), Slides und Drawings zu PDF. Andere Dateien werden unverändert heruntergeladen. Ordner und Forms lassen sich nicht herunterladen.

### Kann ChatGPT das auch nutzen?

Codex schon, denn es führt Befehle auf deinem Computer aus. ChatGPT im Browser kann `co` nicht ausführen. Nimm dort die eigene Google-Drive-Verbindung von ChatGPT.

### Kann der Agent meine Dateien löschen?

`co gdrive rm` verschiebt eine Datei sofort in den Papierkorb von Drive, und Drive löscht sie nach 30 Tagen. Lass die Freigabe von Befehlen eingeschaltet, wenn das nicht ohne dich passieren soll.

### Kann er eine Zelle in einem Google Sheet ändern?

Nicht mit `co gdrive`, das arbeitet mit ganzen Dateien. [co gsheet](/guides/claude-code-google-sheets) in der Vorabversion 1.9.9 liest und schreibt Zeilen.

## Verwandte Seiten

- [Referenz zu co gdrive](/cli/gdrive)
- [Claude Code oder Codex mit Gmail verbinden](/guides/claude-code-gmail)
- [Claude Code oder Codex mit einem Synology NAS verbinden](/guides/claude-code-synology)

Aktualisiert am 22.12.2026. Befehle mit dem Hilfetext von ConnectOnion 1.9.8 abgeglichen.
