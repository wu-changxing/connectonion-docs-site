---
title: "Plugin watch_events: eventos externos en vivo | ConnectOnion"
description: "Usa un plugin de Agent que puedes copiar para insertar los eventos externos reclamados antes de la siguiente decisión del modelo, mientras el agente está en marcha."
heading: "watch_events"
lead: "Dale a un Agent en ejecución datos de eventos recientes en el siguiente límite entre iteraciones."
source: "dade09360b42"
anchors: ["use-it-in-an-agent","lifecycle"]
---

## Úsalo en un Agent

```python
from connectonion import Agent
from connectonion.useful_plugins import watch_events

# claim_events() atomically returns [{"id": "stable-id", "content": "What changed"}]
agent = Agent("worker", plugins=[watch_events(claim_events)])
```

Copia la implementación con `co copy watch_events` para modificar cómo recibe y da formato tu Agent a las observaciones que llegan durante la ejecución.

## Ciclo de vida

El plugin hace la comprobación en `before_iteration`. Si llega un evento durante la última llamada al modelo, `after_iteration` solicita una iteración más. Solo funciona mientras `Agent.input()` está activo.

Hace falta un runner propio de la sesión que observe las fuentes y despierte a un Agent inactivo. El seguimiento de ese entorno de ejecución está en la [issue #1788](https://github.com/openonion/connectonion/issues/1788). Este plugin solo gestiona los eventos durante un turno activo.
