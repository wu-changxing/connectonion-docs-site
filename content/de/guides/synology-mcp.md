---
title: "Synology MCP-Server oder CLI: Was passt besser? | ConnectOnion"
description: "Vergleiche einen Synology MCP-Server und co syno anhand der Freigaben auf deinem NAS. Prüfe Client, Werkzeuge und DSM-Rechte."
heading: "Synology MCP-Server oder CLI: Was passt besser?"
source: "d32b81281fff"
anchors: ["list-shares-through-mcp","run-the-same-check-in-a-terminal","compare-permissions","faq","is-co-syno-a-synology-mcp-server","related"]
---

Unterstützt dein Client nur MCP-Werkzeuge, brauchst du einen passenden Server. Mit Shell-Zugriff können Claude Code, Codex und Skripte File Station über `co syno` abfragen.

## 1. Freigaben per MCP auflisten

Das Drittprojekt [mcp-synology](https://pypi.org/project/mcp-synology/) übersetzt Werkzeugaufrufe in DSM-API-Anfragen. Richte laut Anleitung HTTPS und ein eigenes Konto ein. Prüfe die Werkzeuge und fordere nur Ordnernamen an. Lehne Schreibzugriffe ab.

## 2. Dieselbe Abfrage im Terminal ausführen

Installiere das Paket lokal. Gib die HTTPS-Adresse oder QuickConnect-ID ein und nutze dasselbe Konto. Ein Skript kann das JSON-Ergebnis lesen.

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 3. Rechte vergleichen

Prüfe bei Unterschieden zuerst NAS, DSM-Benutzer und Filter. Ordnernamen können Kunden verraten und gehören dann nicht in öffentliche Protokolle.

## FAQ

### Ist co syno ein MCP-Server?

Es ist eine CLI. Prüfe bei einem reinen MCP-Client, wie der gewählte Server Zugangsdaten speichert und welche Werkzeuge er anbietet.

## Weitere Anleitungen

- [Synology NAS: Dateien ohne SSH finden und übertragen](/guides/synology-without-ssh)
- [Synology QuickConnect per CLI: Anmeldung und Fehler](/guides/synology-quickconnect-cli)
- [Codex und Synology NAS: PDF vor dem Upload prüfen](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code und Synology NAS](/guides/claude-code-synology)
