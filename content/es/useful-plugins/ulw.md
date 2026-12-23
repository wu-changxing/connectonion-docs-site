---
title: "Plugin ulw: agentes autónomos en bucle | ConnectOnion"
description: "Ejecuta turnos consecutivos del agente hasta un punto de control o un límite de turnos con ulw, con un modo de ejecución autónoma explícito."
heading: "ulw"
lead: "Ultra Light Work: modo autónomo en el que el agente sigue trabajando turno tras turno, sin pedir aprobación, hasta llegar a un punto de control."
source: "505cae23a5a5"
anchors: ["usage","triggering-ulw-mode","from-the-web-ui","programmatically","turn-checkpoints","updating-goal-mid-session","events-used"]
---

Dile al agente "hazlo y ya está": sin peticiones de aprobación ni interrupciones. El agente trabaja hasta terminar o hasta llegar al límite de turnos.

## Uso

```python
from connectonion import Agent
from connectonion.useful_plugins import tool_approval, ulw

# ulw requires tool_approval to work
agent = Agent("worker", plugins=[tool_approval, ulw], model="co/claude-opus-4-5")
```

El modo ULW activa una marca `skip_tool_approval` que indica al plugin `tool_approval` que omita todas las comprobaciones.

## Activar el modo ULW

### Desde la interfaz web

En `co ai`, usa el selector de modo para cambiar al modo ULW. El frontend envía:

```json
{ "type": "mode_change", "mode": "ulw", "turns": 10 }
```

### Desde el código

```python
from connectonion.useful_plugins.ulw import handle_ulw_mode_change

handle_ulw_mode_change(agent, turns=10)
agent.input("Refactor all Python files to use type annotations")
```

## Puntos de control por turnos

Cuando el agente llega a `ulw_turns`, hace una pausa y el frontend recibe:

```json
{ "type": "ulw_turns_reached", "turns_used": 10, "max_turns": 10 }
```

El usuario puede responder con:

`{ "action": "continue", "turns": 10 }`

Amplía N turnos más y continúa

`{ "action": "switch_mode", "mode": "safe" }`

Vuelve al modo seguro (se reactivan las peticiones de aprobación)

## Cambiar el objetivo a mitad de la sesión

Envía un mensaje `prompt_update` para orientar al agente mientras trabaja:

```json
{ "type": "prompt_update", "prompt": "Focus on the authentication module" }
```

Se inserta en el prompt de sistema antes de cada llamada al LLM. El agente recuerda el objetivo actualizado en todos los turnos siguientes.

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `on_complete` | ulw_keep_working | Empieza el siguiente turno si quedan turnos |
| `before_iteration` | poll_prompt_update | Comprueba si el frontend actualizó el objetivo |
| `before_llm` | inject_ulw_prompt | Inserta el objetivo actual en el prompt de sistema |
