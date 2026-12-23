---
title: "Plugins intégrés pour agents IA | ConnectOnion"
description: "Les plugins intégrés de ConnectOnion : skills (commandes slash), tool_approval (interface web), re_act (raisonnement ReAct), eval, subagents, auto_compact et d’autres. Ajoutez-les à tout agent avec plugins=[...]."
heading: "Plugins utiles"
lead: "Des plugins prêts à l’emploi dans connectonion.useful_plugins"
source: "e5508367716c"
anchors: ["what-is-a-plugin","react-pattern","task-evaluation","image-result-formatter","gmail-plugin","calendar-plugin","shell-approval","watch-events","system-reminder","combining-plugins","customizing-plugins","build-your-own-plugin"]
---

## Qu’est-ce qu’un plugin ?

Un plugin est une liste réutilisable de gestionnaires d’événements. Utilisez `plugins=[...]` pour ajouter des fonctionnalités toutes prêtes à n’importe quel agent.

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, image_result_formatter

# Combine multiple plugins
agent = Agent(
    "assistant",
    tools=[search, screenshot],
    plugins=[re_act, image_result_formatter]
)
```

Apprenez à créer vos propres plugins dans la [documentation du système de plugins](/plugin).

### Pattern ReAct

`re_act`

Accuse réception de la demande de l’utilisateur avant d’agir, puis réfléchit à ce qui a été appris après chaque série d’appels d’outils

Quand votre agent doit raisonner étape par étape avant d’agir. Améliore la précision sur les tâches en plusieurs étapes.

- sans configuration
- after_user_input (accusé de réception)
- after_tools (réflexion)

### Évaluation de tâche

`eval`

Génère un résultat attendu avant l’exécution de la tâche, puis fait juger par un LLM si l’agent l’a vraiment atteint

Quand vous voulez une note réussite/échec automatique qui dit si votre agent a correctement accompli la tâche.

- sans configuration
- after_user_input (generate_expected)
- on_complete (evaluate_completion)

### Mise en forme des images

`image_result_formatter`

Met automatiquement en forme les images base64 des résultats d’outils pour les modèles de vision (GPT-4o, etc.)

Quand un outil renvoie une capture d’écran ou une image et que vous voulez que le modèle de vision la voie vraiment.

sans configuration after_tools

### Plugin Gmail

`gmail_plugin`

Des gestionnaires d’événements préconfigurés pour les workflows avec Gmail

Quand vous créez un assistant e-mail. Gère d’emblée la lecture, la réponse et les libellés.

- nécessite une connexion Gmail
- before_each_tool (approbation)
- after_each_tool (synchronisation CRM)

### Plugin calendrier

`calendar_plugin`

Des gestionnaires d’événements préconfigurés pour les workflows de gestion de calendrier

Quand vous créez un assistant de planification. Gère la création d’événements et la vérification des disponibilités.

nécessite une connexion Google before_each_tool

### Approbation du shell

`shell_approval`

Exige par sécurité une confirmation de l’utilisateur avant d’exécuter des commandes shell

Indispensable quand votre agent lance des commandes shell en production. Évite les opérations destructrices accidentelles.

sans configuration before_each_tool

### Suivi d’événements

`watch_events`

Ajoute à un Agent en cours d’exécution, entre deux itérations, les événements externes qu’il a pris en charge

Quand un Agent actif doit voir de nouvelles données d’événement avant la prochaine décision de son modèle.

- nécessite une source d’événements
- before_iteration
- after_iteration

### Rappel système

`system_reminder`

Injecte des consignes contextuelles dans les résultats d’outils pour orienter le comportement de l’agent

Quand l’agent répète la même erreur. Injectez un rappel correctif après chaque appel d’outil.

sans configuration after_each_tool

## Combiner des plugins

Les plugins se combinent pour obtenir des comportements d’agent puissants :

```python
from connectonion import Agent
from connectonion.useful_plugins import (
    re_act,              # Planning + Reflection
    image_result_formatter,  # Vision support
    shell_approval       # Safety for shell commands
)

agent = Agent(
    "devops_assistant",
    tools=[run_command, screenshot, analyze],
    plugins=[re_act, image_result_formatter, shell_approval]
)

# Now the agent will:
# 1. Plan before acting (re_act)
# 2. Format images for vision models (image_result_formatter)
# 3. Ask for approval before shell commands (shell_approval)
# 4. Reflect after tool execution (re_act)
```

## Personnaliser des plugins

Besoin de modifier un plugin intégré ? Copiez-le dans votre projet :

```bash
# Copy a plugin to your project
co copy re_act

# Copy multiple plugins
co copy re_act shell_approval eval
```

```text
✓ Copied: ./plugins/re_act.py
✓ Copied: ./plugins/shell_approval.py
✓ Copied: ./plugins/eval.py
```

Importez-le ensuite depuis votre copie locale et personnalisez-le :

```python
# Before (from package)
from connectonion.useful_plugins import re_act

# After (from your copy)
from plugins.re_act import re_act  # Customize freely!
```

Voir [co copy](/cli) pour tous les détails.

## Créez votre propre plugin

Apprenez à créer vos propres plugins avec le système d’événements

[Documentation du système de plugins](/plugin)
