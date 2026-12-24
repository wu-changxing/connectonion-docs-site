---
title: "Sistema de eventos para agentes de IA — ConnectOnion"
description: "ConnectOnion tiene 12 hooks de eventos del ciclo de vida: after_user_input, before_llm, after_llm, before_tools, after_tools, before_each_tool, after_each_tool, on_error, on_complete, on_stop_signal, on_agent_ready. Úsalos para insertar lógica en cualquier punto."
heading: "Eventos (on_events)"
lead: "Reacciona a los eventos del flujo de ejecución de tu agente: logs, monitorización, reflexión y comportamiento a medida en cada paso."
source: "e7ef4d18d435"
anchors: ["quick-start","group-multiple-handlers","all-event-types","afteruserinput","beforeiteration","afterllm","beforeeachtool","beforetools","aftereachtool","aftertools","onerror","afteriteration","onstopsignal","oncomplete","combining-multiple-events","key-concepts","event-handler-signature","message-injection-timing","error-handling","real-world-use-cases","1-performance-monitoring-dashboard","2-automatic-context-injection","3-smart-retry-logic","api-reference","event-wrapper-functions","agent-constructor","best-practices","next-steps","xray-debugging","auto-debug","agent-reference","examples"]
---

12 tipos de eventos

- `after_user_input` Se dispara una vez por turno, después de añadir la entrada del usuario
- `before_iteration` Antes de que empiece cada iteración: consulta la E/S, comprueba cambios de modo
- `before_llm` Antes de cada llamada al LLM: inserta contexto, modifica mensajes
- `after_llm` Después de cada respuesta del LLM: mide la latencia, registra las salidas
- `before_each_tool` Antes de ejecutar cada herramienta
- `before_tools` Una vez, antes de que se lancen todas las herramientas de una tanda
- `after_each_tool` Después de cada herramienta: solo para logs, no añadas mensajes
- `after_tools` Una vez, cuando terminan todas las herramientas: el lugar seguro para añadir mensajes
- `on_error` Cuando falla la ejecución de una herramienta o no se encuentra
- `after_iteration` Después de cada iteración: puntos de control, puede detener el bucle
- `on_stop_signal` Cuando se activa stop_signal: limpia las operaciones interrumpidas
- `on_complete` Se dispara una vez cuando el agente termina la tarea

## Inicio rápido

Añade manejadores de eventos a tu agente en 3 pasos sencillos:

```python
from connectonion import Agent, after_llm

def log_llm_calls(agent):
    """Track LLM performance"""
    trace = agent.current_session['trace'][-1]
    if trace['type'] == 'llm_call':
        duration = trace['duration_ms']
        print(f"⚡ LLM call: {duration:.0f}ms")

agent = Agent(
    "assistant",
    tools=[search],
    on_events=[after_llm(log_llm_calls)]
)

agent.input("Search for Python")
```

```text
⚡ LLM call: 1204ms
⚡ LLM call: 831ms
"I found results for Python..."
```

**Consejo:** los manejadores de eventos reciben la instancia `agent`, así que tienes acceso completo a `current_session`, los mensajes, la traza y más.

### Agrupar varios manejadores

Puedes pasar varios manejadores al mismo tipo de evento:

```python
def check_shell(agent):
    ...

def check_email(agent):
    ...

agent = Agent(
    "assistant",
    on_events=[
        before_each_tool(check_shell, check_email),  # group handlers for same event
    ]
)
```

```text
# Both handlers fire before each tool execution
# Cleaner than listing them separately
```

**Nota: sintaxis de decorador** También puedes usar el decorador `@before_each_tool` en lugar de `before_each_tool(fn)`. Recomendamos el estilo de función envolvente porque a los LLM les resulta más fácil de entender cuando leen tu código. Pero si prefieres los decoradores, también funcionan.

## Todos los tipos de eventos

Cuándo se dispara cada evento y qué puedes hacer con él:

§ I · Entrada del usuario

1 evento

### after_user_input

Se dispara una vez por turno, después de añadir la entrada del usuario

```python
def add_timestamp(agent):
    from datetime import datetime
    timestamp = datetime.now().strftime("%H:%M:%S")
    agent.current_session['messages'].append({
        'role': 'system',
        'content': f'Current time: {timestamp}'
    })

agent = Agent("assistant", on_events=[
    after_user_input(add_timestamp)
])
```

```text
# LLM now sees timestamp in context
# Useful for: time-aware agents, logging, session metadata
```

