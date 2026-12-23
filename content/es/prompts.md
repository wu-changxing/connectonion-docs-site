---
title: "Prompts de sistema para agentes de IA | ConnectOnion"
description: "Define la personalidad de tu agente, su comportamiento y su forma de abordar las tareas. Aprende a usar prompts de sistema en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "Prompts de sistema"
source: "4e09fb650969"
anchors: ["recommended-keep-prompts-in-markdown-files","quick-start","markdown-filerecommended","path-object","direct-stringfor-quick-demos","iteration-control-maxiterations","supported-file-formats","whats-next","prompt-examples","examples"]
---

Define la personalidad de tu agente, su comportamiento y su forma de abordar las tareas.

## Recomendado: guarda los prompts en archivos Markdown

Guarda los prompts en archivos `.md` con control de versiones. Así el código queda limpio, es fácil editarlos y revisarlos, y funcionan con distintas herramientas.

- Legibles y con diffs claros
- Reutilizables en varios agentes
- Fáciles de probar e iterar

estructura del proyecto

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

Evita incrustar prompts largos directamente en el código. Ensucian los diffs y complican la colaboración. Es mejor usar archivos `.md` y hacer referencia a ellos desde tu agente.

## Inicio rápido

ConnectOnion ofrece tres formas de proporcionar prompts de sistema. Recomendamos los archivos Markdown.

1

#### Archivo Markdown (recomendado)

Guarda los prompts en prompts/*.md y haz referencia a ellos por su ruta. Lo mejor para colaborar, revisar y reutilizar.

2

#### Objeto Path

Usa pathlib.Path cuando necesites comprobar de forma explícita que el archivo existe.

3

#### Cadena directa (para demos rápidas)

Aceptable en demos pequeñas o notebooks, pero guarda los prompts de producción en archivos Markdown.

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

## Control de iteraciones (max_iterations)

Puedes fijar un límite de iteraciones predeterminado en el agente y cambiarlo para tareas concretas.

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

## Formatos de archivo admitidos

- **.md**: Markdown: prompts estructurados y legibles
- **.yaml**: YAML: datos estructurados con metadatos
- **.json**: JSON: legible por máquinas, con esquemas
- **.txt**: Texto sin formato: prompts de texto sencillos
- **(ninguna)**: Sin extensión: sirve cualquier archivo de texto

## Qué sigue

### Ejemplos de prompts

Explora ejemplos reales de prompts para distintos roles y ámbitos.

### Ejemplos

Consulta ejemplos reales de prompts para distintos roles y ámbitos.
