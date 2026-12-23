---
title: "OneDrive- und SharePoint-CLI für geteilte Ordner (co onedrive) | ConnectOnion"
description: "Dateien in einem OneDrive- oder SharePoint-Ordner auflisten, herunterladen und hochladen, den jemand per Link mit dir geteilt hat. In der Vorabversion 1.9.9."
heading: "OneDrive- und SharePoint-CLI (`co onedrive`)"
source: "51da4a78aba4"
anchors: ["who-can-do-what","what-it-changes","for-agents"]
---

Dateien in einem OneDrive- oder SharePoint-Ordner, den jemand per Link mit dir geteilt hat, also mit dem Link `https://<tenant>-my.sharepoint.com/:f:/g/personal/...` oder `https://1drv.ms/...`, den du bekommen hast.

```bash
co auth microsoft                                             # once
co onedrive ls  <share-link>                                  # what the folder holds
co onedrive get <share-link> report.pdf --to ~/Downloads      # download one file
co onedrive put signed-letter.pdf --to <share-link>           # upload into the folder
co onedrive put v2.pdf --to <share-link> --replace            # replace a file of the same name
```

## Wer was darf

Der Zugriff ergibt sich aus dem Link und deiner Microsoft-Anmeldung zusammen.

- Ein Link, mit dem alle **bearbeiten** dürfen, reicht für `put`, auch mit einem privaten Konto (outlook.com), bei dem `co teams` nicht funktioniert.
- Ein Link, mit dem man nur **ansehen** darf, erlaubt `ls` und `get`. `put` bricht dann mit HTTP 403 ab und sagt, dass dein Konto mit diesem Link keine Dateien hinzufügen darf.
- Ein Link, der mit **bestimmten Personen** geteilt wurde, funktioniert nur, wenn du als eine davon angemeldet bist. Sonst antwortet Microsoft mit 404, und die Fehlermeldung rät dir, den Link zu prüfen oder dich mit dem Konto anzumelden, mit dem er geteilt wurde.

Die vollständige Anmeldung mit `co auth microsoft` fragt nach Zugriff auf OneDrive und SharePoint. `co auth microsoft --core` tut das nicht. `co onedrive` bittet dich dann, dich noch einmal anzumelden.

## Was sich ändert

- `ls` liest nur.
- `get` schreibt eine neue lokale Datei und überschreibt nie eine vorhandene.
- `put` fügt dem geteilten Ordner eine Datei hinzu. Liegt dort schon eine Datei mit diesem Namen, wird nichts hochgeladen, außer du hängst `--replace` an. Dateien über 4 MB gehen in Blöcken von 5 MiB über eine Upload-Sitzung hoch.

Um ein `put` rückgängig zu machen, löschst du die Datei in OneDrive oder SharePoint. `co onedrive` löscht nichts.

## Für Agenten

```python
from connectonion import Agent, OneDrive
agent = Agent("files", tools=[OneDrive()])
```

Das Tool hat `list_shared(link)`, `download_shared(link, name, to)` und `upload_to_shared(path, link, replace=False)`.
