---
title: "Sistema de eventos para agentes em Python | ConnectOnion"
description: "O ConnectOnion tem 12 hooks de eventos do ciclo de vida: after_user_input, before_llm, after_llm, before_tools, after_tools, before_each_tool, after_each_tool, on_error, on_complete, on_stop_signal, on_agent_ready. Use-os para inserir lógica em qualquer ponto."
heading: "Eventos (on_events)"
lead: "Reaja aos eventos do fluxo de execução do seu agente: logs, monitoramento, reflexão e comportamento personalizado em cada etapa."
source: "e7ef4d18d435"
anchors: ["quick-start","group-multiple-handlers","all-event-types","afteruserinput","beforeiteration","afterllm","beforeeachtool","beforetools","aftereachtool","aftertools","onerror","afteriteration","onstopsignal","oncomplete","combining-multiple-events","key-concepts","event-handler-signature","message-injection-timing","error-handling","real-world-use-cases","1-performance-monitoring-dashboard","2-automatic-context-injection","3-smart-retry-logic","api-reference","event-wrapper-functions","agent-constructor","best-practices","next-steps","xray-debugging","auto-debug","agent-reference","examples"]
---

12 tipos de evento

- `after_user_input` Dispara uma vez por turno, depois que a entrada do usuário é adicionada
- `before_iteration` Antes do início de cada iteração: consultar a E/S, verificar mudanças de modo
- `before_llm` Antes de cada chamada de LLM: injetar contexto, alterar mensagens
- `after_llm` Depois de cada resposta do LLM: medir a latência, registrar saídas
- `before_each_tool` Antes da execução de cada ferramenta individual
- `before_tools` Uma vez, antes de todas as ferramentas de um lote
- `after_each_tool` Depois de cada ferramenta individual: só para logs, não adicione mensagens
- `after_tools` Uma vez, depois que todas as ferramentas terminam: lugar seguro para adicionar mensagens
- `on_error` Quando a execução de uma ferramenta falha ou a ferramenta não é encontrada
- `after_iteration` Depois de cada iteração: checkpoints, pode parar o loop
- `on_stop_signal` Quando stop_signal é definido: limpeza de operações interrompidas
- `on_complete` Dispara uma vez, depois que o agente termina a tarefa

## Início rápido

Adicione manipuladores de eventos ao seu agente em 3 passos simples:

```python
from connectonion import Agent, after_llm

def log_llm_calls(agent):
    """Track LLM performance"""
    trace = agent.current_session['trace'][-1]
    if trace['type'] == 'llm_call':
        duration = trace['duration_ms']
        print(f"⚡ LLM call: {duration:.0f}ms")

agent = Agent(
    "assistant",
    tools=[search],
    on_events=[after_llm(log_llm_calls)]
)

agent.input("Search for Python")
```

```text
⚡ LLM call: 1204ms
⚡ LLM call: 831ms
"I found results for Python..."
```

**Dica:** os manipuladores de eventos recebem a instância de `agent`, com acesso completo a `current_session`, mensagens, trace e mais.

### Agrupar vários manipuladores

Você pode passar vários manipuladores para o mesmo tipo de evento:

```python
def check_shell(agent):
    ...

def check_email(agent):
    ...

agent = Agent(
    "assistant",
    on_events=[
        before_each_tool(check_shell, check_email),  # group handlers for same event
    ]
)
```

```text
# Both handlers fire before each tool execution
# Cleaner than listing them separately
```

**Nota: sintaxe de decorador** Você também pode usar o decorador `@before_each_tool` em vez de `before_each_tool(fn)`. Recomendamos o estilo de wrapper porque ele é mais fácil de entender para os LLMs que leem seu código. Mas, se você prefere decoradores, eles também funcionam.

## Todos os tipos de evento

Veja quando cada evento dispara e o que você pode fazer com ele:

§ I · Entrada do usuário

1 evento

### after_user_input

Dispara uma vez por turno, depois que a entrada do usuário é adicionada

```python
def add_timestamp(agent):
    from datetime import datetime
    timestamp = datetime.now().strftime("%H:%M:%S")
    agent.current_session['messages'].append({
        'role': 'system',
        'content': f'Current time: {timestamp}'
    })

agent = Agent("assistant", on_events=[
    after_user_input(add_timestamp)
])
```

```text
# LLM now sees timestamp in context
# Useful for: time-aware agents, logging, session metadata
```

§ II · Por iteração

4 eventos

