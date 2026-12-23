---
title: "Clase Agent: referencia de la API para agentes en Python | ConnectOnion"
description: "Referencia de la clase Agent de ConnectOnion: pasa funciones normales de Python como herramientas, configura prompts, modelos, plugins y 12 hooks de eventos, y ejecuta tareas con agent.input()."
heading: "Agent"
lead: "El corazón de ConnectOnion. Dale herramientas y él se encarga del resto."
source: "46906f9459cf"
anchors: ["quick-start","api-overview","creating-an-agent","using-your-agent","managing-tools","conversations-state","attributes-you-can-access","max-iterations","what-are-iterations","the-basics-90-of-cases","when-you-need-more-power","quick-override-for-one-task","when-to-adjust-maxiterations","best-practices","complete-docs","agents","system-prompts","tools","models","llm-function","event-system","plugin-system","examples","browser-agent","oo-chat","philosophy","simple-case","complex-case"]
---

## Inicio rápido (60 segundos)

```python
from connectonion import Agent

# Define what your agent can do
def calculate(expression: str) -> str:
    """Do math calculations."""
    return str(eval(expression))

# Create agent
agent = Agent("math_bot", tools=[calculate])

# Use it
result = agent.input("What is 42 * 17?")
```

```text
To calculate 42 * 17, I'll use the calculator tool.
The result is 714.
```

Eso es todo. Tu primer agente de IA en 5 líneas.

## Qué puede hacer Agent: la API completa

Después de ese ejemplo sencillo, esto es todo lo que puede hacer un Agent:

### Crear un agente

```python
Agent(
    name="my_bot",                        # Required: agent identifier
    tools=[func1, func2],                 # Optional: functions agent can call
    system_prompt="You are helpful",      # Optional: personality/behavior
    model="co/gemini-3.7-flash",          # Optional: LLM model (default: co/gemini-3.7-flash)
    max_iterations=100,                   # Optional: max tool calls per turn (default: 100)
    api_key="sk-...",                     # Optional: override env var
    llm=custom_llm,                       # Optional: custom LLM instance
    on_events=[after_llm(handler)],       # Optional: event hooks for this agent
    plugins=[re_act, logger],             # Optional: reusable event handler bundles
    quiet=False,                          # Optional: suppress console output
    log=True                              # Optional: logging config (bool or file path)
)
```

### Usar tu agente

```python
# Give it a task
result = agent.input("Do something")

# Execute a tool directly (for testing)
result = agent.execute_tool("tool_name", {"arg": "value"})
```

### Gestionar herramientas

```python
agent.add_tool(new_function)    # Add tools after creation
agent.remove_tool("name")       # Remove tools
agent.list_tools()              # See available tools
```

### Conversaciones y estado

```python
agent.input("What is 10 + 5?")     # Turn 1: "15"
agent.input("Multiply that by 2")  # Turn 2: "30" (remembers!)

agent.reset_conversation()         # Start fresh
session = agent.current_session    # Access internal state
```

### Atributos disponibles

```python
agent.name                # str: Agent identifier
agent.tools               # ToolRegistry: All tools
agent.tools.names()       # list[str]: Tool names
agent.tools.get("name")   # Tool: Get by name
agent.system_prompt       # str: Personality
agent.current_session     # dict | None: Runtime state

# Token & cost tracking (after agent.input())
agent.context_percent     # float: Context window used (0-100)
agent.total_cost          # float: Total USD cost this session
agent.last_usage          # TokenUsage | None: Last call accounting

# Managed co/ models preserve the exact server-settled breakdown
agent.last_usage.input_tokens_uncached
agent.last_usage.cache_read_input_tokens
agent.last_usage.cache_write_input_tokens
agent.last_usage.cache_metadata_status
agent.last_usage.cost     # Final server cost, not a browser estimate
```

Esa es la API completa.

Ahora veamos cada función con más detalle. ¡Salta a la sección que te interese!

## max_iterations

**En breve:** el valor predeterminado es de 100 iteraciones (¡suficiente para la mayoría de las tareas!). Puedes cambiarlo por agente o por tarea.

### ¿Qué son las iteraciones?

Piensa en las iteraciones como "intentos": cuántas veces puede tu agente usar herramientas para completar una tarea.

