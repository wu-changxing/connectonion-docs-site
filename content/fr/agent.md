---
title: "Classe Agent : référence de l’API Python | ConnectOnion"
description: "Référence de la classe Agent de ConnectOnion : passez de simples fonctions Python comme outils, réglez prompts, modèles, plugins et 12 hooks d’événements, puis lancez vos tâches avec agent.input()."
heading: "Agent"
lead: "Le cœur de ConnectOnion. Donnez-lui des outils, il se débrouille pour le reste."
source: "46906f9459cf"
anchors: ["quick-start","api-overview","creating-an-agent","using-your-agent","managing-tools","conversations-state","attributes-you-can-access","max-iterations","what-are-iterations","the-basics-90-of-cases","when-you-need-more-power","quick-override-for-one-task","when-to-adjust-maxiterations","best-practices","complete-docs","agents","system-prompts","tools","models","llm-function","event-system","plugin-system","examples","browser-agent","oo-chat","philosophy","simple-case","complex-case"]
---

## Démarrage rapide (60 secondes)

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

C’est tout. Votre premier agent IA en 5 lignes.

## Ce que sait faire Agent : l’API complète en un coup d’œil

Après ce premier exemple tout simple, voici tout ce qu’un Agent peut faire :

### Créer un agent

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

### Utiliser votre agent

```python
# Give it a task
result = agent.input("Do something")

# Execute a tool directly (for testing)
result = agent.execute_tool("tool_name", {"arg": "value"})
```

### Gérer les outils

```python
agent.add_tool(new_function)    # Add tools after creation
agent.remove_tool("name")       # Remove tools
agent.list_tools()              # See available tools
```

### Conversations et état

```python
agent.input("What is 10 + 5?")     # Turn 1: "15"
agent.input("Multiply that by 2")  # Turn 2: "30" (remembers!)

agent.reset_conversation()         # Start fresh
session = agent.current_session    # Access internal state
```

### Attributs accessibles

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

Voilà toute l’API.

Voyons maintenant chaque fonctionnalité en détail. Allez directement à la section qui vous intéresse !

## max_iterations

**En bref :** la valeur par défaut est de 100 itérations (suffisant pour la plupart des tâches !). Elle se règle librement, par agent ou par tâche.

### Qu’est-ce qu’une itération ?

Voyez les itérations comme des « tentatives » : le nombre de fois où votre agent peut utiliser des outils pour accomplir une tâche.

```python
# Your agent tries to complete the task
# Iteration 1: "I need to search for info" -> calls search tool
# Iteration 2: "Now I'll calculate something" -> calls calculate tool
# Iteration 3: "Let me save the result" -> calls save tool
# Done! Task completed in 3 iterations
```

### L’essentiel (90 % des cas)

```python
from connectonion import Agent

# Default: 100 iterations (works for most tasks!)
agent = Agent("my_bot", tools=[search, calculate])

# That's it! Just use it:
result = agent.input("What's 2+2?")  # Uses 1 iteration
result = agent.input("Search for Python tutorials")  # Uses 1-2 iterations
```

### Quand il en faut davantage

```python
# Complex tasks need more iterations
research_agent = Agent(
    "researcher",
    tools=[search, analyze, summarize],
    max_iterations=25  # I need more attempts for complex research
)
```

### Changer la limite pour une seule tâche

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

### Quand ajuster max_iterations

**Augmentez-la quand :**

- votre agent exécute des workflows complexes en plusieurs étapes
- les tâches demandent plusieurs appels d’outils (recherche, analyse, etc.)
- vous voyez « reached max iterations » dans les logs

**Réduisez-la quand :**

- l’agent tourne en boucle inutilement (il appelle sans cesse le même outil)
- vous voulez des échecs plus rapides pour déboguer
- les tâches sont simples et doivent se terminer vite

### Bonnes pratiques

- **Commencez par la valeur par défaut (10)** : elle convient à la plupart des usages
- **Surveillez vos logs** : regardez combien d’itérations vos tâches utilisent vraiment
- **Réglez-la par agent** pour les agents spécialisés (researcher=25, calculator=5)
- **Changez-la par tâche** quand vous savez qu’une tâche précise en demande plus ou moins

## Documentation complète

Cette page donne un aperçu rapide de la classe Agent. La documentation complète couvre aussi :

- la création d’agents
- la gestion des outils
- les conversations à plusieurs tours
- le contrôle des itérations
- les patterns courants
- les stratégies de test

Cliquez sur le bouton « Copier » ci-dessus pour obtenir toute la documentation en Markdown, avec tous les détails, exemples et patterns.

## Agents

Tout ce que la classe Agent sait faire, en détail.

### Prompts système

Donnez à votre agent une personnalité et un comportement

### Outils

Créez des fonctions que votre agent peut appeler

### Modèles

GPT-4o, Gemini, Claude et les modèles gérés co/

### Fonction LLM

Appelez un LLM directement, sans boucle d’agent

### Système d’événements

Des hooks dans le cycle de vie de l’agent : avant/après le LLM, outils, erreurs

### Système de plugins

Des groupes de gestionnaires d’événements réutilisables pour vos agents

## Exemples concrets

Des agents open source construits avec ConnectOnion.

### browser-agent

Automatisation web avec état : navigation, captures d’écran et scraping avec Playwright

github.com/openonion ↗

### oo-chat

Interface de chat open source pour agents IA, auto-hébergeable et basée sur React

github.com/openonion ↗

## Philosophie

« Garder simples les choses simples, rendre possibles les choses compliquées »

### Cas simple

```
agent = Agent("bot", tools=[search])
agent.input("Find Python docs")
```

### Cas complexe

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

Les deux se valent. Commencez simple et n’ajoutez de la complexité que si nécessaire.

ConnectOnion : agent IA = prompt + fonction

C’est tout. C’est ça, le framework. À vous de construire quelque chose d’utile.
