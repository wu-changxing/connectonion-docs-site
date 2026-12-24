---
title: "Prompts système pour agents IA | ConnectOnion"
description: "Définissez la personnalité, le comportement et la façon de travailler de votre agent. Apprenez à utiliser les prompts système dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "Prompts système"
source: "4e09fb650969"
anchors: ["recommended-keep-prompts-in-markdown-files","quick-start","markdown-filerecommended","path-object","direct-stringfor-quick-demos","iteration-control-maxiterations","supported-file-formats","whats-next","prompt-examples","examples"]
---

Définissez la personnalité, le comportement et la façon de travailler de votre agent.

## Recommandé : garder les prompts dans des fichiers Markdown

Rangez vos prompts dans des fichiers `.md` versionnés. Le code reste propre, les prompts sont faciles à modifier et à relire, et ils fonctionnent d’un outil à l’autre.

- Lisibles et faciles à comparer dans un diff
- Réutilisables par plusieurs agents
- Simples à tester et à faire évoluer

structure du projet

```bash
prompts/
  assistant.md
  expert/
    researcher.md
```

prompts/assistant.md

```markdown
# Assistant
You are a helpful, concise assistant. When answering:

- Be direct and use simple language
- Prefer bullet points over long paragraphs
- Ask one clarifying question if necessary before acting

Output format:
- Start with a one-sentence summary
- Then provide numbered steps if applicable
```

load_markdown.py

```python
from connectonion import Agent

agent = Agent(
    name="assistant",
    system_prompt="prompts/assistant.md",  # Recommended: Markdown file
    tools=[...]
)

print(agent.input("Summarize the key points of our meeting notes."))
```

Évitez de placer de longs prompts directement dans le code. Les diffs deviennent illisibles et la collaboration se complique. Préférez des fichiers `.md` et référencez-les depuis votre agent.

## Démarrage rapide

ConnectOnion propose trois façons de fournir un prompt système. Nous recommandons les fichiers Markdown.

1

#### Fichier Markdown (recommandé)

Rangez les prompts dans prompts/*.md et référencez-les par leur chemin. Idéal pour la collaboration, la relecture et la réutilisation.

2

#### Objet Path

Utilisez pathlib.Path quand vous devez vérifier explicitement que le fichier existe.

3

#### Chaîne directe (pour une démo rapide)

Acceptable pour de petites démos ou des notebooks, mais gardez les prompts de production dans des fichiers Markdown.

quick_start.py

```python
from connectonion import Agent

# Method 1 (Recommended): Load from Markdown file
agent = Agent(
    name="expert",
    system_prompt="prompts/expert.md",  # Versioned prompt content
    tools=[...]
)

# Method 2: Path object
from pathlib import Path
agent = Agent(
    name="specialist",
    system_prompt=Path("prompts/specialist.txt"),
    tools=[...]
)
```

## Contrôle des itérations (max_iterations)

Vous pouvez fixer une limite d’itérations par défaut pour l’agent, et la changer pour des tâches précises.

iterations.py

```python
from connectonion import Agent

# Set a global limit for this agent
agent = Agent(
    name="helper",
    system_prompt="You are precise and concise.",
    tools=[...],
    max_iterations=15  # default limit for this agent
)

# For one-off complex tasks, override per call
result = agent.input(
    "Plan a 3-step workflow using the available tools",
    max_iterations=25
)
```

## Formats de fichiers pris en charge

- **.md** : Markdown — prompts structurés et lisibles
- **.yaml** : YAML — données structurées avec métadonnées
- **.json** : JSON — lisible par une machine, avec schémas
- **.txt** : texte brut — prompts texte simples
- **(aucune)** : sans extension — tout fichier texte convient

## Et ensuite

### Exemples de prompts

Découvrez des exemples de prompts concrets pour différents rôles et domaines.

### Exemples

Parcourez des exemples de prompts concrets pour différents rôles et domaines.