### before_iteration

Dispara antes do início de cada iteração (consultar a E/S, verificar mudanças de modo)

```python
def check_mode_change(agent):
    """Poll for mode changes before iteration"""
    # Check if IO has mode change request
    if hasattr(agent.io, 'poll_mode_change'):
        new_mode = agent.io.poll_mode_change()
        if new_mode:
            agent.current_session['mode'] = new_mode
            print(f"🔄 Mode changed to: {new_mode}")

agent = Agent("assistant", on_events=[
    before_iteration(check_mode_change)
])
```

```text
# Fires before each iteration loop starts
# Useful for: polling IO, mode changes, iteration setup
```

### after_llm

Dispara depois de cada resposta do LLM (várias vezes por turno)

```python
from connectonion import llm_do

def add_reflection(agent):
    """Add AI-generated reflection after tools execute"""
    trace = agent.current_session['trace']

    # Find recent tool executions
    recent_tools = []
    llm_count = 0
    for entry in reversed(trace):
        if entry.get('type') == 'llm_call':
            llm_count += 1
            if llm_count >= 2:
                break
        elif entry.get('type') == 'tool_execution':
            recent_tools.append(entry)

    if recent_tools:
        result = recent_tools[0]['result'][:200]
        reflection = llm_do(
            f"Reflect on this result: {result}",
            model="gpt-4o-mini"
        )
        # Inject as assistant message (safe timing after tools)
        agent.current_session['messages'].append({
            'role': 'assistant',
            'content': f"💭 {reflection}"
        })

agent = Agent("assistant", tools=[search], on_events=[
    after_llm(add_reflection)
])
```

```text
💭 The search results provide comprehensive information about AI...
# Useful for: reflection, chain-of-thought, meta-cognition
```

§ III · Execução de ferramentas

5 eventos

### before_each_tool

Dispara antes da execução de CADA ferramenta individual

```python
def validate_tool(agent):
    """Validate tool before execution"""
    pending = agent.current_session['pending_tool']
    tool_name = pending['name']
    print(f"🔧 About to run: {tool_name}")
    # Raise exception to cancel execution

agent = Agent("assistant", tools=[search], on_events=[
    before_each_tool(validate_tool)
])
```

```text
🔧 About to run: search
# Useful for: validation, approval prompts, logging
```

### before_tools

Dispara UMA VEZ, antes de TODAS as ferramentas de um lote

```python
def log_batch_start(agent):
    """Log start of tool execution batch"""
    print("🔄 Starting tool execution batch...")

agent = Agent("assistant", tools=[search, analyze], on_events=[
    before_tools(log_batch_start)
])
```

```text
🔄 Starting tool execution batch...
# Useful for: batch validation, batch-level logging
```

### after_each_tool

Dispara depois de CADA ferramenta (só para logs, NÃO para mensagens)

**ATENÇÃO:** NÃO adicione mensagens aqui! Isso quebra a ordem das mensagens na API do Claude, da Anthropic.

```python
def log_tool_timing(agent):
    """Log each tool's execution time"""
    trace = agent.current_session['trace'][-1]
    if trace['type'] == 'tool_execution':
        timing = trace['timing']
        print(f"🔧 {trace['tool_name']}: {timing:.0f}ms")

agent = Agent("assistant", tools=[search, analyze], on_events=[
    after_each_tool(log_tool_timing)
])
```

```text
🔧 search: 245ms
🔧 analyze: 1842ms
# Useful for: timing, performance logging
```

### after_tools

Dispara UMA VEZ, depois que TODAS as ferramentas terminam (seguro para mensagens)

**SEGURO:** este é o lugar certo para adicionar mensagens de reflexão depois das ferramentas.

```python
def add_reflection(agent):
    """Add reflection after all tools complete"""
    trace = agent.current_session['trace']
    recent_tools = [t for t in trace if t['type'] == 'tool_execution'][-3:]
    if recent_tools:
        agent.current_session['messages'].append({
            'role': 'assistant',
            'content': f"Completed {len(recent_tools)} tools"
        })

agent = Agent("assistant", tools=[search, analyze], on_events=[
    after_tools(add_reflection)
])
```

```text
Completed 2 tools
# Useful for: reflection, summarization, message injection
```

### on_error

Dispara quando a execução de uma ferramenta falha ou a ferramenta não é encontrada

