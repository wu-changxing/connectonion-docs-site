---
title: "Enviar resultados del agente por WebSocket | ConnectOnion"
description: "Envía a los clientes de interfaz por WebSocket un resumen de cada turno terminado por el agente. Se usa con host() para actualizar en tiempo real las interfaces de chat web."
heading: "ui_stream"
lead: "Envía a los clientes de interfaz por WebSocket un resumen de cada turno terminado por el agente. Se usa con host() para actualizar en tiempo real las interfaces de chat web."
source: "c76d86fea857"
anchors: ["quick-start","completion-event-payload","other-streaming-events","events-used"]
---

Cuando un agente termina un turno, envía un evento de finalización al cliente WebSocket: herramientas usadas, llamadas hechas al LLM y total de iteraciones.

## Inicio rápido

```python
from connectonion import Agent, host
from connectonion.useful_plugins import ui_stream

agent = Agent("assistant", plugins=[ui_stream])
host(agent, port=8000)  # WebSocket clients receive completion events
```

## Contenido del evento de finalización

Se envía al cliente WebSocket cuando termina cada turno:

```json
{
  "type": "complete",
  "tools_used": ["read_file", "edit", "bash"],
  "llm_calls": 3,
  "iterations": 3
}
```

## Otros eventos en streaming

Cada evento se emite directamente desde su origen; `ui_stream` solo añade el resumen final:

| Tipo de evento | Lo emite | Cuándo |
| --- | --- | --- |
| thinking | agent.py | Antes de cada llamada al LLM |
| tool_result | tool_executor.py | Después de cada llamada a una herramienta |
| assistant | agent.py | Cuando el agente responde |
| complete | Plugin ui_stream | Cuando termina el turno |

No hace nada cuando el agente se ejecuta en local sin una conexión WebSocket (`if not agent.io: return`).

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `on_complete` | stream_complete | Envía el resumen de finalización por WebSocket |
