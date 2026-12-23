---
title: "Event-System: 12 Hooks für KI-Agenten | ConnectOnion"
description: "ConnectOnion hat 12 Event-Hooks im Lebenszyklus: after_user_input, before_llm, after_llm, before_tools, after_tools, before_each_tool, after_each_tool, on_error, on_complete, on_stop_signal, on_agent_ready. Damit fügst du an jeder Stelle eigene Logik ein."
heading: "Events (on_events)"
lead: "Reagiere auf Events im Ablauf deines Agenten: Logging, Monitoring, Reflexion und eigenes Verhalten bei jedem Schritt."
source: "e7ef4d18d435"
anchors: ["quick-start","group-multiple-handlers","all-event-types","afteruserinput","beforeiteration","afterllm","beforeeachtool","beforetools","aftereachtool","aftertools","onerror","afteriteration","onstopsignal","oncomplete","combining-multiple-events","key-concepts","event-handler-signature","message-injection-timing","error-handling","real-world-use-cases","1-performance-monitoring-dashboard","2-automatic-context-injection","3-smart-retry-logic","api-reference","event-wrapper-functions","agent-constructor","best-practices","next-steps","xray-debugging","auto-debug","agent-reference","examples"]
---

12 Event-Typen

- `after_user_input` Wird einmal pro Runde ausgelöst, nachdem die Nutzereingabe hinzugefügt wurde
- `before_iteration` Vor jedem Start einer Iteration: IO abfragen, Moduswechsel prüfen
- `before_llm` Vor jedem LLM-Aufruf: Kontext einfügen, Nachrichten ändern
- `after_llm` Nach jeder LLM-Antwort: Latenz messen, Ausgaben protokollieren
- `before_each_tool` Vor jeder einzelnen Tool-Ausführung
- `before_tools` Einmal, bevor alle Tools einer Gruppe starten
- `after_each_tool` Nach jedem einzelnen Tool: nur zum Protokollieren, keine Nachrichten hinzufügen
- `after_tools` Einmal, wenn alle Tools fertig sind: die sichere Stelle, um Nachrichten hinzuzufügen
- `on_error` Wenn eine Tool-Ausführung fehlschlägt oder das Tool nicht gefunden wird
- `after_iteration` Nach jeder Iteration: Checkpoints, kann die Schleife beenden
- `on_stop_signal` Wenn stop_signal gesetzt ist: nach unterbrochenen Vorgängen aufräumen
- `on_complete` Wird einmal ausgelöst, wenn der Agent die Aufgabe abgeschlossen hat

## Schnellstart

Gib deinem Agenten in 3 einfachen Schritten Event-Handler:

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

**Tipp:** Event-Handler bekommen die `agent`-Instanz. Damit hast du vollen Zugriff auf `current_session`, Nachrichten, Trace und mehr.

### Mehrere Handler zusammenfassen

Du kannst demselben Event-Typ mehrere Handler übergeben:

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

**Hinweis zur Decorator-Schreibweise:** Statt `before_each_tool(fn)` kannst du auch den Decorator `@before_each_tool` verwenden. Wir empfehlen die Wrapper-Schreibweise, weil LLMs sie beim Lesen deines Codes leichter verstehen. Wenn dir Decorators lieber sind, funktionieren sie genauso.

## Alle Event-Typen

Hier siehst du, wann jedes Event ausgelöst wird und was du damit machen kannst:

§ I · Nutzereingabe

1 Event

### after_user_input

Wird einmal pro Runde ausgelöst, nachdem die Nutzereingabe hinzugefügt wurde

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

§ II · Pro Iteration

4 Events

### before_iteration

Wird vor jedem Start einer Iteration ausgelöst (IO abfragen, Moduswechsel prüfen)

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

Wird nach jeder LLM-Antwort ausgelöst (mehrmals pro Runde)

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

§ III · Tool-Ausführung

5 Events

### before_each_tool

Wird vor JEDER einzelnen Tool-Ausführung ausgelöst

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

Wird EINMAL vor ALLEN Tools einer Gruppe ausgelöst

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

Wird nach JEDEM Tool ausgelöst (nur zum Protokollieren, NICHT für Nachrichten)

**WARNUNG:** Füge hier KEINE Nachrichten hinzu! Das zerstört die Nachrichtenreihenfolge, die die API von Anthropic Claude verlangt.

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

Wird EINMAL ausgelöst, wenn ALLE Tools fertig sind (sicher für Nachrichten)

**SICHER:** Das ist die richtige Stelle, um nach Tools Nachrichten zur Reflexion hinzuzufügen.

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

Wird ausgelöst, wenn eine Tool-Ausführung fehlschlägt oder das Tool nicht gefunden wird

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

§ IV · Lebenszyklus

3 Events

### after_iteration

Wird nach jeder Iteration ausgelöst (Checkpoints, kann steuern, ob die Schleife weiterläuft)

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

Wird ausgelöst, wenn stop_signal gesetzt ist (nach unterbrochenen Vorgängen aufräumen)

**Hinweis:** Schließt sich mit on_complete gegenseitig aus. Entweder wird dieses Event ausgelöst (unterbrochen) ODER on_complete (normaler Abschluss), nie beide.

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

