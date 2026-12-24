---
title: "Comandos con barra en Markdown para agentes | ConnectOnion"
description: "Carga comandos propios desde archivos Markdown con SlashCommand y ofrece flujos de trabajo reutilizables a tu agente en Python."
heading: "SlashCommand"
lead: "Carga y ejecuta comandos propios desde archivos Markdown."
source: "3dbf8a46a52a"
anchors: ["usage","quick-start","command-file-format","yaml-frontmatter","tool-filtering","locations","api","customizing"]
---

## Uso

Opción 1: importar directamente

```python
from connectonion import SlashCommand

cmd = SlashCommand.load("today")
```

Opción 2: copiar y personalizar

```bash
co copy slash_command
```

```python
from tools.slash_command import SlashCommand  # Your local copy
```

## Inicio rápido

```python
from connectonion import SlashCommand

# Load command
cmd = SlashCommand.load("today")

# Get prompt
prompt = cmd.prompt

# List all commands
commands = SlashCommand.list_all()
```

¿Quieres personalizarlo? Ejecuta [`co copy slash_command`](/cli) para obtener una copia editable.

## Formato del archivo de comando

Crea `.co/commands/today.md`:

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

| Campo | Obligatorio | Descripción |
| --- | --- | --- |
| name | Sí | Nombre del comando |
| description | Sí | Descripción breve |
| tools | No | Herramientas permitidas (todas si se omite) |

## Filtrar herramientas

Limita qué herramientas puede usar el comando:

```yaml
tools:
  - Gmail.search_emails    # Specific method
  - WebFetch               # Whole class
  - my_function            # Standalone function
```

## Ubicaciones

Los comandos se cargan desde:

1. `.co/commands/*.md` (comandos del usuario, con prioridad)
2. `commands/*.md` (comandos integrados)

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

## Personalización

¿Necesitas modificar el comportamiento de SlashCommand? Copia el código fuente en tu proyecto:

```bash
co copy slash_command
```

Después impórtalo desde tu copia local:

```python
# from connectonion import SlashCommand  # Before
from tools.slash_command import SlashCommand  # After - customize freely!
```