```python
def handle_errors(agent):
    """Custom error handling"""
    trace = agent.current_session['trace'][-1]
    if trace.get('status') in ('error', 'not_found'):
        error = trace.get('error', 'Unknown error')
        print(f"❌ Error: {error}")

        # Log to monitoring service
        # Add recovery instructions to messages
        # Implement retry logic

agent = Agent("assistant", tools=[api_call], on_events=[
    on_error(handle_errors)
])
```

```text
❌ Error: API rate limit exceeded
# Useful for: error logging, retry logic, fallback behavior
```

§ IV · Ciclo de vida

3 eventos

### after_iteration

Dispara depois de cada iteração (checkpoints, pode controlar se o loop continua)

```python
def save_checkpoint(agent):
    """Save checkpoint after each iteration"""
    iteration = agent.current_session['iteration']
    trace = agent.current_session['trace']

    # Save state to file
    checkpoint = {
        'iteration': iteration,
        'messages': agent.current_session['messages'],
        'trace': trace
    }
    save_to_file(f'.co/checkpoint_{iteration}.json', checkpoint)
    print(f"💾 Checkpoint saved: iteration {iteration}")

agent = Agent("assistant", tools=[search], on_events=[
    after_iteration(save_checkpoint)
])
```

```text
💾 Checkpoint saved: iteration 1
💾 Checkpoint saved: iteration 2
# Useful for: checkpoints, stopping loop, tracking iterations
```

### on_stop_signal

Dispara quando stop_signal é definido (limpeza de operações interrompidas)

**Nota:** é mutuamente exclusivo com on_complete: ou este dispara (interrupção) OU on_complete dispara (conclusão normal), nunca os dois.

```python
def cleanup_interrupted_work(agent):
    """Cleanup when user interrupts operation"""
    trace = agent.current_session['trace']

    # Rollback files written this turn
    files_modified = [
        t['args']['file_path']
        for t in trace
        if t.get('name') == 'write' and t.get('status') == 'success'
    ]

    for file_path in files_modified:
        restore_from_backup(file_path)
        print(f"⏪ Rolled back: {file_path}")

    print("✅ Cleanup complete - ready for new input")

agent = Agent("assistant", tools=[write, read], on_events=[
    on_stop_signal(cleanup_interrupted_work)
])
```

```text
⏪ Rolled back: config.json
✅ Cleanup complete - ready for new input
# Useful for: rollback, cleanup, save checkpoints, notify user
```

### on_complete

Dispara uma vez, depois que o agente termina a tarefa

```python
def log_completion(agent):
    """Log task completion with stats"""
    trace = agent.current_session['trace']

    llm_calls = sum(1 for t in trace if t['type'] == 'llm_call')
    tool_calls = sum(1 for t in trace if t['type'] == 'tool_execution')
    errors = sum(1 for t in trace if t.get('status') == 'error')

    print(f"✅ Task complete: {llm_calls} LLM calls, {tool_calls} tools, {errors} errors")

agent = Agent("assistant", tools=[search], on_events=[
    on_complete(log_completion)
])
```

```text
✅ Task complete: 2 LLM calls, 1 tools, 0 errors
# Useful for: metrics, cleanup, notifications, logging
```

## Combinar vários eventos

Use vários manipuladores de eventos juntos para monitorar e controlar tudo:

```python
from connectonion import Agent, after_user_input, before_iteration, after_llm, after_each_tool, on_error, after_iteration, on_stop_signal, on_complete
from datetime import datetime

def log_session_start(agent):
    print(f"📝 Session started at {datetime.now()}")

def check_iteration(agent):
    iteration = agent.current_session.get('iteration', 0)
    print(f"🔄 Starting iteration {iteration}")

def track_llm(agent):
    trace = agent.current_session['trace'][-1]
    if trace['type'] == 'llm_call':
        print(f"⚡ LLM: {trace['duration_ms']:.0f}ms")

def track_tools(agent):
    trace = agent.current_session['trace'][-1]
    if trace['type'] == 'tool_execution':
        print(f"🔧 Tool: {trace['tool_name']}")

def handle_errors(agent):
    trace = agent.current_session['trace'][-1]
    print(f"❌ Error: {trace.get('error')}")

def save_checkpoint(agent):
    iteration = agent.current_session.get('iteration', 0)
    print(f"💾 Checkpoint: iteration {iteration}")

def handle_interruption(agent):
    print(f"⚠️  Operation interrupted - cleaning up")

def log_completion(agent):
    print(f"✅ Task complete")

agent = Agent(
    "full_monitoring",
    tools=[search, analyze],
    on_events=[
        after_user_input(log_session_start),
        before_iteration(check_iteration),
        after_llm(track_llm),
        after_each_tool(track_tools),
        on_error(handle_errors),
        after_iteration(save_checkpoint),
        on_stop_signal(handle_interruption),
        on_complete(log_completion)
    ]
)

agent.input("Search and analyze Python")
```

