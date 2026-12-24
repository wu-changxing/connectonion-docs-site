---
title: "Système d’événements : 12 hooks pour agents IA | ConnectOnion"
description: "ConnectOnion offre 12 hooks sur le cycle de vie d’un agent : after_user_input, before_llm, after_llm, before_tools, after_tools, before_each_tool, after_each_tool, on_error, on_complete, on_stop_signal, on_agent_ready. Ajoutez votre logique à n’importe quel moment."
heading: "Événements (on_events)"
lead: "Réagissez aux événements qui jalonnent l’exécution de votre agent : journalisation, surveillance, réflexion, comportement personnalisé à chaque étape."
source: "e7ef4d18d435"
anchors: ["quick-start","group-multiple-handlers","all-event-types","afteruserinput","beforeiteration","afterllm","beforeeachtool","beforetools","aftereachtool","aftertools","onerror","afteriteration","onstopsignal","oncomplete","combining-multiple-events","key-concepts","event-handler-signature","message-injection-timing","error-handling","real-world-use-cases","1-performance-monitoring-dashboard","2-automatic-context-injection","3-smart-retry-logic","api-reference","event-wrapper-functions","agent-constructor","best-practices","next-steps","xray-debugging","auto-debug","agent-reference","examples"]
---

12 types d’événements

- `after_user_input` Une fois par tour, après l’ajout du message de l’utilisateur
- `before_iteration` Avant le début de chaque itération : interroger les IO, vérifier les changements de mode
- `before_llm` Avant chaque appel au LLM : injecter du contexte, modifier les messages
- `after_llm` Après chaque réponse du LLM : suivre la latence, journaliser les sorties
- `before_each_tool` Avant l’exécution de chaque outil
- `before_tools` Une fois, avant le lancement de tous les outils d’un lot
- `after_each_tool` Après chaque outil : journalisation uniquement, n’ajoutez pas de messages
- `after_tools` Une fois, quand tous les outils ont terminé : le bon endroit pour ajouter des messages
- `on_error` Quand l’exécution d’un outil échoue ou que l’outil est introuvable
- `after_iteration` Après chaque itération : points de contrôle, peut arrêter la boucle
- `on_stop_signal` Quand stop_signal est défini : nettoyer les opérations interrompues
- `on_complete` Une fois, quand l’agent a terminé la tâche

## Démarrage rapide

Ajoutez des gestionnaires d’événements à votre agent en 3 étapes simples :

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

**Astuce :** les gestionnaires d’événements reçoivent l’instance `agent`, qui donne un accès complet à `current_session`, aux messages, à la trace et plus encore.

### Regrouper plusieurs gestionnaires

Vous pouvez passer plusieurs gestionnaires au même type d’événement :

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

**Remarque : syntaxe de décorateur** Vous pouvez aussi utiliser le décorateur `@before_each_tool` à la place de `before_each_tool(fn)`. Nous recommandons la forme enveloppante, plus facile à comprendre pour les LLM qui lisent votre code. Mais si vous préférez les décorateurs, ils fonctionnent aussi.

## Tous les types d’événements

Voici quand chaque événement se déclenche et ce que vous pouvez en faire :

§ I · Entrée utilisateur

1 événement

### after_user_input

Se déclenche une fois par tour, après l’ajout du message de l’utilisateur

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

§ II · À chaque itération

4 événements

### before_iteration

Se déclenche avant le début de chaque itération (interroger les IO, vérifier les changements de mode)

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

Se déclenche après chaque réponse du LLM (plusieurs fois par tour)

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

§ III · Exécution des outils

5 événements

### before_each_tool

Se déclenche avant l’exécution de CHAQUE outil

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

Se déclenche UNE FOIS avant TOUS les outils d’un lot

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

Se déclenche après CHAQUE outil (journalisation uniquement, PAS pour les messages)

**ATTENTION :** n’ajoutez PAS de messages ici ! Cela casse l’ordre des messages de l’API d’Anthropic Claude.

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

Se déclenche UNE FOIS quand TOUS les outils ont terminé (sûr pour les messages)

**SÛR :** c’est le bon endroit pour ajouter des messages de réflexion après les outils.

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

Se déclenche quand l’exécution d’un outil échoue ou que l’outil est introuvable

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

§ IV · Cycle de vie

3 événements

### after_iteration

Se déclenche après chaque itération (points de contrôle, peut décider de la poursuite de la boucle)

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

Se déclenche quand stop_signal est défini (nettoyer les opérations interrompues)

**Remarque :** exclusif avec on_complete : soit celui-ci se déclenche (interruption), SOIT on_complete se déclenche (fin normale), jamais les deux.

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

