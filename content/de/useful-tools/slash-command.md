---
title: "Slash-Befehle aus Markdown in Python-Agenten | ConnectOnion"
description: "Lade mit SlashCommand eigene Befehle aus Markdown-Dateien und gib deinem Python-Agenten wiederverwendbare Abläufe."
heading: "SlashCommand"
lead: "Eigene Befehle aus Markdown-Dateien laden und ausführen."
source: "3dbf8a46a52a"
anchors: ["usage","quick-start","command-file-format","yaml-frontmatter","tool-filtering","locations","api","customizing"]
---

## Verwendung

Möglichkeit 1: direkt importieren

```python
from connectonion import SlashCommand

cmd = SlashCommand.load("today")
```

Möglichkeit 2: kopieren und anpassen

```bash
co copy slash_command
```

```python
from tools.slash_command import SlashCommand  # Your local copy
```

## Schnellstart

```python
from connectonion import SlashCommand

# Load command
cmd = SlashCommand.load("today")

# Get prompt
prompt = cmd.prompt

# List all commands
commands = SlashCommand.list_all()
```

Du willst es anpassen? Mit [`co copy slash_command`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## Format der Befehlsdatei

Leg `.co/commands/today.md` an:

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

## YAML-Frontmatter

| Feld | Erforderlich | Beschreibung |
| --- | --- | --- |
| name | Ja | Name des Befehls |
| description | Ja | Kurze Beschreibung |
| tools | Nein | Erlaubte Tools (alle, wenn weggelassen) |

## Tools einschränken

Lege fest, welche Tools der Befehl nutzen darf:

```yaml
tools:
  - Gmail.search_emails    # Specific method
  - WebFetch               # Whole class
  - my_function            # Standalone function
```

## Speicherorte

Befehle werden von hier geladen:

1. `.co/commands/*.md` (Befehle des Nutzers, haben Vorrang)
2. `commands/*.md` (eingebaute Befehle)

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

## Anpassen

Du musst das Verhalten von SlashCommand ändern? Kopiere den Quellcode in dein Projekt:

```bash
co copy slash_command
```

Importiere dann aus deiner lokalen Kopie:

```python
# from connectonion import SlashCommand  # Before
from tools.slash_command import SlashCommand  # After - customize freely!
```