```text
📝 Session started at 2025-01-04 15:30:42
⚡ LLM: 1204ms
🔧 Tool: search
⚡ LLM: 831ms
🔧 Tool: analyze
⚡ LLM: 1142ms
✅ Task complete
"Analysis complete..."
```

## Conceitos principais

### Assinatura do manipulador de eventos

Todos os manipuladores de eventos recebem a instância do agente:

```python
def my_event_handler(agent: Agent) -> None:
    # Access agent state
    messages = agent.current_session['messages']
    trace = agent.current_session['trace']
    user_prompt = agent.current_session['user_prompt']
    iteration = agent.current_session['iteration']

    # Modify agent state
    messages.append({'role': 'system', 'content': 'Context'})

    # Access agent attributes
    tool_names = agent.list_tools()
    model = agent.llm.model
```

```text
# Event handlers are regular Python functions
# Full access to agent internals
# Can read AND modify agent state
```

### Quando injetar mensagens

**Importante:** use `after_tools` para injetar mensagens depois da execução das ferramentas:

**Não use after_each_tool:** injetar mensagens durante a execução das ferramentas quebra a sequência de mensagens do Claude, da Anthropic (todos os tool_results precisam vir logo depois de tool_use)

**Use after_tools:** dispara uma vez, depois que TODOS os resultados das ferramentas são adicionados às mensagens, seguro para injetar reflexões

### Tratamento de erros

Os manipuladores de eventos seguem o princípio de falhar rápido (fail-fast):

```python
def failing_event(agent):
    raise RuntimeError("Event failed")

agent = Agent("test", on_events=[
    after_llm(failing_event)
])

agent.input("test")  # Raises RuntimeError
```

```text
RuntimeError: Event failed
# Exceptions propagate - agents stop on event errors
# Design events to be robust or handle exceptions internally
```

## Casos de uso reais

### 1. Painel de monitoramento de desempenho

```python
class PerformanceMonitor:
    def __init__(self):
        self.metrics = {
            'llm_calls': 0,
            'tool_calls': 0,
            'total_llm_time': 0,
            'total_tool_time': 0,
            'errors': 0
        }

    def track_llm(self, agent):
        trace = agent.current_session['trace'][-1]
        if trace['type'] == 'llm_call':
            self.metrics['llm_calls'] += 1
            self.metrics['total_llm_time'] += trace['duration_ms']

    def track_tool(self, agent):
        trace = agent.current_session['trace'][-1]
        if trace['type'] == 'tool_execution':
            self.metrics['tool_calls'] += 1
            self.metrics['total_tool_time'] += trace['timing']

    def track_error(self, agent):
        self.metrics['errors'] += 1

    def report(self):
        print(f"LLM calls: {self.metrics['llm_calls']}")
        print(f"Avg LLM time: {self.metrics['total_llm_time'] / max(1, self.metrics['llm_calls']):.0f}ms")
        print(f"Tool calls: {self.metrics['tool_calls']}")
        print(f"Errors: {self.metrics['errors']}")

monitor = PerformanceMonitor()
agent = Agent("monitored", tools=[search], on_events=[
    after_llm(monitor.track_llm),
    after_each_tool(monitor.track_tool),
    on_error(monitor.track_error)
])

agent.input("Complex task...")
monitor.report()
```

```text
LLM calls: 3
Avg LLM time: 1245ms
Tool calls: 2
Errors: 0
```

### 2. Injeção automática de contexto

```python
def inject_company_context(agent):
    """Add company-specific context to every query"""
    agent.current_session['messages'].append({
        'role': 'system',
        'content': '''You are a customer support agent for Acme Corp.
        - Be friendly and professional
        - Reference our 30-day return policy
        - Escalate billing issues to finance team'''
    })

agent = Agent(
    "support_agent",
    tools=[search_knowledge_base, create_ticket],
    on_events=[after_user_input(inject_company_context)]
)
```

```text
# Every user query now includes company context
# LLM follows company policies automatically
# No need to repeat instructions in every prompt
```

