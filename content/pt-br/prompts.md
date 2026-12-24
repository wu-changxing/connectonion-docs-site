---
title: "Prompts de sistema para agentes de IA | ConnectOnion"
description: "Defina a personalidade, o comportamento e a forma de trabalhar do seu agente. Aprenda a usar prompts de sistema no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "Prompts de sistema"
source: "4e09fb650969"
anchors: ["recommended-keep-prompts-in-markdown-files","quick-start","markdown-filerecommended","path-object","direct-stringfor-quick-demos","iteration-control-maxiterations","supported-file-formats","whats-next","prompt-examples","examples"]
---

Defina a personalidade, o comportamento e a forma de trabalhar do seu agente.

## Recomendado: mantenha os prompts em arquivos Markdown

Guarde os prompts em arquivos `.md` versionados. Assim o código fica limpo, é fácil editar e revisar, e tudo funciona em várias ferramentas.

- Legíveis e bons de comparar em diffs
- Reutilizáveis em vários agentes
- Simples de testar e ajustar

estrutura do projeto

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

Evite colocar strings longas de prompt direto no código. Isso polui os diffs e dificulta a colaboração. Prefira arquivos `.md` e faça referência a eles no seu agente.

## Início rápido

O ConnectOnion oferece três formas de fornecer prompts de sistema. Recomendamos arquivos Markdown.

1

#### Arquivo Markdown (recomendado)

Guarde os prompts em prompts/*.md e faça referência pelo caminho. Melhor para colaboração, revisões e reutilização.

2

#### Objeto Path

Use pathlib.Path quando precisar verificar explicitamente se o arquivo existe.

3

#### String direta (para demonstrações rápidas)

Aceitável em demonstrações pequenas ou notebooks, mas mantenha os prompts de produção em arquivos Markdown.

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

## Controle de iterações (max_iterations)

Você pode definir um limite padrão de iterações no agente e ainda assim alterá-lo em tarefas específicas.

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

## Formatos de arquivo aceitos

- **.md**: Markdown: prompts estruturados e fáceis de ler
- **.yaml**: YAML: dados estruturados com metadados
- **.json**: JSON: legível por máquina, com esquemas
- **.txt**: Texto simples: prompts de texto simples
- **(nenhuma)**: Sem extensão: qualquer arquivo de texto funciona

## Próximos passos

### Exemplos de prompts

Explore exemplos reais de prompts para diferentes funções e áreas.

### Exemplos

Veja exemplos reais de prompts para diferentes funções e áreas.
