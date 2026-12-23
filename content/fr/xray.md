---
title: "@xray : déboguer un agent IA en Python | ConnectOnion"
description: "Le décorateur @xray de ConnectOnion injecte le contexte d’exécution dans les outils pour le débogage. Accédez à xray.agent, xray.task, xray.messages et xray.iteration dans n’importe quel outil. Visualisez l’exécution avec xray.trace()."
heading: "Débogage avec @xray"
lead: "Voyez ce que pense votre agent IA. Ajoutez un décorateur et débloquez des super-pouvoirs de débogage."
source: "7a45ede3f327"
anchors: ["how-xray-works","examples","basic-usage","execution-trace","ide-debug","what-you-can-access","xray-context-object","xrayagent","xraytask","xraymessages","xrayiteration","xrayprevioustools","xraytrace","practical-use-cases","understand-context","adaptive-behavior","debug-complex-flows","pro-tips","development-only","combine-with-ide","use-trace","check-context","ready-to-debug-like-a-pro"]
---

### Fonctionnement de @xray

- Votre fonction
- Décorateur @xray
- Contexte de l’agent
- Visibilité complète

## Exemples

### Utilisation de base

Ajoutez le décorateur @xray pour voir ce qui se passe dans la tête de l’agent. Accédez au nom de l’agent, à la tâche et au nombre d’itérations.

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

### Trace d’exécution

Appelez xray.trace() pour voir tout le déroulement de l’exécution de votre agent. Parfait pour comprendre les processus en plusieurs étapes.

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

### Débogage dans l’IDE

Placez des points d’arrêt dans votre IDE et inspectez le contexte xray. Accédez à l’état complet de l’agent, y compris les messages et les appels d’outils précédents.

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

## Ce à quoi vous avez accès

### L’objet de contexte xray

- **xray.agent** : instance de l’agent
- **xray.task** : demande de l’utilisateur
- **xray.messages** : historique du chat

### xray.agent

L’instance d’Agent qui appelle cet outil

### xray.task

La demande d’origine de l’utilisateur

### xray.messages

L’historique complet de la conversation

### xray.iteration

Le numéro de la série d’appels d’outils (1-10)

### xray.previous_tools

Les outils appelés avant celui-ci

### xray.trace()

La trace visuelle de l’exécution

## Cas d’usage pratiques

### Comprendre le contexte

Voyez pourquoi un outil a été appelé et ce qui y a mené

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

### Comportement adaptatif

Modifiez le comportement d’un outil selon le contexte d’exécution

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

### Déboguer des parcours complexes

Obtenez une visibilité complète sur les processus d’agent en plusieurs étapes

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

## Astuces de pro

#### Uniquement en développement

Retirez @xray en production pour de meilleures performances

#### Combinez avec l’IDE

Placez des points d’arrêt pour un débogage interactif

#### Utilisez trace()

Appelez xray.trace() après une exécution pour voir tout le déroulement

#### Vérifiez le contexte

Vérifiez toujours que xray.agent existe avant de l’utiliser

## Prêt à déboguer comme un pro ?