### 3. Lógica inteligente de novas tentativas

```python
class RetryHandler:
    def __init__(self, max_retries=3):
        self.max_retries = max_retries
        self.retry_count = {}

    def handle_error(self, agent):
        trace = agent.current_session['trace'][-1]
        tool_name = trace.get('tool_name')

        # Track retries
        if tool_name not in self.retry_count:
            self.retry_count[tool_name] = 0

        self.retry_count[tool_name] += 1

        if self.retry_count[tool_name] < self.max_retries:
            # Add retry instruction to messages
            agent.current_session['messages'].append({
                'role': 'system',
                'content': f'Previous {tool_name} failed. Try with different parameters.'
            })
            print(f"🔄 Retry {self.retry_count[tool_name]}/{self.max_retries}")
        else:
            print(f"❌ Max retries reached for {tool_name}")

retry_handler = RetryHandler()
agent = Agent("resilient", tools=[flaky_api], on_events=[
    on_error(retry_handler.handle_error)
])
```

```text
🔄 Retry 1/3
🔄 Retry 2/3
✓ Success on retry 2
```

## Referência da API

### Funções wrapper de eventos

- **`after_user_input(func: Callable[[Agent], None]) → EventHandler`**: Dispara uma vez por turno, depois que a entrada do usuário é adicionada à sessão.
- **`before_iteration(func: Callable[[Agent], None]) → EventHandler`**: Dispara antes do início de cada iteração (consultar a E/S, verificar mudanças de modo).
- **`before_llm(func: Callable[[Agent], None]) → EventHandler`**: Dispara antes de cada chamada de LLM.
- **`after_llm(func: Callable[[Agent], None]) → EventHandler`**: Dispara depois de cada resposta do LLM.
- **`before_each_tool(func: Callable[[Agent], None]) → EventHandler`**: Dispara antes da execução de CADA ferramenta individual. Acesse a ferramenta pendente em `agent.current_session['pending_tool']`.
- **`before_tools(func: Callable[[Agent], None]) → EventHandler`**: Dispara UMA VEZ, antes da execução de TODAS as ferramentas de um lote.
- **`after_each_tool(func: Callable[[Agent], None]) → EventHandler`**: Dispara depois de CADA ferramenta individual. **ATENÇÃO:** NÃO adicione mensagens aqui!
- **`after_tools(func: Callable[[Agent], None]) → EventHandler`**: Dispara UMA VEZ, depois que TODAS as ferramentas terminam. **SEGURO** para adicionar mensagens.
- **`on_error(func: Callable[[Agent], None]) → EventHandler`**: Dispara quando a execução de uma ferramenta falha ou a ferramenta não é encontrada.
- **`after_iteration(func: Callable[[Agent], None]) → EventHandler`**: Dispara depois de cada iteração (checkpoints, pode controlar se o loop continua).
- **`on_stop_signal(func: Callable[[Agent], None]) → EventHandler`**: Dispara quando stop_signal é definido (limpeza de operações interrompidas). **Mutuamente exclusivo com on_complete.**
- **`on_complete(func: Callable[[Agent], None]) → EventHandler`**: Dispara uma vez, depois que o agente conclui a tarefa.

### Construtor do Agent

`Agent(name, tools, on_events: Optional[List[EventHandler]] = None, ...)`

**on_events**: lista de manipuladores de eventos envolvidos pelas funções de tipo de evento

## Boas práticas

- **Mantenha os manipuladores simples:** cada manipulador de eventos deve fazer bem uma única coisa. Combine vários para comportamentos complexos.
- **Use after_tools para injetar mensagens:** este é o momento seguro para injetar reflexão ou contexto, depois que TODAS as ferramentas de um lote terminam.
- **Trate as exceções internamente:** se o seu manipulador de eventos pode falhar, capture as exceções para não parar o agente.
- **Não injete durante a execução das ferramentas:** usar after_each_tool para injetar mensagens quebra a ordem das mensagens tool_result do Claude, da Anthropic.
- **Não faça cálculos pesados:** os manipuladores de eventos rodam de forma síncrona e bloqueiam a execução do agente. Mantenha-os rápidos.

## Próximos passos

### Depuração com @xray →

Veja o que seu agente está pensando com o decorador @xray

### Depuração automática →

Depuração interativa com pontos de interrupção e execução passo a passo

### Referência do Agent →

Documentação completa da API da classe Agent

### Exemplos →

Veja mais exemplos reais de agentes
