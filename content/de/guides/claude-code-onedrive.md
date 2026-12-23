---
title: "Claude Code oder Codex mit OneDrive oder SharePoint verbinden | ConnectOnion"
description: "Gib Claude Code oder Codex einen Freigabelink aus OneDrive oder SharePoint. Damit können sie im Terminal den Ordner auflisten, eine Datei herunterladen und das Ergebnis hochladen."
heading: "So verbindest du Claude Code oder Codex mit OneDrive und SharePoint"
lead: "Gib Claude Code oder Codex einen Freigabelink aus OneDrive oder SharePoint. Damit können sie im Terminal den Ordner auflisten, eine Datei herunterladen und das Ergebnis hochladen."
source: "5acaa7428b84"
anchors: ["install-the-preview-and-sign-in","copy-a-sharing-link","list-and-download","upload-a-file","ask-your-agent","faq","does-a-personal-microsoft-account-work","why-do-i-get-a-404-or-403-error","can-it-delete-files","can-it-search-my-whole-onedrive","do-i-need-a-onedrive-mcp-server","is-there-a-skill-for-onedrive","related"]
---

Führ `co auth microsoft` aus und übergib dann einen Freigabelink an `co onedrive`. Claude Code oder Codex können auflisten, was im Ordner liegt, eine Datei herunterladen und eine neue hochladen. Der Befehl arbeitet mit einem Link. Er erreicht deshalb nur den freigegebenen Ordner und durchstöbert kein ganzes Laufwerk. `co onedrive` gibt es in der Vorabversion 1.9.9, noch nicht in der stabilen Version.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. Die Vorabversion installieren und anmelden

Nimm die vollständige Anmeldung. Bei `--core` fehlt OneDrive.

```bash
pip install --pre connectonion
co init
co skills link
co auth microsoft
```

## 2. Einen Freigabelink kopieren

Gib den Ordner in OneDrive oder SharePoint frei und kopiere seinen Link. Zum Auflisten und Herunterladen reicht ein Link, der nur das Ansehen erlaubt.

## 3. Auflisten und herunterladen

Lass die Anführungszeichen stehen, denn diese Links können Zeichen enthalten, die deine Shell besonders behandelt. Eine vorhandene lokale Datei wird nie ersetzt.

```bash
co onedrive ls "<share-link>"
co onedrive get "<share-link>" report.pdf --to ~/Downloads
```

![co onedrive --help führt ls und get als rein lesend auf, put schreibt in den freigegebenen Ordner](/guides-img/onedrive.png)

## 4. Eine Datei hochladen

Der Link muss das Bearbeiten erlauben. Gibt es dort schon eine Datei mit diesem Namen, wird nichts hochgeladen, außer du hängst `--replace` an.

```bash
co onedrive put summary.pdf --to "<share-link>"
```

## 5. Deinen Agenten fragen

Zum Beispiel: „Lade die drei neuesten Berichte über diesen OneDrive-Link herunter, vergleiche die Summen und speichere hier eine Zusammenfassung. Lade nichts hoch.“

## Häufige Fragen

### Funktioniert ein persönliches Microsoft-Konto?

Ja, wenn der Link ihm Zugriff gibt. Das ist anders als bei Teams, wo du ein Geschäfts-, Schul- oder Unikonto brauchst.

### Warum bekomme ich einen Fehler 404 oder 403?

404 heißt meistens, dass der Link für das Konto einer anderen Person freigegeben wurde. 403 beim Hochladen heißt, dass der Link nur das Ansehen erlaubt.

### Kann der Agent Dateien löschen?

Nein. Um einen Upload rückgängig zu machen, löschst du die Datei in OneDrive oder SharePoint.

### Kann er mein ganzes OneDrive durchsuchen?

Nein. Er arbeitet mit dem Ordner oder der Datei hinter einem Link.

### Brauche ich einen MCP-Server für OneDrive?

Nein. `co onedrive` ist ein gewöhnlicher Befehl. `co onedrive --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für OneDrive?

Noch nicht. Bitte deinen Agenten, `co onedrive --help` zu lesen. Dort ist jede Option erklärt.

## Verwandte Seiten

- [Referenz zu co onedrive](/cli/onedrive)
- [Claude Code oder Codex mit Google Drive verbinden](/guides/claude-code-google-drive)
- [Claude Code oder Codex mit Microsoft Teams verbinden](/guides/claude-code-microsoft-teams)

Aktualisiert am 23.12.2026. Wir haben jeden Befehl mit dem Hilfetext von ConnectOnion 1.9.9a5 abgeglichen. Mit einem echten Link haben wir diese Seite noch nicht durchgespielt.
