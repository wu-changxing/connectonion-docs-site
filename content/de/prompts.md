---
title: "System-Prompts für KI-Agenten schreiben | ConnectOnion"
description: "Lege Persönlichkeit, Verhalten und Arbeitsweise deines Agenten fest. So nutzt du System-Prompts in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "System-Prompts"
source: "4e09fb650969"
anchors: ["recommended-keep-prompts-in-markdown-files","quick-start","markdown-filerecommended","path-object","direct-stringfor-quick-demos","iteration-control-maxiterations","supported-file-formats","whats-next","prompt-examples","examples"]
---

Lege Persönlichkeit, Verhalten und Arbeitsweise deines Agenten fest.

## Empfohlen: Prompts in Markdown-Dateien ablegen

Speichere Prompts in versionierten `.md`-Dateien. Der Code bleibt sauber, Änderungen und Reviews sind einfach, und es funktioniert mit allen Werkzeugen.

- Gut lesbar und angenehm im Diff
- In mehreren Agenten wiederverwendbar
- Einfach zu testen und zu verbessern

Projektstruktur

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

Bau große Prompt-Strings nicht direkt in den Code ein. Das macht Diffs unübersichtlich und erschwert die Zusammenarbeit. Nimm besser `.md`-Dateien und verweise in deinem Agenten darauf.

## Schnellstart

ConnectOnion bietet drei Wege, einen System-Prompt anzugeben. Wir empfehlen Markdown-Dateien.

1

#### Markdown-Datei (empfohlen)

Speichere Prompts in prompts/*.md und gib den Pfad an. Am besten für Zusammenarbeit, Reviews und Wiederverwendung.

2

#### Path-Objekt

Nimm pathlib.Path, wenn du ausdrücklich prüfen willst, ob die Datei existiert.

3

#### Direkter String (für schnelle Demos)

In Ordnung für kleine Demos oder Notebooks. Prompts für die Produktion gehören in Markdown-Dateien.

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

## Iterationen steuern (max_iterations)

Du kannst für den Agenten ein Standardlimit für Iterationen festlegen und es für einzelne Aufgaben trotzdem überschreiben.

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

## Unterstützte Dateiformate

- **.md**: Markdown: gut lesbare, gegliederte Prompts
- **.yaml**: YAML: strukturierte Daten mit Metadaten
- **.json**: JSON: maschinenlesbar mit Schemas
- **.txt**: Reiner Text: einfache Text-Prompts
- **(ohne)**: Keine Endung: jede Textdatei funktioniert

## Wie es weitergeht

### Prompt-Beispiele

Sieh dir Prompts aus der Praxis für verschiedene Rollen und Fachgebiete an.

### Beispiele

Stöbere in Prompt-Beispielen aus der Praxis für verschiedene Rollen und Fachgebiete.
