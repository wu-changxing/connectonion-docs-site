---
title: "ui_stream: Agent-Ergebnisse per WebSocket streamen | ConnectOnion"
description: "Streamt Zusammenfassungen zum Abschluss eines Agenten an WebSocket-Clients. Zusammen mit host() für Aktualisierungen in Echtzeit in Web-Chats."
heading: "ui_stream"
lead: "Streamt Zusammenfassungen zum Abschluss eines Agenten an WebSocket-Clients. Zusammen mit host() für Aktualisierungen in Echtzeit in Web-Chats."
source: "c76d86fea857"
anchors: ["quick-start","completion-event-payload","other-streaming-events","events-used"]
---

Wenn ein Agent eine Runde beendet, geht ein Abschluss-Event an den WebSocket-Client: verwendete Tools, LLM-Aufrufe und Gesamtzahl der Iterationen.

## Schnellstart

```python
from connectonion import Agent, host
from connectonion.useful_plugins import ui_stream

agent = Agent("assistant", plugins=[ui_stream])
host(agent, port=8000)  # WebSocket clients receive completion events
```

## Inhalt des Abschluss-Events

Geht nach jeder abgeschlossenen Runde an den WebSocket-Client:

```json
{
  "type": "complete",
  "tools_used": ["read_file", "edit", "bash"],
  "llm_calls": 3,
  "iterations": 3
}
```

## Weitere Streaming-Events

Einzelne Events kommen direkt aus ihrer Quelle. `ui_stream` ergänzt nur die abschließende Zusammenfassung:

| Event-Typ | Gesendet von | Wann |
| --- | --- | --- |
| thinking | agent.py | Vor jedem LLM-Aufruf |
| tool_result | tool_executor.py | Nach jedem Tool-Aufruf |
| assistant | agent.py | Wenn der Agent antwortet |
| complete | ui_stream plugin | Wenn die Runde endet |

Tut nichts, wenn der Agent lokal ohne WebSocket-Verbindung läuft (`if not agent.io: return`).

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `on_complete` | stream_complete | Zusammenfassung zum Abschluss an den WebSocket senden |
