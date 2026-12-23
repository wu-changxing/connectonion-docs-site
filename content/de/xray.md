---
title: "@xray: KI-Agenten in Python debuggen | ConnectOnion"
description: "Der Decorator @xray von ConnectOnion gibt Tools zum Debuggen den Laufzeitkontext. Greif in jedem Tool auf xray.agent, xray.task, xray.messages und xray.iteration zu. Mit xray.trace() machst du den Ablauf des Agenten sichtbar."
heading: "Debuggen mit @xray"
lead: "Sieh, was dein KI-Agent denkt. Ein Decorator genügt, und du debuggst mit Superkräften."
source: "7a45ede3f327"
anchors: ["how-xray-works","examples","basic-usage","execution-trace","ide-debug","what-you-can-access","xray-context-object","xrayagent","xraytask","xraymessages","xrayiteration","xrayprevioustools","xraytrace","practical-use-cases","understand-context","adaptive-behavior","debug-complex-flows","pro-tips","development-only","combine-with-ide","use-trace","check-context","ready-to-debug-like-a-pro"]
---

### So funktioniert @xray

- Deine Funktion
- Decorator @xray
- Kontext des Agenten
- Volle Sichtbarkeit

## Beispiele

### Grundlegende Verwendung

Füge den Decorator @xray hinzu und sieh in den Kopf des Agenten. Du hast Zugriff auf den Namen des Agenten, die Aufgabe und die Zahl der Iterationen.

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

### Trace der Ausführung

Ruf xray.trace() auf, um den gesamten Ablauf deines Agenten zu sehen. Ideal, um Prozesse mit mehreren Schritten zu verstehen.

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

### In der IDE debuggen

Setz Breakpoints in deiner IDE und sieh dir den xray-Kontext an. Du hast Zugriff auf den gesamten Zustand des Agenten, samt Nachrichten und früheren Tool-Aufrufen.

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

## Worauf du zugreifen kannst

### Kontextobjekt xray

- **xray.agent**: Agent-Instanz
- **xray.task**: Anfrage des Nutzers
- **xray.messages**: Chatverlauf

### xray.agent

Die Agent-Instanz, die dieses Tool aufruft

### xray.task

Ursprüngliche Anfrage des Nutzers

### xray.messages

Vollständiger Gesprächsverlauf

### xray.iteration

In welcher Runde von Tool-Aufrufen du bist (1-10)

### xray.previous_tools

Tools, die vor diesem aufgerufen wurden

### xray.trace()

Sichtbarer Trace der Ausführung

## Praktische Anwendungsfälle

### Kontext verstehen

Sieh, warum ein Tool aufgerufen wurde und was dazu geführt hat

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

### Verhalten anpassen

Ändere das Verhalten eines Tools je nach Ausführungskontext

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

### Komplexe Abläufe debuggen

Durchschaue Agenten-Prozesse mit mehreren Schritten vollständig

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

## Profi-Tipps

#### Nur für die Entwicklung

Entferne @xray in der Produktion, damit alles so schnell wie möglich läuft

#### Mit der IDE kombinieren

Setz Breakpoints zum interaktiven Debuggen

#### trace() verwenden

Ruf nach dem Lauf xray.trace() auf, um den ganzen Ablauf zu sehen

#### Kontext prüfen

Prüf vor der Verwendung immer, ob xray.agent existiert

## Bereit, wie ein Profi zu debuggen?
