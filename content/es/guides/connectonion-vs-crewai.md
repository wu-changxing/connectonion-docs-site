---
title: "ConnectOnion vs CrewAI | ConnectOnion"
description: "CrewAI plantea el trabajo como un equipo de agentes con roles y tareas. ConnectOnion es el kit CLI co, más un Agent de Python cuyas herramientas son funciones normales. Cuándo elegir cada uno."
heading: "ConnectOnion vs CrewAI"
lead: "CrewAI plantea el trabajo como un equipo de agentes con roles y tareas. ConnectOnion es el kit CLI co, más un Agent de Python cuyas herramientas son funciones normales. Cuándo elegir cada uno."
source: "ed4b173b6e1f"
anchors: ["what-crewai-asks-you-to-write","what-connectonion-asks-you-to-run","a-connectonion-agent-is-not-a-crew","when-connectonion-does-use-more-than-one-agent","choose-by-the-thing-you-want-to-maintain","faq","is-a-connectonion-sub-agent-the-same-as-a-crewai-agent","does-connectonion-assign-tasks-sequentially-or-hierarchically","which-one-should-a-coding-agent-use-to-reach-gmail","are-there-benchmark-numbers-on-this-page","related"]
---

CrewAI y ConnectOnion parten de planteamientos distintos. La documentación de CrewAI define un agente por su rol, su objetivo y su historia, y luego agrupa agentes en un equipo (crew) con tareas que se ejecutan de forma secuencial o jerárquica. ConnectOnion estable 1.9.8 es la CLI `co`: un comando llega a Gmail, Outlook, un navegador con sesión iniciada, apps de chat o archivos, y puede ejecutarlo cualquier agente con un shell. Su SDK de Python es un único `Agent` con funciones normales como herramientas, no un archivo de equipo con roles. Usa CrewAI cuando el programa que quieres es ese equipo. Usa ConnectOnion cuando un agente que ya ejecutas necesita esos servicios, o cuando quieres un agente pequeño en Python sin el modelo de roles y tareas.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Qué te pide escribir CrewAI

La documentación de CrewAI sobre [agentes](https://docs.crewai.com/en/concepts/agents) describe una unidad autónoma con un rol, un objetivo y una historia. Un [crew](https://docs.crewai.com/en/concepts/crews) reúne los agentes y las tareas, y un proceso es secuencial o jerárquico. Los proyectos nuevos de `crewai create crew` se configuran con archivos de equipo y de agentes. Eso es una estructura de aplicación: el equipo es el programa.

## 2. Qué te pide ejecutar ConnectOnion

Instala el paquete (Python 3.11+), ejecuta `co init` y usa un comando. `co commands` los lista. `co skills link` les enseña a Claude Code y Codex qué comando ejecutar. También puedes prescindir del shell y escribir tú el agente.

```bash
pip install connectonion
co init
co gmail inbox
```

## 3. Un agente de ConnectOnion no es un equipo

El [Agent](/agent) de Python recibe un nombre y una lista de funciones. En ese constructor no hay campos de rol, objetivo ni historia. Un plugin es una lista de manejadores de eventos que pasas como `plugins`. Ese es el punto de extensión documentado en [Plugins](/plugin), no un proceso de equipo.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 4. Cuándo usa ConnectOnion más de un agente

Esta documentación describe cuatro mecanismos, y ninguno es un equipo de CrewAI. El plugin [subagents](/useful-plugins/subagents) permite que un agente padre llame a `task(prompt, agent_type)` y reciba el resultado de un agente con sus propias herramientas, modelo y prompt de sistema. [connect()](/connect) crea un proxy hacia un agente remoto. [host()](/host) con [trust](/features/trust) (`open`, `careful` o `strict`) decide quién puede llamar al agente que publicaste. `co call` ejecuta un comando en un agente remoto.

## 5. Elige según lo que quieras mantener

Elige CrewAI cuando quieras roles, tareas y un proceso, y te parezca bien mantener ese equipo como producto. Elige ConnectOnion cuando lo que quieras mantener sea un conjunto de comandos de shell (y, si quieres, un archivo de Python con funciones) que puedan ejecutar Claude Code, Codex, Cursor o tu propio script. Una herramienta de CrewAI puede llamar a `co` si el equipo necesita Gmail o el navegador.

## Preguntas frecuentes

### ¿Es lo mismo un subagente de ConnectOnion que un agente de CrewAI?

No. Aquí, un subagente es una llamada delegada con sus propias herramientas y su propio prompt, que inicia el agente padre a través del plugin subagents. El agente de CrewAI es un rol dentro de un equipo, con un objetivo y una historia, y las tareas llevan el trabajo de un agente a otro. La documentación de cada uno describe objetos distintos.

### ¿Asigna ConnectOnion las tareas de forma secuencial o jerárquica?

No como un proceso de equipo. Esas palabras son de CrewAI. El bucle del agente de ConnectOnion consiste en que el modelo llama a herramientas hasta que se detiene o alcanza `max_iterations` (la página Agent documenta 100 como valor predeterminado). Ordenar el trabajo entre varios agentes remotos es algo que escribes tú, con `connect()` o `co call`.

### ¿Cuál debería usar un agente de programación para llegar a Gmail?

Los comandos de este sitio: `co auth google` y luego `co gmail`. `co skills link` les da ese conocimiento a Claude Code y Codex. No necesitas un equipo para eso.

### ¿Hay cifras de benchmarks en esta página?

No. Aquí no se publica ninguna comparación de calidad, velocidad o costo con CrewAI.

## Relacionado

- [ConnectOnion vs MCP](/guides/cli-vs-mcp)
- [ConnectOnion vs LangChain](/guides/connectonion-vs-langchain)
- [Plugin subagents](/useful-plugins/subagents)
- [ConnectOnion vs PydanticAI](/guides/connectonion-vs-pydantic-ai)

Actualizado el 2026-12-18. Las afirmaciones sobre ConnectOnion se comprobaron con la documentación de la 1.9.8 en este sitio. El otro framework se describe a partir de su documentación pública, enlazada en esta página. Esta página no compara precisión, latencia ni costo.