```python
# Your agent tries to complete the task
# Iteration 1: "I need to search for info" -> calls search tool
# Iteration 2: "Now I'll calculate something" -> calls calculate tool
# Iteration 3: "Let me save the result" -> calls save tool
# Done! Task completed in 3 iterations
```

### Lo básico (el 90 % de los casos)

```python
from connectonion import Agent

# Default: 100 iterations (works for most tasks!)
agent = Agent("my_bot", tools=[search, calculate])

# That's it! Just use it:
result = agent.input("What's 2+2?")  # Uses 1 iteration
result = agent.input("Search for Python tutorials")  # Uses 1-2 iterations
```

### Cuando necesitas más potencia

```python
# Complex tasks need more iterations
research_agent = Agent(
    "researcher",
    tools=[search, analyze, summarize],
    max_iterations=25  # I need more attempts for complex research
)
```

### Cambio rápido para una sola tarea

```python
# Override max_iterations for a specific task
agent = Agent("assistant", tools=[search])  # Default: 100

# Most tasks use default
result = agent.input("Simple question")

# But this one needs more
result = agent.input(
    "Complex multi-step task",
    max_iterations=30  # Override just for this task
)
```

### Cuándo ajustar max_iterations

**Auméntalo cuando:**

- Tu agente ejecuta flujos complejos de varios pasos
- Las tareas requieren varias llamadas a herramientas (investigación, análisis, etc.)
- Ves "reached max iterations" en los logs

**Redúcelo cuando:**

- El agente entra en bucles innecesarios (llama a la misma herramienta una y otra vez)
- Quieres que falle antes para depurar
- Son tareas sencillas que deberían terminar rápido

### Buenas prácticas

- **Empieza con el valor predeterminado (10)**: sirve para la mayoría de los casos
- **Revisa tus logs**: comprueba cuántas iteraciones usan realmente las tareas
- **Configúralo por agente** en agentes especializados (researcher=25, calculator=5)
- **Cámbialo por tarea** cuando sepas que una tarea concreta necesita más o menos

## Documentación completa

Esta página ofrece un resumen rápido de la clase Agent. Para ver la documentación completa, que incluye:

- Crear agentes
- Gestionar herramientas
- Conversaciones de varios turnos
- Control de iteraciones
- Patrones comunes
- Estrategias de pruebas

Usa el botón "Copiar" de arriba para obtener la documentación completa en Markdown, con todos los detalles, ejemplos y patrones.

## Agentes

Todo lo que puede hacer la clase Agent, en profundidad.

### Prompts de sistema

Dale a tu agente una personalidad y una forma de actuar

### Herramientas

Crea funciones que tu agente pueda llamar

### Modelos

GPT-4o, Gemini, Claude y modelos gestionados co/

### Función LLM

Llama a los LLM directamente, sin el bucle del agente

### Sistema de eventos

Hooks en el ciclo de vida del agente: antes y después del LLM, herramientas, errores

### Sistema de plugins

Conjuntos reutilizables de manejadores de eventos para tus agentes

## Ejemplos reales

Agentes de código abierto creados con ConnectOnion.

### browser-agent

Automatización web con estado: navega, haz capturas y extrae datos con Playwright

github.com/openonion ↗

### oo-chat

Interfaz de chat de código abierto para agentes de IA, basada en React y lista para alojar en tu propio servidor

github.com/openonion ↗

## Filosofía

"Que lo sencillo siga siendo sencillo y lo complicado sea posible"

### Caso sencillo

```
agent = Agent("bot", tools=[search])
agent.input("Find Python docs")
```

### Caso complejo

```
trust_agent = Agent("verifier", ...)

agent = Agent(
    name="production",
    llm=custom_llm,
    tools=[deploy, rollback],
    system_prompt=Path("ops.md"),
    max_iterations=30,
    log="/var/log/production.log"
)

# Trust is configured when hosting, not on the Agent itself
host(lambda: agent, trust=trust_agent)
```

Los dos son válidos. Empieza por lo sencillo y añade complejidad solo cuando haga falta.

ConnectOnion: agente de IA = prompt + función

Eso es todo. Ese es el framework. Ahora ve y crea algo útil.
