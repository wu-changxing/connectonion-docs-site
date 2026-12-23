---
title: "Plugin de subagentes para agentes de IA | ConnectOnion"
description: "Lanza subagentes especializados para tareas concretas. Delega trabajo en agentes dedicados con sus propias herramientas, modelo y prompt de sistema."
heading: "subagents"
lead: "Lanza subagentes especializados para tareas concretas. Delega trabajo en agentes dedicados con sus propias herramientas, modelo y prompt de sistema."
source: "d692a5758387"
anchors: ["quick-start","agentmd-format","agent-discovery","events-used"]
---

El agente principal llama a `task(prompt, agent_type)` → el subagente se ejecuta y devuelve el resultado. Incluye agentes integrados.

## Inicio rápido

```python
from connectonion import Agent
from connectonion.useful_plugins import subagents

agent = Agent("main", plugins=[subagents], model="co/gemini-3.7-flash")

# The agent can now delegate to sub-agents
agent.input("explore the codebase and explain the architecture")
```

```text
[agent] Delegating to explore sub-agent...
[sub-explore] Reading project structure...
[sub-explore] Found: agent.py, llm.py, tool_executor.py...

Architecture summary:
- agent.py: Main orchestrator with event system
- llm.py: Multi-provider LLM abstraction
- tool_executor.py: Tool execution with xray context
...
```

## Formato de AGENT.md

Crea un archivo en `.co/agents/name/AGENT.md`:

```yaml
---
name: reviewer
description: Code reviewer that checks for bugs and style issues
model: co/claude-opus-4-5
max_iterations: 10
tools:
  - glob
  - grep
  - read_file
---

You are a code reviewer. Find bugs, style issues, and improvements.
Return a structured report with findings and line numbers.
```

| Campo | Obligatorio | Descripción |
| --- | --- | --- |
| name | sí | Identificador del agente (se usa en las llamadas a task()) |
| description | sí | Se muestra al agente principal cuando elige un subagente |
| model | no | Predeterminado: co/gemini-3.7-flash |
| max_iterations | no | Predeterminado: 10 |
| tools | no | Lista de nombres de las herramientas que recibe el subagente |

Nombres de herramientas disponibles:

glob, grep, read_file, edit, multi_edit, write, bash, WebFetch, Memory, Browser

## Descubrimiento de agentes

Los agentes se buscan por orden de prioridad:

```bash
.co/agents/{name}/AGENT.md      # Project-level (highest priority)
~/.co/agents/{name}/AGENT.md    # User-level
builtin/{name}/AGENT.md         # Built-in agents (lowest priority)
```

Los agentes del proyecto tienen prioridad sobre los integrados. Los agentes integrados vienen con `co ai` para tareas habituales, como explorar el código y planificar.

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `on_agent_ready` | initialize_subagents | Busca los agentes y registra la herramienta task() |