§ II · Por iteración

4 eventos

### before_iteration

Se dispara antes de que empiece cada iteración (consultar la E/S, comprobar cambios de modo)

```python
def check_mode_change(agent):
    """Poll for mode changes before iteration"""
    # Check if IO has mode change request
    if hasattr(agent.io, 'poll_mode_change'):
        new_mode = agent.io.poll_mode_change()
        if new_mode:
            agent.current_session['mode'] = new_mode
            print(f"🔄 Mode changed to: {new_mode}")

agent = Agent("assistant", on_events=[
    before_iteration(check_mode_change)
])
```

```text
# Fires before each iteration loop starts
# Useful for: polling IO, mode changes, iteration setup
```

### after_llm

Se dispara después de cada respuesta del LLM (varias veces por turno)

```python
from connectonion import llm_do

def add_reflection(agent):
    """Add AI-generated reflection after tools execute"""
    trace = agent.current_session['trace']

    # Find recent tool executions
    recent_tools = []
    llm_count = 0
    for entry in reversed(trace):
        if entry.get('type') == 'llm_call':
            llm_count += 1
            if llm_count >= 2:
                break
        elif entry.get('type') == 'tool_execution':
            recent_tools.append(entry)

    if recent_tools:
        result = recent_tools[0]['result'][:200]
        reflection = llm_do(
            f"Reflect on this result: {result}",
            model="gpt-4o-mini"
        )
        # Inject as assistant message (safe timing after tools)
        agent.current_session['messages'].append({
            'role': 'assistant',
            'content': f"💭 {reflection}"
        })

agent = Agent("assistant", tools=[search], on_events=[
    after_llm(add_reflection)
])
```

```text
💭 The search results provide comprehensive information about AI...
# Useful for: reflection, chain-of-thought, meta-cognition
```

§ III · Ejecución de herramientas

5 eventos

### before_each_tool

Se dispara antes de ejecutar CADA herramienta

```python
def validate_tool(agent):
    """Validate tool before execution"""
    pending = agent.current_session['pending_tool']
    tool_name = pending['name']
    print(f"🔧 About to run: {tool_name}")
    # Raise exception to cancel execution

agent = Agent("assistant", tools=[search], on_events=[
    before_each_tool(validate_tool)
])
```

```text
🔧 About to run: search
# Useful for: validation, approval prompts, logging
```

### before_tools

Se dispara UNA VEZ antes de TODAS las herramientas de una tanda

```python
def log_batch_start(agent):
    """Log start of tool execution batch"""
    print("🔄 Starting tool execution batch...")

agent = Agent("assistant", tools=[search, analyze], on_events=[
    before_tools(log_batch_start)
])
```

```text
🔄 Starting tool execution batch...
# Useful for: batch validation, batch-level logging
```

### after_each_tool

Se dispara después de CADA herramienta (solo para logs, NO para mensajes)

**ADVERTENCIA:** ¡NO añadas mensajes aquí! Rompe el orden de los mensajes de la API de Anthropic Claude.

```python
def log_tool_timing(agent):
    """Log each tool's execution time"""
    trace = agent.current_session['trace'][-1]
    if trace['type'] == 'tool_execution':
        timing = trace['timing']
        print(f"🔧 {trace['tool_name']}: {timing:.0f}ms")

agent = Agent("assistant", tools=[search, analyze], on_events=[
    after_each_tool(log_tool_timing)
])
```

```text
🔧 search: 245ms
🔧 analyze: 1842ms
# Useful for: timing, performance logging
```

### after_tools

Se dispara UNA VEZ cuando terminan TODAS las herramientas (seguro para mensajes)

**SEGURO:** este es el lugar correcto para añadir mensajes de reflexión después de las herramientas.

```python
def add_reflection(agent):
    """Add reflection after all tools complete"""
    trace = agent.current_session['trace']
    recent_tools = [t for t in trace if t['type'] == 'tool_execution'][-3:]
    if recent_tools:
        agent.current_session['messages'].append({
            'role': 'assistant',
            'content': f"Completed {len(recent_tools)} tools"
        })

agent = Agent("assistant", tools=[search, analyze], on_events=[
    after_tools(add_reflection)
])
```

```text
Completed 2 tools
# Useful for: reflection, summarization, message injection
```

### on_error

Se dispara cuando falla la ejecución de una herramienta o no se encuentra