Se déclenche une fois, quand l’agent a terminé la tâche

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

## Combiner plusieurs événements

Utilisez plusieurs gestionnaires ensemble pour une surveillance et un contrôle complets :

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

## Notions clés

### Signature d’un gestionnaire d’événements

Tous les gestionnaires d’événements reçoivent l’instance de l’agent :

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

### Quand injecter des messages

**Important :** utilisez `after_tools` pour injecter des messages après l’exécution des outils :

**N’utilisez pas after_each_tool :** injecter des messages pendant l’exécution des outils casse la séquence de messages d’Anthropic Claude (tous les tool_results doivent suivre tool_use)

**Utilisez after_tools :** se déclenche une fois que TOUS les résultats d’outils ont été ajoutés aux messages, sûr pour injecter une réflexion

### Gestion des erreurs

Les gestionnaires d’événements suivent le principe fail-fast (échouer tout de suite) :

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

## Cas d’usage concrets

### 1. Tableau de bord de suivi des performances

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

### 2. Injection automatique de contexte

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

### 3. Nouvelles tentatives intelligentes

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

## Référence de l’API

### Fonctions d’enveloppe des événements

- **`after_user_input(func: Callable[[Agent], None]) → EventHandler`** : se déclenche une fois par tour, après l’ajout du message de l’utilisateur à la session.
- **`before_iteration(func: Callable[[Agent], None]) → EventHandler`** : se déclenche avant le début de chaque itération (interroger les IO, vérifier les changements de mode).
- **`before_llm(func: Callable[[Agent], None]) → EventHandler`** : se déclenche avant chaque appel au LLM.
- **`after_llm(func: Callable[[Agent], None]) → EventHandler`** : se déclenche après chaque réponse du LLM.
- **`before_each_tool(func: Callable[[Agent], None]) → EventHandler`** : se déclenche avant l’exécution de CHAQUE outil. L’outil en attente est accessible via `agent.current_session['pending_tool']`.
- **`before_tools(func: Callable[[Agent], None]) → EventHandler`** : se déclenche UNE FOIS avant l’exécution de TOUS les outils d’un lot.
- **`after_each_tool(func: Callable[[Agent], None]) → EventHandler`** : se déclenche après CHAQUE outil. **ATTENTION :** n’ajoutez PAS de messages ici !
- **`after_tools(func: Callable[[Agent], None]) → EventHandler`** : se déclenche UNE FOIS quand TOUS les outils ont terminé. **SÛR** pour ajouter des messages.
- **`on_error(func: Callable[[Agent], None]) → EventHandler`** : se déclenche quand l’exécution d’un outil échoue ou que l’outil est introuvable.
- **`after_iteration(func: Callable[[Agent], None]) → EventHandler`** : se déclenche après chaque itération (points de contrôle, peut décider de la poursuite de la boucle).
- **`on_stop_signal(func: Callable[[Agent], None]) → EventHandler`** : se déclenche quand stop_signal est défini (nettoyer les opérations interrompues). **Exclusif avec on_complete.**
- **`on_complete(func: Callable[[Agent], None]) → EventHandler`** : se déclenche une fois, quand l’agent a terminé la tâche.

### Constructeur d’Agent

`Agent(name, tools, on_events: Optional[List[EventHandler]] = None, ...)`

**on_events** : liste de gestionnaires d’événements enveloppés dans les fonctions de type d’événement

## Bonnes pratiques

- **Gardez des gestionnaires simples :** chacun doit faire une seule chose, et bien. Combinez-en plusieurs pour un comportement complexe.
- **Utilisez after_tools pour injecter des messages :** c’est le moment sûr pour ajouter une réflexion ou du contexte, une fois TOUS les outils d’un lot terminés.
- **Gérez les exceptions en interne :** si votre gestionnaire peut échouer, interceptez les exceptions pour ne pas arrêter l’agent.
- **N’injectez rien pendant l’exécution des outils :** utiliser after_each_tool pour injecter des messages casse l’ordre des messages tool_result d’Anthropic Claude.
- **Évitez les calculs lourds :** les gestionnaires s’exécutent de façon synchrone et bloquent l’agent. Gardez-les rapides.

## Prochaines étapes

### Débogage avec @xray →

Voyez ce que pense votre agent avec le décorateur @xray

### Auto-Debug →

Débogage interactif avec points d’arrêt et exécution pas à pas

### Référence d’Agent →

La documentation complète de l’API de la classe Agent

### Exemples →

Parcourez d’autres exemples d’agents concrets
