---
title: "system_reminder : guider un agent par des rappels | ConnectOnion"
description: "Injectez des consignes contextuelles dans les résultats d’outils. Apprenez à utiliser system_reminder dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "system_reminder"
lead: "Injecte des consignes contextuelles dans les résultats d’outils"
source: "052741f173b3"
anchors: ["what-it-does","example-after-writing-code","quick-start","how-it-works","reminder-categories","reminder-file-format","frontmatter-fields","customizing","design-principles","gentle-not-forceful","contextual-not-spammy","events-used","source"]
---

## Ce que fait ce plugin

Le plugin `system_reminder` injecte des consignes contextuelles dans les résultats d’outils pour orienter le comportement de l’agent, sans appel d’API supplémentaire.

### Exemple : après avoir écrit du code

```text
write_file("app.py", code)
    ↓
Result: "File written successfully"
    ↓
With system reminder: "File written successfully

    <system-reminder>
    Consider running tests to verify your changes.
    This is a gentle reminder - ignore if not applicable.
    </system-reminder>"
```

## Démarrage rapide

```python
from connectonion import Agent
from connectonion.useful_plugins import system_reminder

agent = Agent("assistant", tools=[write_file], plugins=[system_reminder])
```

Vous voulez le personnaliser ? Lancez [`co copy system_reminder`](/cli) pour obtenir une copie modifiable avec les rappels intégrés.

## Fonctionnement

```
┌─────────────────────────────────────────────┐
│          SYSTEM REMINDER FLOW                │
├─────────────────────────────────────────────┤
│                                             │
│  1. Tool executes (e.g., write_file)        │
│                 ↓                           │
│  2. after_each_tool event fires             │
│                 ↓                           │
│  3. Plugin checks triggers:                 │
│     - tool name matches?                    │
│     - path pattern matches?                 │
│                 ↓                           │
│  4. If match: append system reminder        │
│                 ↓                           │
│  5. LLM sees result + system reminder       │
│                                             │
└─────────────────────────────────────────────┘
```

## Catégories de rappels

D’après les patterns de Claude Code, les rappels système se répartissent en cinq catégories :

| Catégorie | But | Exemple |
| --- | --- | --- |
| Incitations de workflow | Suggérer en douceur de bonnes pratiques | "Consider running tests" |
| Notifications d’état | Informer d’un changement d’état | "You exited plan mode" |
| Événements externes | Réagir à des changements externes | "File was modified by linter" |
| Prochaines étapes | Guider vers la suite | "Verify your implementation" |
| Injection de contexte | Fournir des informations utiles | "This file contains secrets" |

## Format d’un fichier de rappel

Chaque rappel système est un fichier Markdown avec un frontmatter YAML :

```markdown
---
name: test-reminder
triggers:
  - tool: write_file
    path_pattern: "*.py"
---

<system-reminder>
Consider running tests to verify your changes.
This is a gentle reminder - ignore if not applicable.
</system-reminder>
```

### Champs du frontmatter

| Champ | Obligatoire | Description |
| --- | --- | --- |
| `name` | Oui | Identifiant unique |
| `triggers` | Oui | Liste des conditions de déclenchement |
| `triggers[].tool` | Non | Nom de l’outil visé |
| `triggers[].path_pattern` | Non | Un ou plusieurs motifs glob pour les chemins de fichiers |
| `triggers[].command_pattern` | Non | Un ou plusieurs motifs glob pour les commandes |

## Personnaliser

Copiez le plugin et les rappels intégrés dans votre projet :

```bash
co copy system_reminder
```

```text
✓ Copied: ./plugins/system_reminder.py
✓ Copied: ./prompts/system-reminders/
```

Cela crée :

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

Importez-le ensuite depuis votre copie locale et ajoutez de nouveaux rappels :

```python
from plugins.system_reminder import system_reminder
agent = Agent("assistant", plugins=[system_reminder])
```

## Principes de conception

### Suggérer, pas imposer

- ✓ « Pensez à lancer les tests »
- ✗ « Vous DEVEZ lancer les tests maintenant »

### Contextuel, pas envahissant

Ne se déclenche que lorsque c’est pertinent, pas après chaque appel d’outil

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `after_each_tool` | inject_reminder | Ajouter le rappel correspondant au résultat de l’outil |

## Code source

`connectonion/useful_plugins/system_reminder.py`

```python
# The plugin is just a list of event handlers
system_reminder = [inject_reminder]
```
