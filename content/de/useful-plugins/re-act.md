---
title: "ReAct-Plugin für Python-Agenten: re_act | ConnectOnion"
description: "Füge re_act zu den Plugins deines Agenten hinzu, um das Denken des Modells und die Tool-Ausführung als Schleife aus Reason + Act zu gliedern."
heading: "re_act"
lead: "ReAct-Muster (Reason + Act) für intelligente Agenten"
source: "7c9da7a7137f"
anchors: ["what-it-does","acknowledge-afteruserinput","reflect-aftertools","quick-start","how-it-works","1-acknowledge-phase","2-reflection-phase","combined-with-eval-plugin","events-used","source"]
---

## Was es macht

Das Plugin `re_act` setzt das ReAct-Muster um:

### Bestätigen (after_user_input)

Bevor der Agent etwas tut, bestätigt er die Anfrage in 1-2 Sätzen und zeigt so, dass er sie verstanden hat. Das Planen selbst bleibt dem Hauptagenten überlassen.

### Reflektieren (after_tools)

Nach jeder Tool-Ausführung denkt der Agent über die Ergebnisse nach und entscheidet über die nächsten Schritte.

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act

def search(query: str) -> str:
    """Search the web for information."""
    return f"Results for '{query}': Python is a programming language..."

agent = Agent("assistant", tools=[search], plugins=[re_act])

agent.input("Search for Python and explain what it is")
```

```text
💭 I'll search for information about Python, then explain what it is based on the results.
[Tool: search("Python")]
💭 The search returned that Python is a programming language. I now have enough context to explain.
Python is a high-level, interpreted programming language known for its simplicity...
```

Du willst es anpassen? Mit [`co copy re_act`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## So funktioniert es

### 1. Phase: Bestätigen

Nach der Nutzereingabe bestätigt das Plugin die Anfrage (kein Plan, nur die Bestätigung, dass sie verstanden wurde):

```python
# Internal: acknowledge_request handler
@after_user_input
def acknowledge_request(agent):
    user_prompt = agent.current_session.get('user_prompt', '')
    conversation = _format_conversation(agent.current_session.get('messages', []))

    ack = llm_do(
        f"Conversation so far:\n{conversation}\n\nCurrent user input: {user_prompt}\n\nAcknowledge this request (1-2 sentences):",
        model="co/gemini-3.7-flash",
        system_prompt=ACKNOWLEDGE_PROMPT
    )

    agent.current_session['intent'] = ack
    agent.current_session['messages'].append({
        'role': 'assistant',
        'content': ack
    })
```

### 2. Phase: Reflektieren

Nach jeder Gruppe von Tool-Ausführungen reflektiert das Plugin über das jüngste Ergebnis:

```python
# Uses the built-in reflect handler from useful_events_handlers
@after_tools
def reflect(agent):
    trace = agent.current_session['trace'][-1]

    if trace['type'] != 'tool_result':
        return

    tool_name = trace['name']
    tool_args = trace['args']

    if trace['status'] == 'success':
        reflection = llm_do(
            f"Action: {tool_name}({tool_args})\nResult: {str(trace['result'])[:300]}\nWhat did we learn? What's next?",
            model="co/gemini-3.7-flash"
        )
        agent.current_session['messages'].append({
            'role': 'assistant',
            'content': reflection
        })
```

## Zusammen mit dem Plugin eval

Kombiniere es zum Debuggen und Testen mit dem Plugin `eval`:

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, eval

# ReAct provides planning, eval provides evaluation at completion
agent = Agent("assistant", tools=[search], plugins=[re_act, eval])

agent.input("Search for Python")
# Output includes:
# Acknowledge: "I'll search for Python information and explain it to you."
# [Tool execution]
# Reflection: We learned Python is a programming language
# ✓ Evaluation: Task complete - found and understood Python info
```

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `after_user_input` | acknowledge_request | Bestätigen, worum der Nutzer bittet |
| `after_tools` | reflect | Über Tool-Ergebnisse reflektieren |

## Quellcode

`connectonion/useful_plugins/re_act.py`

```python
# The plugin is just a list of event handlers
re_act = [acknowledge_request, reflect]
```
