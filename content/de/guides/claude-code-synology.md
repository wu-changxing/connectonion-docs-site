---
title: "Synology-NAS-Dateien mit Claude Code oder Codex suchen und laden | ConnectOnion"
description: "Lass Claude Code oder Codex mit co syno per HTTPS oder QuickConnect Dateien auf deinem Synology NAS suchen, herunterladen und hochladen. Der Zugriff läuft von deinem Computer aus. Claude Code wird nicht auf dem NAS installiert."
heading: "Mit Claude Code oder Codex Dateien auf dem Synology NAS suchen, herunterladen und hochladen"
lead: "Lass Claude Code oder Codex mit co syno per HTTPS oder QuickConnect Dateien auf deinem Synology NAS suchen, herunterladen und hochladen. Der Zugriff läuft von deinem Computer aus. Claude Code wird nicht auf dem NAS installiert."
source: "c7cd32235f6a"
anchors: ["install-connectonion-with-the-synology-extra","make-a-dsm-user-for-the-agent","sign-in","list-and-search","copy-files-in-both-directions","ask-your-agent","create-a-share-link-that-expires","faq","does-it-work-away-from-home","my-nas-uses-its-own-certificate-can-i-skip-the-check","can-the-agent-see-disk-health-and-storage","do-my-files-pass-through-openonion","can-i-run-claude-code-on-a-synology-nas","do-i-need-a-synology-nas-mcp-server","is-there-a-skill-for-synology-nas","related"]
---

Führ `co syno login` mit der Adresse deines NAS oder deiner QuickConnect-ID und einem DSM-Konto aus. Danach können Claude Code oder Codex mit `co syno` Ordner auflisten, nach Dateinamen suchen, herunterladen, hochladen und ablaufende Freigabelinks erstellen. Auf dem NAS wird nichts installiert, und SSH brauchst du nicht. Auf dieser Seite geht es darum, wie Claude Code oder Codex auf deinem Computer an die Dateien auf dem NAS kommen. Claude Code wird dabei nicht auf dem Synology selbst installiert oder ausgeführt. Leg einen eigenen DSM-Benutzer an, der nur die Ordner öffnen kann, die der Agent braucht.

Du brauchst Python 3.11 oder neuer. `python3 --version` zeigt dir deine Version.

## 1. ConnectOnion mit dem Synology-Extra installieren

Die Dateibefehle funktionieren auch ohne das Extra. Es ergänzt den Schlüsselbund des Systems und die optionalen Adapter für das Monitoring.

```bash
pip install 'connectonion[synology]'
```

## 2. Einen DSM-Benutzer für den Agenten anlegen

Öffne in DSM die Systemsteuerung und dann „Benutzer und Gruppe“. Gib dem neuen Benutzer Zugriff auf File Station und nur auf die gemeinsamen Ordner, die du auswählst. Der Agent kommt nie an mehr heran als dieser Benutzer.

## 3. Anmelden

Nimm die HTTPS-Adresse oder eine QuickConnect-ID. Das Passwort wird im Terminal abgefragt. Wenn für den Benutzer die Zwei-Faktor-Anmeldung aktiv ist, wirst du auch nach dem Code gefragt.

```bash
co syno login --name home --url https://nas.example:5001 --username agent
# or
co syno login --name home --quickconnect YOUR_ID --username agent
```

## 4. Auflisten und suchen

Pfade beginnen bei einem gemeinsamen Ordner. Die Suche sieht sich Dateinamen an, nicht die Inhalte, und schließt Unterordner ein.

```bash
co syno ls
co syno search invoice --in /home/docs --type file
```

## 5. Dateien in beide Richtungen kopieren

Der lokale Ordner muss schon existieren. Vorhandene Dateien bleiben erhalten, außer du hängst `--overwrite` an. `--dry-run` zeigt einen Upload, ohne etwas zu kopieren.

```bash
co syno download /home/docs/invoice.pdf --to ./Downloads/
co syno upload ./report.pdf /home/docs/ --dry-run
co syno upload ./report.pdf /home/docs/
```

## 6. Deinen Agenten fragen

Verlinke die Skills und gib Claude Code oder Codex dann eine Aufgabe wie: „Finde die Rechnungen dieses Jahres auf dem NAS und liste die Summen auf.“

```bash
co skills link
```

## 7. Einen Freigabelink mit Ablaufdatum erstellen

Bis zu diesem Datum kann jeder mit dem Link die Datei öffnen, außer du hängst `--password` an.

```bash
co syno share create /home/docs/report.pdf --expires 2027-01-31
```

## Häufige Fragen

### Funktioniert das auch von unterwegs?

Ja, mit QuickConnect oder einer HTTPS-Adresse, die von außen erreichbar ist. Eine Adresse in deinem Heimnetz funktioniert nicht mehr, sobald du es verlässt.

### Mein NAS nutzt ein eigenes Zertifikat. Kann ich die Prüfung überspringen?

Nein. Zertifikate werden immer geprüft. Bei einer privaten Zertifizierungsstelle übergibst du ihre Datei mit `--ca-cert`.

### Kann der Agent Festplattenzustand und Speicher sehen?

Ja, nachdem du das Monitoring eingerichtet hast. `co syno storage` und `co syno network` brauchen SNMP, `co syno service list` braucht SSH. Beides ist optional, und nichts davon wird für dich eingeschaltet.

### Laufen meine Dateien über OpenOnion?

Nein. Dein Computer spricht direkt mit dem NAS oder, bei QuickConnect, über das Relay von Synology. Was der Agent liest, geht an das KI-Modell, das du mit ihm nutzt.

### Kann ich Claude Code auf einem Synology NAS ausführen?

Das behandelt diese Anleitung nicht. Mit `co syno` können Claude Code oder Codex auf deinem Computer Dateien auf dem NAS suchen, herunterladen und hochladen. Auf dem NAS wird nichts installiert.

### Brauche ich einen MCP-Server für Synology NAS?

Nein. `co syno` ist ein gewöhnlicher Befehl. `co syno --help` erklärt ihn, und jeder Agent mit einer Shell kann ihn ausführen. Wenn du schon einen MCP-Server nutzt, kannst du ihn behalten. Siehe [CLI vs MCP](/guides/cli-vs-mcp).

### Gibt es einen Skill für Synology NAS?

Ja, `co-synology`. Führ `co skills link` aus, um ihn zu Claude Code und Codex hinzuzufügen. Dann wissen beide, wann sie `co syno` nutzen sollen. Der Skill ist optional: Ein Agent kann den Befehl auch ausführen, wenn du ihn darum bittest.

## Verwandte Seiten

- [Synology MCP-Server oder CLI: Was passt besser?](/guides/synology-mcp)
- [Synology NAS: Dateien ohne SSH finden und übertragen](/guides/synology-without-ssh)
- [Synology QuickConnect per CLI: Anmeldung und Fehler](/guides/synology-quickconnect-cli)
- [Codex und Synology NAS: PDF vor dem Upload prüfen](/guides/codex-synology)
- [Synology-NAS-CLI](/cli/synology)
- [Claude Code oder Codex mit Google Drive verbinden](/guides/claude-code-google-drive)
- [Einem KI-Agenten einen angemeldeten Browser geben](/guides/ai-agent-browser)

Aktualisiert am 22.12.2026. Befehle mit dem Hilfetext von ConnectOnion 1.9.8 abgeglichen.
