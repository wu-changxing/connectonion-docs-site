---
title: "Plugin ReAct para agentes de IA en Python | ConnectOnion"
description: "Añade re_act a los plugins de Agent para organizar el razonamiento del modelo y la ejecución de herramientas en un bucle de razonar y actuar (Reason + Act)."
heading: "re_act"
lead: "El patrón ReAct (Reason + Act) para agentes inteligentes"
source: "7c9da7a7137f"
anchors: ["what-it-does","acknowledge-afteruserinput","reflect-aftertools","quick-start","how-it-works","1-acknowledge-phase","2-reflection-phase","combined-with-eval-plugin","events-used","source"]
---

## Qué hace

El plugin `re_act` implementa el patrón ReAct:

### Confirmar (after_user_input)

Antes de actuar, el agente confirma la petición en 1 o 2 frases para mostrar que la entendió; la planificación en sí queda en manos del agente principal.

### Reflexionar (after_tools)

Después de cada ejecución de herramientas, el agente reflexiona sobre los resultados y decide los siguientes pasos.

## Inicio rápido

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act

def search(query: str) -> str:
    """Search the web for information."""
    return f"Results for '{query}': Python is a programming language..."

agent = Agent("assistant", tools=[search], plugins=[re_act])

agent.input("Search for Python and explain what it is")
```

```text
💭 I'll search for information about Python, then explain what it is based on the results.
[Tool: search("Python")]
💭 The search returned that Python is a programming language. I now have enough context to explain.
Python is a high-level, interpreted programming language known for its simplicity...
```

¿Quieres personalizarlo? Ejecuta [`co copy re_act`](/cli) para obtener una copia editable.

## Cómo funciona

### 1. Fase de confirmación

Después de recibir la entrada del usuario, el plugin confirma la petición (no es un plan, solo confirma que se entendió):

```python
# Internal: acknowledge_request handler
@after_user_input
def acknowledge_request(agent):
    user_prompt = agent.current_session.get('user_prompt', '')
    conversation = _format_conversation(agent.current_session.get('messages', []))

    ack = llm_do(
        f"Conversation so far:\n{conversation}\n\nCurrent user input: {user_prompt}\n\nAcknowledge this request (1-2 sentences):",
        model="co/gemini-3.7-flash",
        system_prompt=ACKNOWLEDGE_PROMPT
    )

    agent.current_session['intent'] = ack
    agent.current_session['messages'].append({
        'role': 'assistant',
        'content': ack
    })
```

### 2. Fase de reflexión

Después de ejecutar cada tanda de herramientas, el plugin reflexiona sobre el resultado más reciente:

```python
# Uses the built-in reflect handler from useful_events_handlers
@after_tools
def reflect(agent):
    trace = agent.current_session['trace'][-1]

    if trace['type'] != 'tool_result':
        return

    tool_name = trace['name']
    tool_args = trace['args']

    if trace['status'] == 'success':
        reflection = llm_do(
            f"Action: {tool_name}({tool_args})\nResult: {str(trace['result'])[:300]}\nWhat did we learn? What's next?",
            model="co/gemini-3.7-flash"
        )
        agent.current_session['messages'].append({
            'role': 'assistant',
            'content': reflection
        })
```

## Combinado con el plugin eval

Para depurar y hacer pruebas, combínalo con el plugin `eval`:

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, eval

# ReAct provides planning, eval provides evaluation at completion
agent = Agent("assistant", tools=[search], plugins=[re_act, eval])

agent.input("Search for Python")
# Output includes:
# Acknowledge: "I'll search for Python information and explain it to you."
# [Tool execution]
# Reflection: We learned Python is a programming language
# ✓ Evaluation: Task complete - found and understood Python info
```

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `after_user_input` | acknowledge_request | Confirma lo que pide el usuario |
| `after_tools` | reflect | Reflexiona sobre los resultados de las herramientas |

## Código fuente

`connectonion/useful_plugins/re_act.py`

```python
# The plugin is just a list of event handlers
re_act = [acknowledge_request, reflect]
```
