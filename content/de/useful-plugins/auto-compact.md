---
title: "auto_compact: Kontext automatisch komprimieren | ConnectOnion"
description: "Komprimiert den Kontext automatisch, wenn die Unterhaltung zu lang wird. So läuft das Token-Limit nicht über, und der Agent arbeitet ohne Unterbrechung weiter."
heading: "auto_compact"
lead: "Komprimiert den Kontext automatisch, wenn die Unterhaltung zu lang wird. So läuft das Token-Limit nicht über, und der Agent arbeitet ohne Unterbrechung weiter."
source: "9ee14e716701"
anchors: ["quick-start","how-it-works","when-to-use","events-used"]
---

Erreicht der Kontext 90%, werden alte Nachrichten zusammengefasst und ersetzt. Der Agent arbeitet weiter, ohne an das Token-Limit zu stoßen.

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_plugins import auto_compact

agent = Agent("researcher", plugins=[auto_compact], model="co/gemini-3.7-flash")

# Works even on sessions that would normally hit token limits
agent.input("Analyze all 50 files in src/ and write a report")
```

## So funktioniert es

- **Nach jedem LLM-Aufruf prüfen**: Prüft nach jeder Antwort `context_percent`. Wird erst ab mindestens 8 Nachrichten aktiv.
- **Alte Nachrichten zusammenfassen**: Ruft `co/gemini-3.7-flash` auf, um eine kompakte Zusammenfassung der früheren Runden zu erzeugen (höchstens 800 Wörter).
- **Durch die Zusammenfassung ersetzen**: Behält System-Prompt + Nachricht mit der Zusammenfassung + letzte 5 Nachrichten. Der Rest wird verworfen. Die Sitzung läuft normal weiter.

| Schwelle | Mindestzahl an Nachrichten | Behaltene Nachrichten | Modell für die Zusammenfassung |
| --- | --- | --- | --- |
| 90% | 8 | System + Zusammenfassung + letzte 5 | co/gemini-3.7-flash |

## Wann du es einsetzt

- **Lange Dateianalysen**: Agenten, die viele große Dateien lesen, füllen den Kontext schnell
- **Stapelverarbeitung**: Dutzende Einträge in einer Schleife verarbeiten
- **Sitzungen mit co ai**: In `co ai` bereits standardmäßig enthalten
- **Recherche-Agenten**: Lange Sitzungen, in denen Inhalte gelesen und zusammengefasst werden

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `after_llm` | check_and_compact | Auslastung prüfen, ab >= 90% komprimieren |