```python
def handle_errors(agent):
    """Custom error handling"""
    trace = agent.current_session['trace'][-1]
    if trace.get('status') in ('error', 'not_found'):
        error = trace.get('error', 'Unknown error')
        print(f"❌ Error: {error}")

        # Log to monitoring service
        # Add recovery instructions to messages
        # Implement retry logic

agent = Agent("assistant", tools=[api_call], on_events=[
    on_error(handle_errors)
])
```

```text
❌ Error: API rate limit exceeded
# Useful for: error logging, retry logic, fallback behavior
```

§ IV · Ciclo de vida

3 eventos

### after_iteration

Se dispara después de cada iteración (puntos de control, puede decidir si el bucle continúa)

```python
def save_checkpoint(agent):
    """Save checkpoint after each iteration"""
    iteration = agent.current_session['iteration']
    trace = agent.current_session['trace']

    # Save state to file
    checkpoint = {
        'iteration': iteration,
        'messages': agent.current_session['messages'],
        'trace': trace
    }
    save_to_file(f'.co/checkpoint_{iteration}.json', checkpoint)
    print(f"💾 Checkpoint saved: iteration {iteration}")

agent = Agent("assistant", tools=[search], on_events=[
    after_iteration(save_checkpoint)
])
```

```text
💾 Checkpoint saved: iteration 1
💾 Checkpoint saved: iteration 2
# Useful for: checkpoints, stopping loop, tracking iterations
```

### on_stop_signal

Se dispara cuando se activa stop_signal (limpia las operaciones interrumpidas)

**Nota:** es excluyente con on_complete: o se dispara este (interrupción) O se dispara on_complete (final normal), nunca los dos.

```python
def cleanup_interrupted_work(agent):
    """Cleanup when user interrupts operation"""
    trace = agent.current_session['trace']

    # Rollback files written this turn
    files_modified = [
        t['args']['file_path']
        for t in trace
        if t.get('name') == 'write' and t.get('status') == 'success'
    ]

    for file_path in files_modified:
        restore_from_backup(file_path)
        print(f"⏪ Rolled back: {file_path}")

    print("✅ Cleanup complete - ready for new input")

agent = Agent("assistant", tools=[write, read], on_events=[
    on_stop_signal(cleanup_interrupted_work)
])
```

```text
⏪ Rolled back: config.json
✅ Cleanup complete - ready for new input
# Useful for: rollback, cleanup, save checkpoints, notify user
```

### on_complete

Se dispara una vez cuando el agente termina la tarea

```python
def log_completion(agent):
    """Log task completion with stats"""
    trace = agent.current_session['trace']

    llm_calls = sum(1 for t in trace if t['type'] == 'llm_call')
    tool_calls = sum(1 for t in trace if t['type'] == 'tool_execution')
    errors = sum(1 for t in trace if t.get('status') == 'error')

    print(f"✅ Task complete: {llm_calls} LLM calls, {tool_calls} tools, {errors} errors")

agent = Agent("assistant", tools=[search], on_events=[
    on_complete(log_completion)
])
```

```text
✅ Task complete: 2 LLM calls, 1 tools, 0 errors
# Useful for: metrics, cleanup, notifications, logging
```

## Combinar varios eventos

Usa varios manejadores de eventos a la vez para supervisar y controlar todo el proceso:

```python
from connectonion import Agent, after_user_input, before_iteration, after_llm, after_each_tool, on_error, after_iteration, on_stop_signal, on_complete
from datetime import datetime

def log_session_start(agent):
    print(f"📝 Session started at {datetime.now()}")

def check_iteration(agent):
    iteration = agent.current_session.get('iteration', 0)
    print(f"🔄 Starting iteration {iteration}")

def track_llm(agent):
    trace = agent.current_session['trace'][-1]
    if trace['type'] == 'llm_call':
        print(f"⚡ LLM: {trace['duration_ms']:.0f}ms")

def track_tools(agent):
    trace = agent.current_session['trace'][-1]
    if trace['type'] == 'tool_execution':
        print(f"🔧 Tool: {trace['tool_name']}")

def handle_errors(agent):
    trace = agent.current_session['trace'][-1]
    print(f"❌ Error: {trace.get('error')}")

def save_checkpoint(agent):
    iteration = agent.current_session.get('iteration', 0)
    print(f"💾 Checkpoint: iteration {iteration}")

def handle_interruption(agent):
    print(f"⚠️  Operation interrupted - cleaning up")

def log_completion(agent):
    print(f"✅ Task complete")

agent = Agent(
    "full_monitoring",
    tools=[search, analyze],
    on_events=[
        after_user_input(log_session_start),
        before_iteration(check_iteration),
        after_llm(track_llm),
        after_each_tool(track_tools),
        on_error(handle_errors),
        after_iteration(save_checkpoint),
        on_stop_signal(handle_interruption),
        on_complete(log_completion)
    ]
)

agent.input("Search and analyze Python")
```

