---
title: "Sistema de plugins para agentes de IA — ConnectOnion"
description: "Los plugins de ConnectOnion son listas de manejadores de eventos que amplían el comportamiento del agente. Usa los integrados o escribe los tuyos. Añádelos con plugins=[skills, tool_approval]. Actúan en 12 hooks del ciclo de vida."
heading: "Plugins"
lead: "Los plugins son manejadores de eventos reutilizables. Empaqueta capacidades y reutilízalas en distintos agentes."
source: "6b5191092080"
anchors: ["quick-start","what-is-a-plugin","plugin-vs-onevents","built-in-plugins","writing-custom-plugins","reusing-plugins","next-steps","events","llmdo","examples"]
---

## Inicio rápido

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act

agent = Agent("assistant", tools=[search], plugins=[re_act])
agent.input("Search for Python")
# 💭 Planning: Will search for Python info first.
# ... tool executes ...
# 🤔 Reflecting: Found Python basics, task complete.
```

## ¿Qué es un plugin?

Un plugin es una lista de manejadores de eventos:

```python
from connectonion import after_user_input, after_tools

# Define handlers
def plan(agent):
    print("Planning...")

def reflect(agent):
    print("Reflecting...")

# Plugin = list of event handlers
re_act = [after_user_input(plan), after_tools(reflect)]

# Use it
agent = Agent("assistant", tools=[search], plugins=[re_act])
```

## Plugin u on_events

```python
# on_events: one list (custom for this agent)
agent = Agent("a", on_events=[after_llm(handler)])

# plugins: list of lists (reusable across agents)
agent = Agent("a", plugins=[re_act, logger])
```

## Plugins integrados

| Plugin | Propósito | Docs |
| --- | --- | --- |
| re_act | Planificación + reflexión (patrón ReAct) | [docs](/useful-plugins/re-act) |
| auto_compact | Comprime el contexto automáticamente al llegar al 90 %: evita alcanzar los límites de tokens | [docs](/useful-plugins/auto-compact) |
| subagents | Carga subagentes desde archivos AGENT.md mediante la herramienta task() | [docs](/useful-plugins/subagents) |
| ulw | Ultra Light Work: modo autónomo desde la interfaz web | [docs](/useful-plugins/ulw) |
| ui_stream | Envía a la interfaz los eventos de finalización por WebSocket | [docs](/useful-plugins/ui-stream) |
| tool_approval | Exige la aprobación del usuario antes de cada llamada a una herramienta | [docs](/useful-plugins/tool-approval) |
| shell_approval | Aprueba los comandos de shell antes de ejecutarlos | [docs](/useful-plugins/shell-approval) |
| prefer_write_tool | Anima al agente a usar FileTools.write() en lugar de bash | [docs](/useful-plugins/prefer-write-tool) |
| system_reminder | Inserta recordatorios del sistema en el contexto del LLM | [docs](/useful-plugins/system-reminder) |
| image_result_formatter | Da formato a las imágenes para los modelos con visión | [docs](/useful-plugins/image-result-formatter) |
| eval | Evaluación de tareas para depurar | [docs](/useful-plugins/eval) |

```python
from connectonion.useful_plugins import re_act, eval, image_result_formatter, shell_approval

# Combine plugins
agent = Agent("assistant", plugins=[re_act, image_result_formatter])
```

## Escribir plugins propios

Un ejemplo sencillo: registrar cada ejecución de una herramienta:

```python
from connectonion import Agent, after_each_tool

def log_tool(agent):
    trace = agent.current_session['trace'][-1]
    print(f"✓ {trace['tool_name']} completed")

# Plugin = list of handlers
logger = [after_each_tool(log_tool)]

# Use it
agent = Agent("assistant", tools=[search], plugins=[logger])
```

Para plugins más complejos, consulta en [Eventos](/on_events) los hooks disponibles.

## Reutilizar plugins

```python
# Define once
logger = [after_each_tool(log_tool)]

# Use across agents
researcher = Agent("researcher", tools=[search], plugins=[logger])
writer = Agent("writer", tools=[generate], plugins=[logger])
```

## Siguientes pasos

### Eventos

Hooks de eventos disponibles

### llm_do

Usa un LLM en los manejadores

### Ejemplos

Más ejemplos
