---
title: "Synology NAS: Dateien ohne SSH finden und übertragen | ConnectOnion"
description: "Suche über File Station per HTTPS eine Rechnung, lade das PDF herunter und teste den Upload einer Korrektur im Terminal."
heading: "Synology NAS: Dateien ohne SSH finden und übertragen"
source: "2a5976267e2c"
anchors: ["sign-in-to-file-station","find-the-exact-path","download-and-preview-a-return-upload","faq","can-ssh-stay-off-for-every-command","related"]
---

Nutze lokal Python ab 3.11. Zum Herunterladen reichen Leserechte. Zum Hochladen brauchst du Schreibrechte im Zielordner.

## 1. Bei File Station anmelden

Ersetze URL und Benutzernamen. Gib das Passwort auf Nachfrage ein. Verwende statt `/home/docs` einen Ordner aus der Liste.

```bash
pip install 'connectonion[synology]'
co syno login --url https://nas.example:5001 --username alice
co syno ls --json
```

## 2. Pfad ermitteln

Die Namenssuche erfasst Unterordner. Gibt es jedes Jahr eine invoice.pdf, prüfe den vollständigen Pfad.

```bash
co syno search invoice --in /home/docs --type file --json
```

## 3. Herunterladen und Upload testen

Setze den gefundenen Pfad ein. Der Punkt steht für das aktuelle lokale Verzeichnis. Entferne `--dry-run` erst nach Prüfung des Ziels.

```bash
co syno download /home/docs/invoice.pdf --to .
co syno upload ./invoice-v2.pdf /home/docs --dry-run
```

## FAQ

### Kann SSH immer aus bleiben?

Diese Dateioperationen laufen über HTTPS. Die Dienstabfrage mit `co syno service list` erfordert SSH.

## Weitere Anleitungen

- [Synology MCP-Server oder CLI: Was passt besser?](/guides/synology-mcp)
- [Synology QuickConnect per CLI: Anmeldung und Fehler](/guides/synology-quickconnect-cli)
- [Codex und Synology NAS: PDF vor dem Upload prüfen](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code und Synology NAS](/guides/claude-code-synology)
