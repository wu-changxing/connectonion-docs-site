---
title: "Sistema de plugins para agentes de IA | ConnectOnion"
description: "Os plugins do ConnectOnion são listas de manipuladores de eventos que ampliam o comportamento do agente. Use os integrados ou escreva os seus. Adicione com plugins=[skills, tool_approval]. Disparam em 12 hooks do ciclo de vida."
heading: "Plugins"
lead: "Plugins são manipuladores de eventos reutilizáveis. Empacote funcionalidades e use-as em vários agentes."
source: "6b5191092080"
anchors: ["quick-start","what-is-a-plugin","plugin-vs-onevents","built-in-plugins","writing-custom-plugins","reusing-plugins","next-steps","events","llmdo","examples"]
---

## Início rápido

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act

agent = Agent("assistant", tools=[search], plugins=[re_act])
agent.input("Search for Python")
# 💭 Planning: Will search for Python info first.
# ... tool executes ...
# 🤔 Reflecting: Found Python basics, task complete.
```

## O que é um plugin?

Um plugin é uma lista de manipuladores de eventos:

```python
from connectonion import after_user_input, after_tools

# Define handlers
def plan(agent):
    print("Planning...")

def reflect(agent):
    print("Reflecting...")

# Plugin = list of event handlers
re_act = [after_user_input(plan), after_tools(reflect)]

# Use it
agent = Agent("assistant", tools=[search], plugins=[re_act])
```

## Plugin ou on_events

```python
# on_events: one list (custom for this agent)
agent = Agent("a", on_events=[after_llm(handler)])

# plugins: list of lists (reusable across agents)
agent = Agent("a", plugins=[re_act, logger])
```

## Plugins integrados

| Plugin | Finalidade | Docs |
| --- | --- | --- |
| re_act | Planejamento + reflexão (padrão ReAct) | [docs](/useful-plugins/re-act) |
| auto_compact | Comprime o contexto automaticamente em 90%, para não atingir o limite de tokens | [docs](/useful-plugins/auto-compact) |
| subagents | Carrega subagentes de arquivos AGENT.md pela ferramenta task() | [docs](/useful-plugins/subagents) |
| ulw | Ultra Light Work: modo autônomo pela interface web | [docs](/useful-plugins/ulw) |
| ui_stream | Envia eventos de conclusão à interface por streaming via WebSocket | [docs](/useful-plugins/ui-stream) |
| tool_approval | Exige a aprovação do usuário antes de cada chamada de ferramenta | [docs](/useful-plugins/tool-approval) |
| shell_approval | Pede aprovação de comandos de shell antes da execução | [docs](/useful-plugins/shell-approval) |
| prefer_write_tool | Incentiva o agente a usar FileTools.write() em vez do bash | [docs](/useful-plugins/prefer-write-tool) |
| system_reminder | Injeta lembretes do sistema no contexto do LLM | [docs](/useful-plugins/system-reminder) |
| image_result_formatter | Formata imagens para modelos de visão | [docs](/useful-plugins/image-result-formatter) |
| eval | Avaliação de tarefas para depuração | [docs](/useful-plugins/eval) |

```python
from connectonion.useful_plugins import re_act, eval, image_result_formatter, shell_approval

# Combine plugins
agent = Agent("assistant", plugins=[re_act, image_result_formatter])
```

## Escrever plugins personalizados

Exemplo simples: registrar no log cada execução de ferramenta:

```python
from connectonion import Agent, after_each_tool

def log_tool(agent):
    trace = agent.current_session['trace'][-1]
    print(f"✓ {trace['tool_name']} completed")

# Plugin = list of handlers
logger = [after_each_tool(log_tool)]

# Use it
agent = Agent("assistant", tools=[search], plugins=[logger])
```

Para plugins mais complexos, veja em [Eventos](/on_events) os hooks de eventos disponíveis.

## Reutilizar plugins

```python
# Define once
logger = [after_each_tool(log_tool)]

# Use across agents
researcher = Agent("researcher", tools=[search], plugins=[logger])
writer = Agent("writer", tools=[generate], plugins=[logger])
```

## Próximos passos

### Eventos

Hooks de eventos disponíveis

### llm_do

Use um LLM nos manipuladores

### Exemplos

Mais exemplos
