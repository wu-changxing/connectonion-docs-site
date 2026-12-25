---
title: "Codex und Synology NAS: PDF vor dem Upload prüfen | ConnectOnion"
description: "Beschränke Codex auf einen Übergabeordner, finde das freigegebene PDF und teste den Upload der Korrektur."
heading: "Codex und Synology NAS: PDF vor dem Upload prüfen"
source: "c1c6e88a2526"
anchors: ["check-the-account-yourself","ask-codex-for-a-shortlist","preview-the-revision","faq","why-does-codex-see-no-files","related"]
---

Bewahre das Rohmaterial separat auf. Lege einen DSM-Benutzer nur für den Übergabeordner an und teste ihn in der Shell von Codex.

## 1. Konto selbst prüfen

Halte das Passwort aus dem Chat heraus. Stoppe bei unerwarteten Freigaben. Passe den Beispielpfad an.

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 2. Treffer anfordern

Gib Codex diesen Auftrag. Dateinamen können ans Modell gelangen. Nutze nur freigegebene Daten.

```text
Suche mit co syno unter /delivery nach PDFs. Zeige nur Pfade und Größen. Übertrage, lösche und teile nichts. Warte auf meine Auswahl.
```

## 3. Upload testen

Lege proof-v2.pdf lokal bereit und prüfe Name und Ziel. Der echte Upload erfordert Schreibrechte und erfolgt separat nach Freigabe.

```bash
co syno upload ./proof-v2.pdf /delivery --dry-run
```

## FAQ

### Warum sieht Codex keine Dateien?

Prüfe den Zugriff auf CLI, Profil und NAS. In einer entfernten Umgebung kann er fehlen. Belasse Zugangsdaten auf einem vertrauenswürdigen Rechner.

## Weitere Anleitungen

- [Synology MCP-Server oder CLI: Was passt besser?](/guides/synology-mcp)
- [Synology NAS: Dateien ohne SSH finden und übertragen](/guides/synology-without-ssh)
- [Synology QuickConnect per CLI: Anmeldung und Fehler](/guides/synology-quickconnect-cli)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code und Synology NAS](/guides/claude-code-synology)
