---
title: "Depurar agentes de IA com @xray | ConnectOnion"
description: "O decorador @xray do ConnectOnion injeta contexto de execução nas ferramentas para depuração. Acesse xray.agent, xray.task, xray.messages e xray.iteration dentro de qualquer ferramenta. Use xray.trace() para visualizar a execução do agente."
heading: "Depuração com @xray"
lead: "Veja o que seu agente de IA está pensando. Adicione um decorador e ganhe superpoderes de depuração."
source: "7a45ede3f327"
anchors: ["how-xray-works","examples","basic-usage","execution-trace","ide-debug","what-you-can-access","xray-context-object","xrayagent","xraytask","xraymessages","xrayiteration","xrayprevioustools","xraytrace","practical-use-cases","understand-context","adaptive-behavior","debug-complex-flows","pro-tips","development-only","combine-with-ide","use-trace","check-context","ready-to-debug-like-a-pro"]
---

### Como o @xray funciona

- Sua função
- Decorador @xray
- Contexto do agente
- Visibilidade total

## Exemplos

### Uso básico

Adicione o decorador @xray para ver dentro da mente do agente. Acesse o nome do agente, a tarefa e a contagem de iterações.

```python
from connectonion import xray

@xray
def my_tool(text: str) -> str:
    """Process some text."""

    # Now you can see inside the agent's mind!
    print(xray.agent.name)    # "my_assistant"
    print(xray.task)          # "Process this document"
    print(xray.iteration)     # 1, 2, 3...

    return f"Processed: {text}"
```

```text
my_assistant
Process this document
1

Processed: sample data
```

### Trace da execução

Chame xray.trace() para ver o fluxo completo de execução do seu agente. Perfeito para entender processos de várias etapas.

```python
@xray
def analyze_data(text: str) -> str:
    """Analyze data and show execution trace."""

    # Show what happened so far
    xray.trace()

    return "Analysis complete"
```

```text
Task: "Find Python tutorials and summarize them"

[1] • 89ms • search_database(query="Python tutorials")
    IN  → query: "Python tutorials"
    OUT ← "Found 5 results for Python tutorials"

[2] • 234ms • summarize_text(text="Found 5 results...", max_words=50)
    IN  → text: "Found 5 results..."
          max_words: 50
    OUT ← "5 Python tutorials found covering basics to advanced topics"

Total: 323ms • 2 steps • 1 iteration

Analysis complete
```

### Depuração no IDE

Defina pontos de interrupção no seu IDE e inspecione o contexto do xray. Acesse o estado completo do agente, incluindo mensagens e chamadas de ferramentas anteriores.

```python
@xray
def analyze_sentiment(text: str) -> str:
    # Set breakpoint on next line
    sentiment = "positive"  # When stopped here in debugger:
                           # >>> xray
                           # <XrayContext active>
                           #   agent: 'my_bot'
                           #   task: 'How do people feel about Python?'

    return sentiment
```

```text
🔴 Breakpoint hit at line 3

>>> xray
<XrayContext active>
  agent: 'my_bot'
  task: 'How do people feel about Python?'

>>> xray.messages
[{'role': 'user', 'content': 'How do people feel about Python?'}, ...]

>>> xray.previous_tools
['search_web', 'analyze_results']

positive
```

## O que você pode acessar

### Objeto de contexto xray

- **xray.agent**: Instância do agente
- **xray.task**: Pedido do usuário
- **xray.messages**: Histórico do chat

### xray.agent

A instância de Agent que está chamando esta ferramenta

### xray.task

Pedido original do usuário

### xray.messages

Histórico completo da conversa

### xray.iteration

Em que rodada de chamadas de ferramentas está (1-10)

### xray.previous_tools

Ferramentas chamadas antes desta

### xray.trace()

Trace visual da execução

## Casos de uso práticos

### Entender o contexto

Veja por que uma ferramenta foi chamada e o que levou a isso

```python
@xray
def emergency_shutdown():
    print(f"Shutdown: {xray.task}")
    print(f"After: {xray.previous_tools}")

    if xray.iteration == 1:
        return "Try restarting first"

    return "System shutdown complete"
```

```text
Shutdown: Server is not responding, please help
After: ['check_server_status', 'restart_service']

System shutdown complete
```

### Comportamento adaptável

Mude o comportamento da ferramenta conforme o contexto de execução

```python
@xray
def fetch_data(source: str) -> str:
    # Use cache on repeated calls
    if "fetch_data" in xray.previous_tools:
        return "Using cached data"

    # Fresh fetch on first call
    return f"Fresh data from {source}"
```

```text
# First call:
Fresh data from database

# Second call (same agent session):
Using cached data
```

### Depurar fluxos complexos

Tenha visibilidade total dos processos de várias etapas do agente

```python
@xray
def process_order(order_id: str) -> str:
    if xray.agent:
        print(f"Agent: {xray.agent.name}")
        print(f"Request: {xray.task}")
        print(f"Messages: {len(xray.messages)}")

    return f"Order {order_id} processed"
```

```text
Agent: sales_assistant
Request: Process order ABC123 for customer
Messages: 5

Order ABC123 processed
```

## Dicas

#### Só em desenvolvimento

Remova o @xray em produção para ter o melhor desempenho

#### Combine com o IDE

Defina pontos de interrupção para depurar de forma interativa

#### Use trace()

Chame xray.trace() depois das execuções para ver o fluxo completo

#### Verifique o contexto

Confirme sempre que xray.agent existe antes de usá-lo

## Tudo pronto para depurar como profissional?
