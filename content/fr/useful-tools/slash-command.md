---
title: "Commandes slash en Markdown pour agents Python | ConnectOnion"
description: "Chargez des commandes personnalisées depuis des fichiers Markdown avec SlashCommand et mettez des workflows réutilisables à la disposition de votre agent Python."
heading: "SlashCommand"
lead: "Chargez et exécutez des commandes personnalisées depuis des fichiers Markdown."
source: "3dbf8a46a52a"
anchors: ["usage","quick-start","command-file-format","yaml-frontmatter","tool-filtering","locations","api","customizing"]
---

## Utilisation

Option 1 : importer directement

```python
from connectonion import SlashCommand

cmd = SlashCommand.load("today")
```

Option 2 : copier et personnaliser

```bash
co copy slash_command
```

```python
from tools.slash_command import SlashCommand  # Your local copy
```

## Démarrage rapide

```python
from connectonion import SlashCommand

# Load command
cmd = SlashCommand.load("today")

# Get prompt
prompt = cmd.prompt

# List all commands
commands = SlashCommand.list_all()
```

Vous voulez le personnaliser ? Lancez [`co copy slash_command`](/cli) pour obtenir une copie modifiable.

## Format d’un fichier de commande

Créez `.co/commands/today.md` :

```markdown
---
name: today
description: Daily email briefing
tools:
  - Gmail.search_emails
  - WebFetch
---
Summarize my important emails from today.
Focus on:
- Urgent requests
- Meeting invites
- Follow-ups needed
```

## Frontmatter YAML

| Champ | Obligatoire | Description |
| --- | --- | --- |
| name | Oui | Nom de la commande |
| description | Oui | Courte description |
| tools | Non | Outils autorisés (tous si le champ est omis) |

## Filtrer les outils

Limitez les outils que la commande peut utiliser :

```yaml
tools:
  - Gmail.search_emails    # Specific method
  - WebFetch               # Whole class
  - my_function            # Standalone function
```

## Emplacements

Les commandes sont chargées depuis :

1. `.co/commands/*.md` (commandes de l’utilisateur - prioritaires)
2. `commands/*.md` (commandes intégrées)

## API

```python
# Load single command
cmd = SlashCommand.load("today")
cmd.name          # "today"
cmd.description   # "Daily email briefing"
cmd.prompt        # "Summarize my important..."
cmd.tools         # ["Gmail.search_emails", "WebFetch"]

# Filter tools for command
filtered = cmd.filter_tools(all_tools)

# List all available commands (returns Dict[str, SlashCommand])
commands = SlashCommand.list_all()
for cmd in commands.values():
    print(f"/{cmd.name} - {cmd.description}")
```

## Personnaliser

Besoin de modifier le comportement de SlashCommand ? Copiez le code source dans votre projet :

```bash
co copy slash_command
```

Importez-le ensuite depuis votre copie locale :

```python
# from connectonion import SlashCommand  # Before
from tools.slash_command import SlashCommand  # After - customize freely!
```
