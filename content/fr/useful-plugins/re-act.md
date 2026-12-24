---
title: "re_act : le raisonnement ReAct pour agents Python | ConnectOnion"
description: "Ajoutez re_act aux plugins d’Agent pour structurer le raisonnement du modèle et l’exécution des outils autour d’une boucle Reason + Act."
heading: "re_act"
lead: "Le pattern ReAct (Reason + Act) pour des agents intelligents"
source: "7c9da7a7137f"
anchors: ["what-it-does","acknowledge-afteruserinput","reflect-aftertools","quick-start","how-it-works","1-acknowledge-phase","2-reflection-phase","combined-with-eval-plugin","events-used","source"]
---

## Ce que fait ce plugin

Le plugin `re_act` implémente le pattern ReAct :

### Accuser réception (after_user_input)

Avant toute action, l’agent accuse réception de la demande en 1 ou 2 phrases pour montrer qu’il l’a comprise. La planification elle-même est laissée à l’agent principal.

### Réfléchir (after_tools)

Après chaque exécution d’outils, l’agent réfléchit aux résultats et décide de la suite.

## Démarrage rapide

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

Vous voulez le personnaliser ? Lancez [`co copy re_act`](/cli) pour obtenir une copie modifiable.

## Fonctionnement

### 1. Phase d’accusé de réception

Après avoir reçu le message de l’utilisateur, le plugin accuse réception de la demande (ce n’est pas un plan, juste la confirmation qu’elle est comprise) :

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

### 2. Phase de réflexion

Après l’exécution de chaque lot d’outils, le plugin réfléchit au résultat le plus récent :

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

## Combiné avec le plugin eval

Pour le débogage et les tests, combinez-le avec le plugin `eval` :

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

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `after_user_input` | acknowledge_request | Accuser réception de ce que demande l’utilisateur |
| `after_tools` | reflect | Réfléchir aux résultats des outils |

## Code source

`connectonion/useful_plugins/re_act.py`

```python
# The plugin is just a list of event handlers
re_act = [acknowledge_request, reflect]
```