```text
📝 Session started at 2025-01-04 15:30:42
⚡ LLM: 1204ms
🔧 Tool: search
⚡ LLM: 831ms
🔧 Tool: analyze
⚡ LLM: 1142ms
✅ Task complete
"Analysis complete..."
```

## Conceptos clave

### Firma de los manejadores de eventos

Todos los manejadores de eventos reciben la instancia del agente:

```python
def my_event_handler(agent: Agent) -> None:
    # Access agent state
    messages = agent.current_session['messages']
    trace = agent.current_session['trace']
    user_prompt = agent.current_session['user_prompt']
    iteration = agent.current_session['iteration']

    # Modify agent state
    messages.append({'role': 'system', 'content': 'Context'})

    # Access agent attributes
    tool_names = agent.list_tools()
    model = agent.llm.model
```

```text
# Event handlers are regular Python functions
# Full access to agent internals
# Can read AND modify agent state
```

### Cuándo insertar mensajes

**Importante:** usa `after_tools` para insertar mensajes después de ejecutar las herramientas:

**No uses after_each_tool:** insertar mensajes durante la ejecución de herramientas rompe la secuencia de mensajes de Anthropic Claude (todos los tool_results deben ir después de tool_use)

**Usa after_tools:** se dispara una vez, cuando los resultados de TODAS las herramientas ya están en los mensajes, así que es seguro para insertar reflexiones

### Gestión de errores

Los manejadores de eventos siguen el principio de fallar rápido:

```python
def failing_event(agent):
    raise RuntimeError("Event failed")

agent = Agent("test", on_events=[
    after_llm(failing_event)
])

agent.input("test")  # Raises RuntimeError
```

```text
RuntimeError: Event failed
# Exceptions propagate - agents stop on event errors
# Design events to be robust or handle exceptions internally
```

## Casos de uso reales

### 1. Panel de monitorización del rendimiento

```python
class PerformanceMonitor:
    def __init__(self):
        self.metrics = {
            'llm_calls': 0,
            'tool_calls': 0,
            'total_llm_time': 0,
            'total_tool_time': 0,
            'errors': 0
        }

    def track_llm(self, agent):
        trace = agent.current_session['trace'][-1]
        if trace['type'] == 'llm_call':
            self.metrics['llm_calls'] += 1
            self.metrics['total_llm_time'] += trace['duration_ms']

    def track_tool(self, agent):
        trace = agent.current_session['trace'][-1]
        if trace['type'] == 'tool_execution':
            self.metrics['tool_calls'] += 1
            self.metrics['total_tool_time'] += trace['timing']

    def track_error(self, agent):
        self.metrics['errors'] += 1

    def report(self):
        print(f"LLM calls: {self.metrics['llm_calls']}")
        print(f"Avg LLM time: {self.metrics['total_llm_time'] / max(1, self.metrics['llm_calls']):.0f}ms")
        print(f"Tool calls: {self.metrics['tool_calls']}")
        print(f"Errors: {self.metrics['errors']}")

monitor = PerformanceMonitor()
agent = Agent("monitored", tools=[search], on_events=[
    after_llm(monitor.track_llm),
    after_each_tool(monitor.track_tool),
    on_error(monitor.track_error)
])

agent.input("Complex task...")
monitor.report()
```

```text
LLM calls: 3
Avg LLM time: 1245ms
Tool calls: 2
Errors: 0
```

### 2. Inserción automática de contexto

```python
def inject_company_context(agent):
    """Add company-specific context to every query"""
    agent.current_session['messages'].append({
        'role': 'system',
        'content': '''You are a customer support agent for Acme Corp.
        - Be friendly and professional
        - Reference our 30-day return policy
        - Escalate billing issues to finance team'''
    })

agent = Agent(
    "support_agent",
    tools=[search_knowledge_base, create_ticket],
    on_events=[after_user_input(inject_company_context)]
)
```

```text
# Every user query now includes company context
# LLM follows company policies automatically
# No need to repeat instructions in every prompt
```

### 3. Lógica de reintentos inteligente