Wird einmal ausgelöst, wenn der Agent die Aufgabe abgeschlossen hat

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

## Mehrere Events kombinieren

Mit mehreren Event-Handlern zusammen überwachst und steuerst du alles umfassend:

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

## Grundlegende Konzepte

### Signatur der Event-Handler

Alle Event-Handler bekommen die Agent-Instanz:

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

### Wann du Nachrichten einfügst

**Wichtig:** Nimm `after_tools`, um nach der Tool-Ausführung Nachrichten einzufügen:

**Nicht after_each_tool verwenden:** Nachrichten während der Tool-Ausführung zerstören die Nachrichtenfolge von Anthropic Claude (alle tool_results müssen auf tool_use folgen)

**after_tools verwenden:** Wird einmal ausgelöst, wenn ALLE Tool-Ergebnisse in den Nachrichten stehen. Reflexionen lassen sich hier sicher einfügen

### Fehler behandeln

Event-Handler folgen dem Fail-Fast-Prinzip:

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

## Anwendungsfälle aus der Praxis

### 1. Dashboard zur Leistungsüberwachung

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

### 2. Kontext automatisch einfügen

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

### 3. Kluge Wiederholungen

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

## API-Referenz

### Wrapper-Funktionen für Events

- **`after_user_input(func: Callable[[Agent], None]) → EventHandler`**: Wird einmal pro Runde ausgelöst, nachdem die Nutzereingabe zur Sitzung hinzugefügt wurde.
- **`before_iteration(func: Callable[[Agent], None]) → EventHandler`**: Wird vor jedem Start einer Iteration ausgelöst (IO abfragen, Moduswechsel prüfen).
- **`before_llm(func: Callable[[Agent], None]) → EventHandler`**: Wird vor jedem LLM-Aufruf ausgelöst.
- **`after_llm(func: Callable[[Agent], None]) → EventHandler`**: Wird nach jeder LLM-Antwort ausgelöst.
- **`before_each_tool(func: Callable[[Agent], None]) → EventHandler`**: Wird vor JEDER einzelnen Tool-Ausführung ausgelöst. Das anstehende Tool erreichst du über `agent.current_session['pending_tool']`.
- **`before_tools(func: Callable[[Agent], None]) → EventHandler`**: Wird EINMAL ausgelöst, bevor ALLE Tools einer Gruppe laufen.
- **`after_each_tool(func: Callable[[Agent], None]) → EventHandler`**: Wird nach JEDEM einzelnen Tool ausgelöst. **WARNUNG:** Füge hier KEINE Nachrichten hinzu!
- **`after_tools(func: Callable[[Agent], None]) → EventHandler`**: Wird EINMAL ausgelöst, wenn ALLE Tools fertig sind. **SICHER**, um Nachrichten hinzuzufügen.
- **`on_error(func: Callable[[Agent], None]) → EventHandler`**: Wird ausgelöst, wenn eine Tool-Ausführung fehlschlägt oder das Tool nicht gefunden wird.
- **`after_iteration(func: Callable[[Agent], None]) → EventHandler`**: Wird nach jeder Iteration ausgelöst (Checkpoints, kann steuern, ob die Schleife weiterläuft).
- **`on_stop_signal(func: Callable[[Agent], None]) → EventHandler`**: Wird ausgelöst, wenn stop_signal gesetzt ist (nach unterbrochenen Vorgängen aufräumen). **Schließt sich mit on_complete gegenseitig aus.**
- **`on_complete(func: Callable[[Agent], None]) → EventHandler`**: Wird einmal ausgelöst, wenn der Agent die Aufgabe abgeschlossen hat.

### Konstruktor von Agent

`Agent(name, tools, on_events: Optional[List[EventHandler]] = None, ...)`

**on_events**: Liste von Event-Handlern, verpackt mit den Funktionen für Event-Typen

## Bewährte Vorgehensweisen

- **Handler einfach halten:** Jeder Event-Handler sollte eine Sache gut machen. Für komplexes Verhalten kombinierst du mehrere Handler.
- **Nachrichten mit after_tools einfügen:** Das ist der sichere Zeitpunkt für Reflexion und Kontext, nachdem ALLE Tools einer Gruppe fertig sind.
- **Ausnahmen selbst abfangen:** Wenn dein Event-Handler fehlschlagen kann, fang Ausnahmen ab, damit der Agent nicht anhält.
- **Nichts während der Tool-Ausführung einfügen:** Nachrichten über after_each_tool zerstören die Reihenfolge der tool_result-Nachrichten bei Anthropic Claude.
- **Keine aufwendigen Berechnungen:** Event-Handler laufen synchron und blockieren den Agenten. Halte sie schnell.

## Nächste Schritte

### Debuggen mit @xray →

Sieh mit dem Decorator @xray, was dein Agent denkt

### Auto-Debug →

Interaktiv debuggen, mit Breakpoints und Schritt für Schritt

### Referenz zu Agent →

Vollständige API-Dokumentation der Agent-Klasse

### Beispiele →

Weitere Agenten aus der Praxis ansehen
