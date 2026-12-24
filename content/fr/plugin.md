---
title: "Système de plugins pour agents IA | ConnectOnion"
description: "Les plugins ConnectOnion sont des listes de gestionnaires d’événements qui étendent le comportement d’un agent. Utilisez les plugins intégrés ou écrivez les vôtres. Ajoutez-les avec plugins=[skills, tool_approval]. Ils réagissent à 12 hooks du cycle de vie."
heading: "Plugins"
lead: "Les plugins sont des gestionnaires d’événements réutilisables. Regroupez des capacités et réutilisez-les d’un agent à l’autre."
source: "6b5191092080"
anchors: ["quick-start","what-is-a-plugin","plugin-vs-onevents","built-in-plugins","writing-custom-plugins","reusing-plugins","next-steps","events","llmdo","examples"]
---

## Démarrage rapide

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act

agent = Agent("assistant", tools=[search], plugins=[re_act])
agent.input("Search for Python")
# 💭 Planning: Will search for Python info first.
# ... tool executes ...
# 🤔 Reflecting: Found Python basics, task complete.
```

## Qu’est-ce qu’un plugin ?

Un plugin est une liste de gestionnaires d’événements :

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

## Plugin ou on_events ?

```python
# on_events: one list (custom for this agent)
agent = Agent("a", on_events=[after_llm(handler)])

# plugins: list of lists (reusable across agents)
agent = Agent("a", plugins=[re_act, logger])
```

## Plugins intégrés

| Plugin | But | Docs |
| --- | --- | --- |
| re_act | Planification + réflexion (pattern ReAct) | [docs](/useful-plugins/re-act) |
| auto_compact | Compresse automatiquement le contexte à 90 % : évite d’atteindre la limite de tokens | [docs](/useful-plugins/auto-compact) |
| subagents | Charge des sous-agents depuis des fichiers AGENT.md via l’outil task() | [docs](/useful-plugins/subagents) |
| ulw | Ultra Light Work : mode autonome depuis l’interface web | [docs](/useful-plugins/ulw) |
| ui_stream | Envoie en streaming WebSocket les événements de fin à l’interface | [docs](/useful-plugins/ui-stream) |
| tool_approval | Exige l’approbation de l’utilisateur avant chaque appel d’outil | [docs](/useful-plugins/tool-approval) |
| shell_approval | Fait approuver les commandes shell avant leur exécution | [docs](/useful-plugins/shell-approval) |
| prefer_write_tool | Encourage l’agent à utiliser FileTools.write() plutôt que bash | [docs](/useful-plugins/prefer-write-tool) |
| system_reminder | Injecte des rappels système dans le contexte du LLM | [docs](/useful-plugins/system-reminder) |
| image_result_formatter | Met en forme les images pour les modèles de vision | [docs](/useful-plugins/image-result-formatter) |
| eval | Évaluation des tâches pour le débogage | [docs](/useful-plugins/eval) |

```python
from connectonion.useful_plugins import re_act, eval, image_result_formatter, shell_approval

# Combine plugins
agent = Agent("assistant", plugins=[re_act, image_result_formatter])
```

## Écrire ses propres plugins

Exemple simple : journaliser chaque exécution d’outil :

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

Pour des plugins plus complexes, consultez les hooks disponibles sur la page [Événements](/on_events).

## Réutiliser des plugins

```python
# Define once
logger = [after_each_tool(log_tool)]

# Use across agents
researcher = Agent("researcher", tools=[search], plugins=[logger])
writer = Agent("writer", tools=[generate], plugins=[logger])
```

## Prochaines étapes

### Événements

Les hooks d’événements disponibles

### llm_do

Utiliser un LLM dans les gestionnaires

### Exemples

D’autres exemples
