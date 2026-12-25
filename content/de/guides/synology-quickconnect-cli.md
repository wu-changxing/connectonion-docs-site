---
title: "Synology QuickConnect per CLI: Anmeldung und Fehler | ConnectOnion"
description: "Verbinde dein NAS per QuickConnect-ID, prüfe das Profil und finde Ursachen für leere Listen oder Zeitüberschreitungen."
heading: "Synology QuickConnect per CLI: Anmeldung und Fehler"
source: "0a81d1866ed2"
anchors: ["save-a-named-profile","check-the-right-nas","diagnose-a-timeout","faq","does-traffic-always-take-a-direct-route","related"]
---

Kopiere die ID aus DSM. Die CLI ermittelt damit eine HTTPS-Adresse und braucht die Anmeldeseite im Browser nicht.

## 1. Profil speichern

Aktiviere QuickConnect in DSM und prüfe den Zugriff auf File Station. Ersetze YOUR_ID und alice. Gib Passwort und gegebenenfalls Bestätigungscode im Terminal ein.

```bash
pip install 'connectonion[synology]'
co syno login --name studio --quickconnect YOUR_ID --username alice
```

## 2. NAS prüfen

Gib das Profil ausdrücklich an, damit kein früherer Standard greift. Fehlt nur ein Projekt, prüfe die Ordnerrechte in DSM.

```bash
co syno --nas studio ls --json
```

## 3. Zeitüberschreitung untersuchen

Teste die HTTPS-Adresse im LAN. Klappt das, prüfe ID und Relay-Verfügbarkeit. Bei eigener Zertifizierungsstelle hilft die Option für die CA-Datei.

```bash
co syno login --help
```

## FAQ

### Ist die Verbindung immer direkt?

Scheitert die direkte HTTPS-Verbindung, kann QuickConnect ein Synology-Relay nutzen. Das Zertifikat wird weiterhin geprüft.

## Weitere Anleitungen

- [Synology MCP-Server oder CLI: Was passt besser?](/guides/synology-mcp)
- [Synology NAS: Dateien ohne SSH finden und übertragen](/guides/synology-without-ssh)
- [Codex und Synology NAS: PDF vor dem Upload prüfen](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code und Synology NAS](/guides/claude-code-synology)
