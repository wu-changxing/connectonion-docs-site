---
title: "API-Preise für GPT, Gemini und Claude ohne Aufschlag | ConnectOnion"
description: "Dieselben Preise wie bei den offiziellen APIs. Kein Aufschlag, keine versteckten Gebühren. Du zahlst nur, was du nutzt. So funktionieren verwaltete Schlüssel in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "Preise für verwaltete Schlüssel"
lead: "Dieselben Preise wie bei den offiziellen APIs. Kein Aufschlag, keine versteckten Gebühren. Du zahlst nur, was du nutzt."
source: "48f5c274af8e"
anchors: ["how-managed-keys-work","add-credits-to-your-account","openai-models","google-gemini-models","anthropic-claude-models","faq","is-there-a-markup-over-official-api-pricing","do-credits-expire","how-do-i-check-my-balance","can-i-switch-between-managed-keys-and-my-own-keys","get-started"]
---

## So funktionieren verwaltete Schlüssel

- **1.**: Lade dein Konto mit Guthaben auf: [Guthaben hier kaufen](https://o.openonion.ai/purchase) oder `co purchase` ausführen
- **2.**: Nutze ein beliebiges Modell mit dem Präfix `co/`: `model="co/gpt-5"`
- **3.**: Das Guthaben wird pro Token zu den offiziellen API-Preisen abgerechnet. Es verfällt nicht.

### Dein Konto mit Guthaben aufladen

Es gibt einen kostenlosen Einstieg: Gib unserem GitHub-Repo einen Stern und bekomme $0.90 Gratisguthaben

## OpenAI-Modelle

| Modell | Eingabe / 1M Tokens | Ausgabe / 1M Tokens | Ideal für |
| --- | --- | --- | --- |
| `gpt-5` | $1.25 | $10.00 | Programmieren, Agenten-Aufgaben |
| `gpt-5-mini` | $0.25 | $2.00 | Schnell, günstig |
| `gpt-5-nano` | $0.05 | $0.40 | Günstigstes OpenAI-Modell |
| `gpt-4o` | $2.50 | $10.00 | Flaggschiff der vorigen Generation |
| `gpt-4o-mini` | $0.15 | $0.60 | Bestes Preis-Leistungs-Verhältnis |
| `o4-mini` | $1.10 | $4.40 | Reasoning |

## Google-Gemini-Modelle

| Modell | Eingabe / 1M Tokens | Ausgabe / 1M Tokens | Ideal für |
| --- | --- | --- | --- |
| `gemini-3.7-flash` Standard | $0.75 | $3.75 | Standardmodell, Einführungspreis bis 2026-12-31, danach $1.50 / $7.50 |
| `gemini-3.6-flash` | $1.50 | $7.50 | Früherer Standard, schnelles Gemini ($0.15 aus dem Cache) |
| `gemini-3.5-flash` | $1.50 | $9.00 | Früheres schnelles Gemini |
| `gemini-3-pro-preview` | $2.00 | $12.00 | Reasoning auf dem neuesten Stand |
| `gemini-2.5-pro` | $1.25 | $10.00 | Stark multimodal, 2M Kontext |
| `gemini-2.5-flash` | $0.15 | $0.60 | Beste Leistung für den Preis |
| `gemini-2.0-flash` | $0.10 | $0.40 | Arbeitstier der vorigen Generation |

## Anthropic-Claude-Modelle

| Modell | Eingabe / 1M Tokens | Ausgabe / 1M Tokens | Ideal für |
| --- | --- | --- | --- |
| `claude-opus-4-5` | $5.00 | $25.00 | Am leistungsfähigsten |
| `claude-sonnet-4-5` | $3.00 | $15.00 | Beste Balance |
| `claude-haiku-4-5` | $1.00 | $5.00 | Schnellstes Claude |
| `claude-opus-4-1` | $15.00 | $75.00 | Spezialisiertes Reasoning |
| `claude-sonnet-4` | $3.00 | $15.00 | Vorige Generation |

## Häufige Fragen

### Gibt es einen Aufschlag auf die offiziellen API-Preise?

Kein Aufschlag. Die Preise oben sind die Listenpreise der Anbieter. Bei verwalteten `co/`-Modellen nutzt `agent.total_cost` den normalisierten Verbrauch des Backends und den Preisstand, mit dem die Buchung abgerechnet wurde. Ein unbekanntes verwaltetes Modell wird abgelehnt und nicht zu einem Standardpreis berechnet. Bei direkten Aufrufen eines Anbieters bleibt es bei der lokalen Schätzung aus Kompatibilitätsgründen, wenn das Modell nicht in der Tabelle des Clients steht.

### Verfällt das Guthaben?

Nein. Guthaben verfällt nie. Nutze es, wann du willst.

### Wie sehe ich mein Guthaben?

Führ `co status` im Terminal aus oder öffne das [Dashboard](https://o.openonion.ai/dashboard).

### Kann ich zwischen verwalteten und eigenen Schlüsseln wechseln?

Ja. Nimm das Präfix `co/` für verwaltete Schlüssel oder lass es weg, um deine eigenen API-Schlüssel zu nutzen. Der Code bleibt gleich, du änderst nur den Modellnamen.

### Loslegen

- **Gratisguthaben:** [Gib unserem Repo einen Stern](https://github.com/openonion/connectonion) und bekomme $0.90 Gratisguthaben
- **Guthaben aufladen:** [Guthaben kaufen](https://o.openonion.ai/purchase) ab $0.99
- **Alle Modelle:** Fähigkeiten und Auswahlhilfe findest du im vollständigen [Modellkatalog](/models)
