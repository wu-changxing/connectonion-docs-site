---
title: "Classe Agent em Python: referência da API | ConnectOnion"
description: "Referência da classe Agent do ConnectOnion para criar agentes de IA em Python: passe funções comuns como ferramentas, configure prompts, modelos, plugins e 12 hooks de eventos e execute tarefas com agent.input()."
heading: "Agent"
lead: "O coração do ConnectOnion. Dê ferramentas a ele e ele resolve o resto."
source: "46906f9459cf"
anchors: ["quick-start","api-overview","creating-an-agent","using-your-agent","managing-tools","conversations-state","attributes-you-can-access","max-iterations","what-are-iterations","the-basics-90-of-cases","when-you-need-more-power","quick-override-for-one-task","when-to-adjust-maxiterations","best-practices","complete-docs","agents","system-prompts","tools","models","llm-function","event-system","plugin-system","examples","browser-agent","oo-chat","philosophy","simple-case","complex-case"]
---

## Início rápido (60 segundos)

```python
from connectonion import Agent

# Define what your agent can do
def calculate(expression: str) -> str:
    """Do math calculations."""
    return str(eval(expression))

# Create agent
agent = Agent("math_bot", tools=[calculate])

# Use it
result = agent.input("What is 42 * 17?")
```

```text
To calculate 42 * 17, I'll use the calculator tool.
The result is 714.
```

É só isso. Seu primeiro agente de IA em 5 linhas.

## O que o Agent faz: visão geral da API

Depois desse exemplo simples, veja tudo o que um Agent pode fazer:

### Criar um agente

```python
Agent(
    name="my_bot",                        # Required: agent identifier
    tools=[func1, func2],                 # Optional: functions agent can call
    system_prompt="You are helpful",      # Optional: personality/behavior
    model="co/gemini-3.7-flash",          # Optional: LLM model (default: co/gemini-3.7-flash)
    max_iterations=100,                   # Optional: max tool calls per turn (default: 100)
    api_key="sk-...",                     # Optional: override env var
    llm=custom_llm,                       # Optional: custom LLM instance
    on_events=[after_llm(handler)],       # Optional: event hooks for this agent
    plugins=[re_act, logger],             # Optional: reusable event handler bundles
    quiet=False,                          # Optional: suppress console output
    log=True                              # Optional: logging config (bool or file path)
)
```

### Usar seu agente

```python
# Give it a task
result = agent.input("Do something")

# Execute a tool directly (for testing)
result = agent.execute_tool("tool_name", {"arg": "value"})
```

### Gerenciar ferramentas

```python
agent.add_tool(new_function)    # Add tools after creation
agent.remove_tool("name")       # Remove tools
agent.list_tools()              # See available tools
```

### Conversas e estado

```python
agent.input("What is 10 + 5?")     # Turn 1: "15"
agent.input("Multiply that by 2")  # Turn 2: "30" (remembers!)

agent.reset_conversation()         # Start fresh
session = agent.current_session    # Access internal state
```

### Atributos que você pode acessar

```python
agent.name                # str: Agent identifier
agent.tools               # ToolRegistry: All tools
agent.tools.names()       # list[str]: Tool names
agent.tools.get("name")   # Tool: Get by name
agent.system_prompt       # str: Personality
agent.current_session     # dict | None: Runtime state

# Token & cost tracking (after agent.input())
agent.context_percent     # float: Context window used (0-100)
agent.total_cost          # float: Total USD cost this session
agent.last_usage          # TokenUsage | None: Last call accounting

# Managed co/ models preserve the exact server-settled breakdown
agent.last_usage.input_tokens_uncached
agent.last_usage.cache_read_input_tokens
agent.last_usage.cache_write_input_tokens
agent.last_usage.cache_metadata_status
agent.last_usage.cost     # Final server cost, not a browser estimate
```

Essa é a API completa.

Agora vamos ver cada recurso em detalhe. Pule direto para a seção que interessar!

## max_iterations

**Em resumo:** o padrão é de 100 iterações (funciona para a maioria das tarefas!). Dá para personalizar por agente ou por tarefa.

### O que são iterações?

Pense nas iterações como "tentativas": quantas vezes seu agente pode usar ferramentas para concluir uma tarefa.

