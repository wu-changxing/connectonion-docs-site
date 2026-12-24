---
title: "Grok Bot mit Google Drive verbinden: CLI | ConnectOnion"
description: "Die Doku von Grok Bot nennt Google Drive als verbundene App. co gdrive lädt Dateien auf die Festplatte herunter und von dort hoch. Eine große Datei muss also nicht durch den Kontext des Modells."
heading: "Wie Grok Bot mit co gdrive Google Drive nutzen kann"
lead: "Die Doku von Grok Bot nennt Google Drive als verbundene App. co gdrive lädt Dateien auf die Festplatte herunter und von dort hoch. Eine große Datei muss also nicht durch den Kontext des Modells."
source: "97fc21ca4fcd"
anchors: ["know-which-drive-path-you-are-using","install-co-and-connect-google","find-a-file","download-to-disk-then-read-locally","upload-a-local-file","faq","does-grok-bot-already-connect-to-google-drive","why-download-instead-of-pasting-the-file-into-the-chat","does-upload-retry-in-chunks","what-do-google-docs-download-as","related"]
---

Die Übersicht von Grok Bot führt Google Drive unter den Tools auf, die ein Bot verbinden kann. Unabhängig davon kann `co gdrive` nach `co auth google` im Terminal Drive-Dateien auflisten, suchen, herunterladen und hochladen. Der Download landet auf der Festplatte. Aus einem Google Doc wird Markdown, aus einem Sheet CSV, andere Dateien bleiben Byte für Byte gleich. Die Datei muss nicht in den Kontext des Modells eingefügt werden. Die Kontextgröße begrenzt die Übertragung also nicht. Der Agent liest weiterhin nur, was er öffnet. Diese Seite behauptet nicht, dass abgebrochene Uploads in Teilen wiederholt werden: `co gdrive put` lädt eine lokale Datei hoch, und in der Doku der Drive-CLI steht nichts von einem fortsetzbaren Upload.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Wissen, welchen Weg zu Drive du nutzt

In der [Übersicht](https://docs.grok.com/grok-bot/overview) von Grok Bot steht, dass Bots am besten arbeiten, wenn du Slack, Notion, Google Drive, Teams und mehr verbindest. Dieser Konnektor gehört zu Grok Bot. `co gdrive` ist die CLI von ConnectOnion. Nimm die CLI, wenn der Bot einen Befehl auf einem Computer ausführen kann, auf dem `co` installiert und Google angemeldet ist. In den FAQ von Grok Bot steht, dass ein Befehl auf deinem eigenen Computer nur läuft, wenn du es erlaubst. Auch der Cloud-Computer kann einen Befehl ausführen, aber die Google-Anmeldung muss auf dem Computer vorhanden sein, auf dem `co` läuft.

## 2. co installieren und Google verbinden

Wenn du dich angemeldet hast, bevor Drive zu den Scopes hinzukam, führ `co auth google` noch einmal aus. Ein erneuertes Token kann Drive nicht hinzufügen.

```bash
pip install connectonion
co init
co auth google
```

## 3. Eine Datei finden

Die Suche vergleicht mit den Wortanfängen im Dateinamen. Im Inhalt des Dokuments sucht sie nicht.

```bash
co gdrive
co gdrive search "Q3 budget"
```

## 4. Auf die Festplatte herunterladen, dann lokal lesen

Gib die Listing-ID mit, die bei den Zeilen steht, oder eine vollständige Datei-ID. Die Bytes werden in eine Datei geschrieben. Das Modell sieht die Ausgabe des Befehls, nicht die ganze Datei, bis etwas diese Datei liest. Eine vorhandene lokale Datei mit demselben Namen wird nicht überschrieben.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Eine lokale Datei hochladen

`co gdrive put` lädt in den obersten Ordner von Drive hoch und gibt den Link aus. Prüf die Datei vorher. Wenn die Antwort auf einen Upload verloren geht, ruf erst die Liste von Drive ab, bevor du noch einmal hochlädst. Sonst legst du ein Duplikat an. Das ist keine dokumentierte Wiederholung in Teilen.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## Häufige Fragen

### Verbindet sich Grok Bot schon mit Google Drive?

Ja. Die öffentliche Übersicht von Grok Bot nennt Google Drive als Tool, das du verbinden kannst. Auf dieser Seite geht es um den Weg über die CLI, wenn ein Befehl laufen kann und du die Datei auf der Festplatte haben willst.

### Warum herunterladen, statt die Datei in den Chat einzufügen?

Ein Download schreibt die Datei lokal. Für die Übertragung muss der Kontext des Modells nicht die ganze Datei aufnehmen. Wenn die Aufgabe den Inhalt braucht, muss der Agent die lokale Datei trotzdem lesen.

### Wird ein Upload in Teilen wiederholt?

Die Doku der Drive-CLI beschreibt fortsetzbare Downloads für Dateien, die eigene Bytes haben. Eine Wiederholung von Uploads in Teilen dokumentiert sie nicht. Geh nicht davon aus, dass `put` einen unterbrochenen Upload fortsetzt.

### In welchem Format werden Google Docs heruntergeladen?

Als Markdown. Sheets werden zu CSV mit dem ersten Tabellenblatt. Slides und Drawings werden zu PDF.

## Verwandte Seiten

- [Claude Code oder Codex mit Google Drive verbinden](/guides/claude-code-google-drive)
- [Referenz zu co gdrive](/cli/gdrive)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [中文版：Grok Bot 和 Google Drive](/zh/guides/grok-bot-google-drive)

Aktualisiert am 23.12.2026. Die ConnectOnion-Befehle haben wir mit public/cli auf dieser Website (WeChat, Drive, Outlook) und der Hilfe der stabilen Version 1.9.8 abgeglichen. Grok Bot, Muse und Claude Duet beschreiben wir anhand ihrer öffentlichen Seiten, die unten verlinkt sind. Für diese Seite haben wir diese Agenten nicht mit co ausgeführt. Diese Seite vergleicht weder Preis noch Geschwindigkeit noch Antwortqualität.
