---
title: "subagents: Unteragenten für KI-Agenten starten | ConnectOnion"
description: "Starte spezialisierte Unteragenten für bestimmte Aufgaben. Gib Arbeit an Agenten ab, die eigene Tools, ein eigenes Modell und einen eigenen System-Prompt haben."
heading: "subagents"
lead: "Starte spezialisierte Unteragenten für bestimmte Aufgaben. Gib Arbeit an Agenten ab, die eigene Tools, ein eigenes Modell und einen eigenen System-Prompt haben."
source: "d692a5758387"
anchors: ["quick-start","agentmd-format","agent-discovery","events-used"]
---

Der übergeordnete Agent ruft `task(prompt, agent_type)` auf → der Unteragent läuft und gibt das Ergebnis zurück. Eingebaute Agenten sind dabei.

## Schnellstart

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

## Format von AGENT.md

Leg eine Datei unter `.co/agents/name/AGENT.md` an:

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

| Feld | Erforderlich | Beschreibung |
| --- | --- | --- |
| name | ja | Kennung des Agenten (wird in Aufrufen von task() verwendet) |
| description | ja | Sieht der übergeordnete Agent, wenn er einen Unteragenten auswählt |
| model | nein | Standard: co/gemini-3.7-flash |
| max_iterations | nein | Standard: 10 |
| tools | nein | Liste der Tool-Namen, die der Unteragent bekommt |

Verfügbare Tool-Namen:

glob, grep, read_file, edit, multi_edit, write, bash, WebFetch, Memory, Browser

## So werden Agenten gefunden

Agenten werden in dieser Rangfolge gesucht:

```bash
.co/agents/{name}/AGENT.md      # Project-level (highest priority)
~/.co/agents/{name}/AGENT.md    # User-level
builtin/{name}/AGENT.md         # Built-in agents (lowest priority)
```

Agenten im Projekt haben Vorrang vor eingebauten. Die eingebauten Agenten werden mit `co ai` geliefert, für häufige Aufgaben wie das Erkunden der Codebasis und das Planen.

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `on_agent_ready` | initialize_subagents | Agenten finden, Tool task() registrieren |