```python
# Your agent tries to complete the task
# Iteration 1: "I need to search for info" -> calls search tool
# Iteration 2: "Now I'll calculate something" -> calls calculate tool
# Iteration 3: "Let me save the result" -> calls save tool
# Done! Task completed in 3 iterations
```

### O básico (90% dos casos)

```python
from connectonion import Agent

# Default: 100 iterations (works for most tasks!)
agent = Agent("my_bot", tools=[search, calculate])

# That's it! Just use it:
result = agent.input("What's 2+2?")  # Uses 1 iteration
result = agent.input("Search for Python tutorials")  # Uses 1-2 iterations
```

### Quando você precisa de mais fôlego

```python
# Complex tasks need more iterations
research_agent = Agent(
    "researcher",
    tools=[search, analyze, summarize],
    max_iterations=25  # I need more attempts for complex research
)
```

### Ajuste rápido para uma única tarefa

```python
# Override max_iterations for a specific task
agent = Agent("assistant", tools=[search])  # Default: 100

# Most tasks use default
result = agent.input("Simple question")

# But this one needs more
result = agent.input(
    "Complex multi-step task",
    max_iterations=30  # Override just for this task
)
```

### Quando ajustar max_iterations

**Aumente quando:**

- Seu agente executa fluxos complexos, com várias etapas
- As tarefas exigem várias chamadas de ferramentas (pesquisa, análise etc.)
- Você vê "reached max iterations" nos logs

**Diminua quando:**

- O agente entra em loop sem necessidade (chama a mesma ferramenta várias vezes)
- Você quer que as falhas apareçam mais rápido ao depurar
- As tarefas são simples e deveriam terminar logo

### Boas práticas

- **Comece com o padrão (10)**: funciona para a maioria dos casos de uso
- **Acompanhe seus logs**: veja quantas iterações as tarefas realmente usam
- **Defina por agente** no caso de agentes especializados (pesquisador=25, calculadora=5)
- **Ajuste por tarefa** quando você souber que uma tarefa específica precisa de mais ou de menos

## Documentação completa

Esta página dá uma visão geral rápida da classe Agent. A documentação completa inclui:

- Criação de agentes
- Gerenciamento de ferramentas
- Conversas com vários turnos
- Controle de iterações
- Padrões comuns
- Estratégias de teste

Use o botão "Copiar" acima para obter a documentação completa em Markdown, com todos os detalhes, exemplos e padrões.

## Agentes

Tudo o que a classe Agent pode fazer, em profundidade.

### Prompts de sistema

Dê ao seu agente uma personalidade e um comportamento

### Ferramentas

Crie funções que seu agente pode chamar

### Modelos

GPT-4o, Gemini, Claude e os modelos gerenciados co/

### Função LLM

Chame LLMs diretamente, sem o loop de um agente

### Sistema de eventos

Hooks no ciclo de vida do agente: antes e depois do LLM, das ferramentas e em erros

### Sistema de plugins

Pacotes reutilizáveis de manipuladores de eventos para seus agentes

## Exemplos do mundo real

Agentes de código aberto feitos com o ConnectOnion.

### browser-agent

Automação web com estado: navegue, capture a tela e extraia dados com o Playwright

github.com/openonion ↗

### oo-chat

Interface de chat de código aberto para agentes de IA, feita em React e que você pode hospedar por conta própria

github.com/openonion ↗

## Filosofia

"Mantenha simples o que é simples e torne possível o que é complicado"

### Caso simples

```
agent = Agent("bot", tools=[search])
agent.input("Find Python docs")
```

### Caso complexo

```
trust_agent = Agent("verifier", ...)

agent = Agent(
    name="production",
    llm=custom_llm,
    tools=[deploy, rollback],
    system_prompt=Path("ops.md"),
    max_iterations=30,
    log="/var/log/production.log"
)

# Trust is configured when hosting, not on the Agent itself
host(lambda: agent, trust=trust_agent)
```

Os dois são válidos. Comece simples e só acrescente complexidade quando precisar.

ConnectOnion: agente de IA = prompt + função

É só isso. Esse é o framework. Agora vá criar algo útil.