```python
class RetryHandler:
    def __init__(self, max_retries=3):
        self.max_retries = max_retries
        self.retry_count = {}

    def handle_error(self, agent):
        trace = agent.current_session['trace'][-1]
        tool_name = trace.get('tool_name')

        # Track retries
        if tool_name not in self.retry_count:
            self.retry_count[tool_name] = 0

        self.retry_count[tool_name] += 1

        if self.retry_count[tool_name] < self.max_retries:
            # Add retry instruction to messages
            agent.current_session['messages'].append({
                'role': 'system',
                'content': f'Previous {tool_name} failed. Try with different parameters.'
            })
            print(f"🔄 Retry {self.retry_count[tool_name]}/{self.max_retries}")
        else:
            print(f"❌ Max retries reached for {tool_name}")

retry_handler = RetryHandler()
agent = Agent("resilient", tools=[flaky_api], on_events=[
    on_error(retry_handler.handle_error)
])
```

```text
🔄 Retry 1/3
🔄 Retry 2/3
✓ Success on retry 2
```

## Referencia de la API

### Funciones envolventes de eventos

- **`after_user_input(func: Callable[[Agent], None]) → EventHandler`**: Se dispara una vez por turno, después de añadir la entrada del usuario a la sesión.
- **`before_iteration(func: Callable[[Agent], None]) → EventHandler`**: Se dispara antes de que empiece cada iteración (consultar la E/S, comprobar cambios de modo).
- **`before_llm(func: Callable[[Agent], None]) → EventHandler`**: Se dispara antes de cada llamada al LLM.
- **`after_llm(func: Callable[[Agent], None]) → EventHandler`**: Se dispara después de cada respuesta del LLM.
- **`before_each_tool(func: Callable[[Agent], None]) → EventHandler`**: Se dispara antes de ejecutar CADA herramienta. Accede a la herramienta pendiente con `agent.current_session['pending_tool']`.
- **`before_tools(func: Callable[[Agent], None]) → EventHandler`**: Se dispara UNA VEZ antes de que se ejecuten TODAS las herramientas de una tanda.
- **`after_each_tool(func: Callable[[Agent], None]) → EventHandler`**: Se dispara después de CADA herramienta. **ADVERTENCIA:** ¡NO añadas mensajes aquí!
- **`after_tools(func: Callable[[Agent], None]) → EventHandler`**: Se dispara UNA VEZ cuando terminan TODAS las herramientas. **SEGURO** para añadir mensajes.
- **`on_error(func: Callable[[Agent], None]) → EventHandler`**: Se dispara cuando falla la ejecución de una herramienta o no se encuentra.
- **`after_iteration(func: Callable[[Agent], None]) → EventHandler`**: Se dispara después de cada iteración (puntos de control, puede decidir si el bucle continúa).
- **`on_stop_signal(func: Callable[[Agent], None]) → EventHandler`**: Se dispara cuando se activa stop_signal (limpia las operaciones interrumpidas). **Excluyente con on_complete.**
- **`on_complete(func: Callable[[Agent], None]) → EventHandler`**: Se dispara una vez cuando el agente completa la tarea.

### Constructor de Agent

`Agent(name, tools, on_events: Optional[List[EventHandler]] = None, ...)`

**on_events**: lista de manejadores de eventos envueltos con las funciones de tipo de evento

## Buenas prácticas

- **Manejadores sencillos:** cada manejador de eventos debe hacer una sola cosa y hacerla bien. Combina varios manejadores para lograr comportamientos complejos.
- **Usa after_tools para insertar mensajes:** es el momento seguro para insertar reflexiones o contexto, cuando terminan TODAS las herramientas de una tanda.
- **Gestiona las excepciones dentro del manejador:** si tu manejador puede fallar, captura las excepciones para que el agente no se detenga.
- **No insertes nada durante la ejecución de herramientas:** usar after_each_tool para insertar mensajes rompe el orden de los mensajes tool_result de Anthropic Claude.
- **No hagas cálculos pesados:** los manejadores de eventos se ejecutan de forma síncrona y bloquean la ejecución del agente. Procura que sean rápidos.

## Siguientes pasos

### Depuración con @xray →

Mira lo que piensa tu agente con el decorador @xray

### Depuración interactiva →

Depuración interactiva con puntos de interrupción y ejecución paso a paso

### Referencia de Agent →

Documentación completa de la API de la clase Agent

### Ejemplos →

Más ejemplos reales de agentes
