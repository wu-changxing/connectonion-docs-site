---
title: "Plugin-System für KI-Agenten in Python | ConnectOnion"
description: "Plugins in ConnectOnion sind Listen von Event-Handlern, die das Verhalten von Agenten erweitern. Nutze eingebaute Plugins oder schreib eigene. Einbinden mit plugins=[skills, tool_approval]. Sie reagieren auf 12 Hooks im Lebenszyklus."
heading: "Plugins"
lead: "Plugins sind wiederverwendbare Event-Handler. Bündle Fähigkeiten und nutze sie in mehreren Agenten."
source: "6b5191092080"
anchors: ["quick-start","what-is-a-plugin","plugin-vs-onevents","built-in-plugins","writing-custom-plugins","reusing-plugins","next-steps","events","llmdo","examples"]
---

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act

agent = Agent("assistant", tools=[search], plugins=[re_act])
agent.input("Search for Python")
# 💭 Planning: Will search for Python info first.
# ... tool executes ...
# 🤔 Reflecting: Found Python basics, task complete.
```

## Was ist ein Plugin?

Ein Plugin ist eine Liste von Event-Handlern:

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

## Plugin oder on_events

```python
# on_events: one list (custom for this agent)
agent = Agent("a", on_events=[after_llm(handler)])

# plugins: list of lists (reusable across agents)
agent = Agent("a", plugins=[re_act, logger])
```

## Eingebaute Plugins

| Plugin | Zweck | Doku |
| --- | --- | --- |
| re_act | Planen und reflektieren (ReAct-Muster) | [Doku](/useful-plugins/re-act) |
| auto_compact | Komprimiert den Kontext bei 90% automatisch, damit das Token-Limit nicht erreicht wird | [Doku](/useful-plugins/auto-compact) |
| subagents | Lädt Unteragenten aus AGENT.md-Dateien über das Tool task() | [Doku](/useful-plugins/subagents) |
| ulw | Ultra Light Work: selbstständiger Modus aus der Web-Oberfläche | [Doku](/useful-plugins/ulw) |
| ui_stream | Streamt Abschluss-Events per WebSocket an die Oberfläche | [Doku](/useful-plugins/ui-stream) |
| tool_approval | Verlangt vor jedem Tool-Aufruf die Freigabe des Nutzers | [Doku](/useful-plugins/tool-approval) |
| shell_approval | Shell-Befehle vor der Ausführung freigeben | [Doku](/useful-plugins/shell-approval) |
| prefer_write_tool | Hält den Agenten an, FileTools.write() statt bash zu nutzen | [Doku](/useful-plugins/prefer-write-tool) |
| system_reminder | Fügt Systemhinweise in den LLM-Kontext ein | [Doku](/useful-plugins/system-reminder) |
| image_result_formatter | Formatiert Bilder für Vision-Modelle | [Doku](/useful-plugins/image-result-formatter) |
| eval | Bewertet Aufgaben zum Debuggen | [Doku](/useful-plugins/eval) |

```python
from connectonion.useful_plugins import re_act, eval, image_result_formatter, shell_approval

# Combine plugins
agent = Agent("assistant", plugins=[re_act, image_result_formatter])
```

## Eigene Plugins schreiben

Ein einfaches Beispiel, das jede Tool-Ausführung protokolliert:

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

Für komplexere Plugins findest du die verfügbaren Event-Hooks unter [Events](/on_events).

## Plugins wiederverwenden

```python
# Define once
logger = [after_each_tool(log_tool)]

# Use across agents
researcher = Agent("researcher", tools=[search], plugins=[logger])
writer = Agent("writer", tools=[generate], plugins=[logger])
```

## Nächste Schritte

### Events

Verfügbare Event-Hooks

### llm_do

LLMs in Handlern nutzen

### Beispiele

Weitere Beispiele
