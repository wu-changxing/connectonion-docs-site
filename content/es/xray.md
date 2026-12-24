---
title: "Depurar agentes de IA con @xray — ConnectOnion"
description: "El decorador @xray de ConnectOnion inserta el contexto de ejecución en las herramientas para depurarlas. Accede a xray.agent, xray.task, xray.messages y xray.iteration desde cualquier herramienta. Usa xray.trace() para visualizar la ejecución del agente."
heading: "Depuración con @xray"
lead: "Mira lo que piensa tu agente de IA. Añade un decorador y consigue superpoderes para depurar."
source: "7a45ede3f327"
anchors: ["how-xray-works","examples","basic-usage","execution-trace","ide-debug","what-you-can-access","xray-context-object","xrayagent","xraytask","xraymessages","xrayiteration","xrayprevioustools","xraytrace","practical-use-cases","understand-context","adaptive-behavior","debug-complex-flows","pro-tips","development-only","combine-with-ide","use-trace","check-context","ready-to-debug-like-a-pro"]
---

### Cómo funciona @xray

- Tu función
- Decorador @xray
- Contexto del agente
- Visibilidad total

## Ejemplos

### Uso básico

Añade el decorador @xray para ver dentro de la mente del agente. Accede al nombre del agente, la tarea y el número de iteración.

```python
from connectonion import xray

@xray
def my_tool(text: str) -> str:
    """Process some text."""

    # Now you can see inside the agent's mind!
    print(xray.agent.name)    # "my_assistant"
    print(xray.task)          # "Process this document"
    print(xray.iteration)     # 1, 2, 3...

    return f"Processed: {text}"
```

```text
my_assistant
Process this document
1

Processed: sample data
```

### Traza de ejecución

Llama a xray.trace() para ver el flujo de ejecución completo de tu agente. Perfecto para entender procesos de varios pasos.

```python
@xray
def analyze_data(text: str) -> str:
    """Analyze data and show execution trace."""

    # Show what happened so far
    xray.trace()

    return "Analysis complete"
```

```text
Task: "Find Python tutorials and summarize them"

[1] • 89ms • search_database(query="Python tutorials")
    IN  → query: "Python tutorials"
    OUT ← "Found 5 results for Python tutorials"

[2] • 234ms • summarize_text(text="Found 5 results...", max_words=50)
    IN  → text: "Found 5 results..."
          max_words: 50
    OUT ← "5 Python tutorials found covering basics to advanced topics"

Total: 323ms • 2 steps • 1 iteration

Analysis complete
```

### Depuración en el IDE

Pon puntos de interrupción en tu IDE e inspecciona el contexto de xray. Accede al estado completo del agente, incluidos los mensajes y las llamadas anteriores a herramientas.

```python
@xray
def analyze_sentiment(text: str) -> str:
    # Set breakpoint on next line
    sentiment = "positive"  # When stopped here in debugger:
                           # >>> xray
                           # <XrayContext active>
                           #   agent: 'my_bot'
                           #   task: 'How do people feel about Python?'

    return sentiment
```

```text
🔴 Breakpoint hit at line 3

>>> xray
<XrayContext active>
  agent: 'my_bot'
  task: 'How do people feel about Python?'

>>> xray.messages
[{'role': 'user', 'content': 'How do people feel about Python?'}, ...]

>>> xray.previous_tools
['search_web', 'analyze_results']

positive
```

## A qué puedes acceder

### Objeto de contexto xray

- **xray.agent**: instancia del agente
- **xray.task**: petición del usuario
- **xray.messages**: historial del chat

### xray.agent

La instancia de Agent que llama a esta herramienta

### xray.task

Petición original del usuario

### xray.messages

Historial completo de la conversación

### xray.iteration

En qué ronda de llamadas a herramientas está (1-10)

### xray.previous_tools

Herramientas llamadas antes de esta

### xray.trace()

Traza visual de la ejecución

## Casos de uso prácticos

### Entender el contexto

Mira por qué se llamó a una herramienta y qué llevó a ello

```python
@xray
def emergency_shutdown():
    print(f"Shutdown: {xray.task}")
    print(f"After: {xray.previous_tools}")

    if xray.iteration == 1:
        return "Try restarting first"

    return "System shutdown complete"
```

```text
Shutdown: Server is not responding, please help
After: ['check_server_status', 'restart_service']

System shutdown complete
```

### Comportamiento adaptativo

Cambia el comportamiento de la herramienta según el contexto de ejecución

```python
@xray
def fetch_data(source: str) -> str:
    # Use cache on repeated calls
    if "fetch_data" in xray.previous_tools:
        return "Using cached data"

    # Fresh fetch on first call
    return f"Fresh data from {source}"
```

```text
# First call:
Fresh data from database

# Second call (same agent session):
Using cached data
```

### Depurar flujos complejos

Obtén visibilidad total de los procesos de varios pasos del agente

```python
@xray
def process_order(order_id: str) -> str:
    if xray.agent:
        print(f"Agent: {xray.agent.name}")
        print(f"Request: {xray.task}")
        print(f"Messages: {len(xray.messages)}")

    return f"Order {order_id} processed"
```

```text
Agent: sales_assistant
Request: Process order ABC123 for customer
Messages: 5

Order ABC123 processed
```

## Consejos

#### Solo en desarrollo

Quita @xray en producción para obtener el mejor rendimiento

#### Combínalo con el IDE

Pon puntos de interrupción para depurar de forma interactiva

#### Usa trace()

Llama a xray.trace() después de cada ejecución para ver el flujo completo

#### Comprueba el contexto

Verifica siempre que xray.agent existe antes de usarlo

## ¿Listo para depurar como un profesional?
