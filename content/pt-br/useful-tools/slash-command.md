---
title: "SlashCommand: comandos de barra em Markdown | ConnectOnion"
description: "Carregue comandos personalizados de arquivos Markdown com SlashCommand e ofereça fluxos de trabalho reutilizáveis ao seu agente em Python."
heading: "SlashCommand"
lead: "Carregue e execute comandos personalizados a partir de arquivos Markdown."
source: "3dbf8a46a52a"
anchors: ["usage","quick-start","command-file-format","yaml-frontmatter","tool-filtering","locations","api","customizing"]
---

## Uso

Opção 1: importar diretamente

```python
from connectonion import SlashCommand

cmd = SlashCommand.load("today")
```

Opção 2: copiar e personalizar

```bash
co copy slash_command
```

```python
from tools.slash_command import SlashCommand  # Your local copy
```

## Início rápido

```python
from connectonion import SlashCommand

# Load command
cmd = SlashCommand.load("today")

# Get prompt
prompt = cmd.prompt

# List all commands
commands = SlashCommand.list_all()
```

Quer personalizar? Execute [`co copy slash_command`](/cli) para ter uma cópia editável.

## Formato do arquivo de comando

Crie `.co/commands/today.md`:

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

| Campo | Obrigatório | Descrição |
| --- | --- | --- |
| name | Sim | Nome do comando |
| description | Sim | Descrição curta |
| tools | Não | Ferramentas permitidas (todas, se omitido) |

## Filtro de ferramentas

Limite quais ferramentas o comando pode usar:

```yaml
tools:
  - Gmail.search_emails    # Specific method
  - WebFetch               # Whole class
  - my_function            # Standalone function
```

## Locais

Os comandos são carregados de:

1. `.co/commands/*.md` (comandos do usuário, com prioridade)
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

## Personalização

Precisa mudar o comportamento do SlashCommand? Copie o código-fonte para o seu projeto:

```bash
co copy slash_command
```

Depois importe da sua cópia local:

```python
# from connectonion import SlashCommand  # Before
from tools.slash_command import SlashCommand  # After - customize freely!
```
