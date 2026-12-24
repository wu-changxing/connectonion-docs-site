---
title: "subagents : déléguer à des sous-agents spécialisés | ConnectOnion"
description: "Lancez des sous-agents spécialisés pour des tâches précises. Déléguez le travail à des agents ciblés, avec leurs propres outils, modèle et prompt système."
heading: "subagents"
lead: "Lancez des sous-agents spécialisés pour des tâches précises. Déléguez le travail à des agents ciblés, avec leurs propres outils, modèle et prompt système."
source: "d692a5758387"
anchors: ["quick-start","agentmd-format","agent-discovery","events-used"]
---

L’agent parent appelle `task(prompt, agent_type)` → le sous-agent s’exécute et renvoie le résultat. Des agents intégrés sont inclus.

## Démarrage rapide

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

## Format d’AGENT.md

Créez un fichier `.co/agents/name/AGENT.md` :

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

| Champ | Obligatoire | Description |
| --- | --- | --- |
| name | oui | Identifiant de l’agent (utilisé dans les appels à task()) |
| description | oui | Montrée à l’agent parent quand il choisit un sous-agent |
| model | non | Par défaut : co/gemini-3.7-flash |
| max_iterations | non | Par défaut : 10 |
| tools | non | Liste des noms d’outils à donner au sous-agent |

Noms d’outils disponibles :

glob, grep, read_file, edit, multi_edit, write, bash, WebFetch, Memory, Browser

## Découverte des agents

Les agents sont recherchés par ordre de priorité :

```bash
.co/agents/{name}/AGENT.md      # Project-level (highest priority)
~/.co/agents/{name}/AGENT.md    # User-level
builtin/{name}/AGENT.md         # Built-in agents (lowest priority)
```

Les agents du projet remplacent les agents intégrés. Ces derniers sont fournis avec `co ai` pour des tâches courantes comme l’exploration du code et la planification.

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `on_agent_ready` | initialize_subagents | Découvrir les agents, enregistrer l’outil task() |
