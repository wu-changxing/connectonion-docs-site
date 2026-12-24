---
title: "co auth | ConnectOnion"
description: "Einmal einrichten und verwaltete Modelle nutzen, ohne Schlüssel von Anbietern. Meldet deinen Agenten bei OpenOnion an und schaltet das Modellpräfix co/ für mehrere Anbieter frei."
heading: "co auth"
lead: "Einmal einrichten und verwaltete Modelle nutzen, ohne Schlüssel von Anbietern. Meldet deinen Agenten bei OpenOnion an und schaltet das Modellpräfix co/ für mehrere Anbieter frei."
source: "eff877e8b52b"
anchors: ["quick-start","what-co-auth-does","behind-the-scenes","what-co-auth-google-does","use-managed-models-co-prefix","openai","anthropic","google","troubleshooting","missing-token","network-issue","global-vs-project"]
---

**Schnellstart:** Führ einmal `co auth` aus und nutze dann `co/gpt-5`, `co/claude-sonnet-4-5` oder `co/gemini-3.7-flash`, ohne API-Schlüssel zu verwalten.

## Schnellstart

Zwei Befehle reichen für die ganze Einrichtung:

```bash
# Authenticate with OpenOnion (required first)
co auth

# Optional: Connect your Google account for Gmail & Calendar
co auth google
```

`co auth` brauchst du, bevor du `co/`-Modelle nutzen kannst. `co auth google` ist optional und nur für die Gmail- und Calendar-Tools nötig.

## Was `co auth` macht

```bash
co auth
```

```text
Authenticating with OpenOnion...
✓ Token saved to ~/.co/keys.env
✓ AGENT_EMAIL set
✓ IS_EMAIL_ACTIVE=true

You can now use co/ prefixed models.
```

### Hinter den Kulissen

- 1.Meldet deinen Agenten an und speichert ein sicheres Token
- 2.Das Token landet als `OPENONION_API_KEY` in `~/.co/keys.env`
- 3.Hat dein Projekt eine `.env`, wird sie ebenfalls aktualisiert
- 4.`~/.co/keys.env` bekommt zusätzlich `AGENT_EMAIL` und `IS_EMAIL_ACTIVE=true`

Danach sieht deine `~/.co/keys.env` so aus:

```
OPENONION_API_KEY=oo_live_abcd1234...
AGENT_EMAIL=0x7a9f3b2c@mail.openonion.ai
IS_EMAIL_ACTIVE=true
```

## Was `co auth google` macht

Verbinde ein Google-Konto, damit deine Agenten Gmail-Nachrichten senden und Calendar lesen können:

```bash
co auth google
```

- Der Release-Kandidat 1.8.3 fordert Zugriff auf **Gmail, Drive, Calendar und YouTube** an. Mit --scopes schränkst du die Zustimmung ein
- Öffnet deinen Browser für die OAuth-Autorisierung
- Speichert Zugangsdaten nur lokal in `~/.co/keys.env` und in einer vorhandenen .env des Projekts
- Führst du den Befehl noch einmal aus, wechselst du zu einem anderen Google-Konto
- Mehr dazu unter [Google-Integration](/google-integration)

## Verwaltete Modelle nutzen (Präfix `co/`)

Nach der Anmeldung kannst du jedes `co/`-Modell nutzen, ohne API-Schlüssel der Anbieter:

```python
from connectonion import llm_do

response = llm_do("Hello", model="co/gpt-4o")
```

Das geht mit mehreren Anbietern:

### OpenAI

- co/gpt-5
- co/gpt-5-mini
- co/o4-mini

### Anthropic

- co/claude-opus-4-5
- co/claude-sonnet-4-5
- co/claude-haiku-4-5

### Google

- co/gemini-3.7-flash (Standard)
- co/gemini-3-pro-preview

## Fehlerbehebung

### Token fehlt?

Führ `co auth` noch einmal aus. Der Befehl erneuert deinen `OPENONION_API_KEY` in `~/.co/keys.env`.

### Netzwerkproblem?

Versuch es noch einmal oder prüf deine Verbindung. `co auth` muss `oo.openonion.ai` erreichen.

### Global oder pro Projekt

`co auth` bevorzugt ein lokales Verzeichnis `.co`, wenn dort Schlüssel liegen. Sonst nutzt es `~/.co`.
