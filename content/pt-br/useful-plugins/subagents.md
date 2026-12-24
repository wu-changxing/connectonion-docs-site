---
title: "Plugin subagents: subagentes especializados | ConnectOnion"
description: "Crie subagentes especializados para tarefas específicas. Delegue trabalho a agentes focados, com ferramentas, modelo e prompt de sistema próprios."
heading: "subagents"
lead: "Crie subagentes especializados para tarefas específicas. Delegue trabalho a agentes focados, com ferramentas, modelo e prompt de sistema próprios."
source: "d692a5758387"
anchors: ["quick-start","agentmd-format","agent-discovery","events-used"]
---

O agente principal chama `task(prompt, agent_type)` → o subagente roda e devolve o resultado. Já vem com agentes integrados.

## Início rápido

```python
from connectonion import Agent
from connectonion.useful_plugins import subagents

agent = Agent("main", plugins=[subagents], model="co/gemini-3.7-flash")

# The agent can now delegate to sub-agents
agent.input("explore the codebase and explain the architecture")
```

```text
[agent] Delegating to explore sub-agent...
[sub-explore] Reading project structure...
[sub-explore] Found: agent.py, llm.py, tool_executor.py...

Architecture summary:
- agent.py: Main orchestrator with event system
- llm.py: Multi-provider LLM abstraction
- tool_executor.py: Tool execution with xray context
...
```

## Formato do AGENT.md

Crie um arquivo em `.co/agents/name/AGENT.md`:

```yaml
---
name: reviewer
description: Code reviewer that checks for bugs and style issues
model: co/claude-opus-4-5
max_iterations: 10
tools:
  - glob
  - grep
  - read_file
---

You are a code reviewer. Find bugs, style issues, and improvements.
Return a structured report with findings and line numbers.
```

| Campo | Obrigatório | Descrição |
| --- | --- | --- |
| name | sim | Identificador do agente (usado nas chamadas de task()) |
| description | sim | Mostrada ao agente principal na hora de escolher o subagente |
| model | não | Padrão: co/gemini-3.7-flash |
| max_iterations | não | Padrão: 10 |
| tools | não | Lista de nomes de ferramentas para o subagente |

Nomes de ferramentas disponíveis:

glob, grep, read_file, edit, multi_edit, write, bash, WebFetch, Memory, Browser

## Descoberta de agentes

Os agentes são descobertos por ordem de prioridade:

```bash
.co/agents/{name}/AGENT.md      # Project-level (highest priority)
~/.co/agents/{name}/AGENT.md    # User-level
builtin/{name}/AGENT.md         # Built-in agents (lowest priority)
```

Os agentes do projeto substituem os integrados. Os agentes integrados vêm com o `co ai` para tarefas comuns, como explorar o código e planejar.

## Eventos usados

| Evento | Manipulador | Finalidade |
| --- | --- | --- |
| `on_agent_ready` | initialize_subagents | Descobrir os agentes e registrar a ferramenta task() |
