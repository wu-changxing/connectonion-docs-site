---
title: "Agent-Klasse: API-Referenz für KI-Agenten in Python | ConnectOnion"
description: "API-Referenz zur Agent-Klasse von ConnectOnion: Übergib normale Python-Funktionen als Tools, konfiguriere Prompts, Modelle, Plugins und 12 Event-Hooks und starte Aufgaben mit agent.input()."
heading: "Agent"
lead: "Das Herz von ConnectOnion. Gib ihm Tools, den Rest findet er selbst heraus."
source: "46906f9459cf"
anchors: ["quick-start","api-overview","creating-an-agent","using-your-agent","managing-tools","conversations-state","attributes-you-can-access","max-iterations","what-are-iterations","the-basics-90-of-cases","when-you-need-more-power","quick-override-for-one-task","when-to-adjust-maxiterations","best-practices","complete-docs","agents","system-prompts","tools","models","llm-function","event-system","plugin-system","examples","browser-agent","oo-chat","philosophy","simple-case","complex-case"]
---

## Schnellstart (60 Sekunden)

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

Das war's. Dein erster KI-Agent in 5 Zeilen.

## Was Agent kann: die ganze API im Überblick

Nach diesem einfachen Beispiel folgt hier alles, was ein Agent kann:

### Einen Agenten erstellen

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

### Deinen Agenten benutzen

```python
# Give it a task
result = agent.input("Do something")

# Execute a tool directly (for testing)
result = agent.execute_tool("tool_name", {"arg": "value"})
```

### Tools verwalten

```python
agent.add_tool(new_function)    # Add tools after creation
agent.remove_tool("name")       # Remove tools
agent.list_tools()              # See available tools
```

### Unterhaltungen und Zustand

```python
agent.input("What is 10 + 5?")     # Turn 1: "15"
agent.input("Multiply that by 2")  # Turn 2: "30" (remembers!)

agent.reset_conversation()         # Start fresh
session = agent.current_session    # Access internal state
```

### Attribute, auf die du zugreifen kannst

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

Das ist die komplette API.

Jetzt sehen wir uns die einzelnen Funktionen genauer an. Spring einfach zu dem Abschnitt, der dich interessiert!

## max_iterations

**Kurz gefasst:** Der Standardwert ist 100 Iterationen (reicht für die meisten Aufgaben!). Du kannst ihn pro Agent oder pro Aufgabe frei anpassen.

### Was sind Iterationen?

Stell dir Iterationen als „Versuche“ vor: So oft darf dein Agent Tools einsetzen, um eine Aufgabe zu erledigen.

```python
# Your agent tries to complete the task
# Iteration 1: "I need to search for info" -> calls search tool
# Iteration 2: "Now I'll calculate something" -> calls calculate tool
# Iteration 3: "Let me save the result" -> calls save tool
# Done! Task completed in 3 iterations
```

### Die Grundlagen (90 % der Fälle)

```python
from connectonion import Agent

# Default: 100 iterations (works for most tasks!)
agent = Agent("my_bot", tools=[search, calculate])

# That's it! Just use it:
result = agent.input("What's 2+2?")  # Uses 1 iteration
result = agent.input("Search for Python tutorials")  # Uses 1-2 iterations
```

### Wenn du mehr Spielraum brauchst

```python
# Complex tasks need more iterations
research_agent = Agent(
    "researcher",
    tools=[search, analyze, summarize],
    max_iterations=25  # I need more attempts for complex research
)
```

### Schnell für eine einzelne Aufgabe ändern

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

### Wann du max_iterations anpassen solltest

**Erhöhe den Wert, wenn:**

- dein Agent komplexe Abläufe mit vielen Schritten ausführt
- Aufgaben mehrere Tool-Aufrufe brauchen (Recherche, Analyse usw.)
- in den Logs "reached max iterations" steht

**Senke den Wert, wenn:**

- der Agent unnötige Schleifen dreht (immer wieder dasselbe Tool aufruft)
- Fehler beim Debuggen schneller sichtbar werden sollen
- es um einfache Aufgaben geht, die schnell fertig sein sollten

### Bewährte Vorgehensweisen

- **Mit dem Standardwert (10) anfangen:** Er passt für die meisten Anwendungsfälle
- **Logs im Blick behalten:** Prüfe, wie viele Iterationen deine Aufgaben wirklich brauchen
- **Pro Agent festlegen**, wenn Agenten spezialisiert sind (researcher=25, calculator=5)
- **Pro Aufgabe überschreiben**, wenn du weißt, dass eine bestimmte Aufgabe mehr oder weniger braucht

## Vollständige Dokumentation

Diese Seite gibt dir einen schnellen Überblick über die Agent-Klasse. Die ausführliche Dokumentation behandelt außerdem:

- Agenten erstellen
- Tools verwalten
- Unterhaltungen über mehrere Runden
- Iterationen steuern
- Häufige Muster
- Teststrategien

Mit dem Button „Kopieren“ oben bekommst du die vollständige Dokumentation als Markdown, mit allen Details, Beispielen und Mustern.

## Agenten

Alles, was die Agent-Klasse kann, im Detail.

### System-Prompts

Gib deinem Agenten Persönlichkeit und Verhalten

### Tools

Schreib Funktionen, die dein Agent aufrufen kann

### Modelle

GPT-4o, Gemini, Claude und verwaltete co/-Modelle

### LLM-Funktion

LLMs direkt aufrufen, ohne Agent-Schleife

### Event-System

Hooks in den Lebenszyklus des Agenten: vor und nach LLM-Aufrufen, Tools, Fehler

### Plugin-System

Wiederverwendbare Pakete aus Event-Handlern für deine Agenten

## Beispiele aus der Praxis

Open-Source-Agenten, die mit ConnectOnion gebaut sind.

### browser-agent

Web-Automatisierung mit Zustand: navigieren, Screenshots machen und Daten auslesen mit Playwright

github.com/openonion ↗

### oo-chat

Open-Source-Chatoberfläche für KI-Agenten: selbst hostbar, auf React-Basis

github.com/openonion ↗

## Philosophie

„Einfaches einfach halten, Kompliziertes möglich machen“

### Einfacher Fall

```
agent = Agent("bot", tools=[search])
agent.input("Find Python docs")
```

### Komplexer Fall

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

Beides ist in Ordnung. Fang einfach an und füge Komplexität erst hinzu, wenn du sie brauchst.

ConnectOnion: KI-Agent = Prompt + Funktion

Das war's. Das ist das Framework. Jetzt bau etwas Nützliches.
