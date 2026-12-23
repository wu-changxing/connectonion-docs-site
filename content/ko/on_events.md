---
title: "에이전트 이벤트 훅(on_events) | ConnectOnion"
description: "ConnectOnion에는 라이프사이클 이벤트 훅이 12개 있습니다: after_user_input, before_llm, after_llm, before_tools, after_tools, before_each_tool, after_each_tool, on_error, on_complete, on_stop_signal, on_agent_ready. 원하는 시점에 로직을 넣는 데 쓰세요."
heading: "이벤트(on_events)"
lead: "에이전트의 실행 흐름에서 일어나는 이벤트에 반응하세요. 로깅, 모니터링, 되돌아보기, 단계별 맞춤 동작을 넣을 수 있습니다."
source: "e7ef4d18d435"
anchors: ["quick-start","group-multiple-handlers","all-event-types","afteruserinput","beforeiteration","afterllm","beforeeachtool","beforetools","aftereachtool","aftertools","onerror","afteriteration","onstopsignal","oncomplete","combining-multiple-events","key-concepts","event-handler-signature","message-injection-timing","error-handling","real-world-use-cases","1-performance-monitoring-dashboard","2-automatic-context-injection","3-smart-retry-logic","api-reference","event-wrapper-functions","agent-constructor","best-practices","next-steps","xray-debugging","auto-debug","agent-reference","examples"]
---

이벤트 유형 12가지

- `after_user_input` 사용자 입력이 추가된 뒤, 턴마다 한 번 실행됩니다
- `before_iteration` 각 반복이 시작되기 전. IO를 폴링하고 모드 변경을 확인합니다
- `before_llm` 각 LLM 호출 전. 컨텍스트를 주입하고 메시지를 수정합니다
- `after_llm` 각 LLM 응답 후. 지연 시간을 추적하고 출력을 기록합니다
- `before_each_tool` 도구를 하나씩 실행하기 전
- `before_tools` 묶음에 든 모든 도구가 실행되기 전에 한 번
- `after_each_tool` 도구 하나가 끝날 때마다. 로깅 전용이며 메시지를 추가하지 마세요
- `after_tools` 모든 도구가 끝난 뒤 한 번. 메시지를 추가하기에 안전한 곳입니다
- `on_error` 도구 실행이 실패하거나 도구를 찾을 수 없을 때
- `after_iteration` 각 반복이 끝난 뒤. 체크포인트로 쓰며 루프를 멈출 수 있습니다
- `on_stop_signal` stop_signal이 설정되었을 때. 중단된 작업을 정리합니다
- `on_complete` 에이전트가 작업을 끝낸 뒤 한 번 실행됩니다

## 빠른 시작

간단한 3단계로 에이전트에 이벤트 핸들러를 추가하세요.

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

**팁:** 이벤트 핸들러는 `agent` 인스턴스를 받으므로 `current_session`, 메시지, 트레이스 등에 모두 접근할 수 있습니다.

### 여러 핸들러 묶기

같은 이벤트 유형에 핸들러를 여러 개 넘길 수 있습니다.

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

**참고: 데코레이터 문법** `before_each_tool(fn)` 대신 `@before_each_tool` 데코레이터를 쓸 수도 있습니다. LLM이 코드를 읽을 때 이해하기 더 쉬우므로 래퍼 방식을 권장합니다. 데코레이터가 더 좋다면 그것도 잘 동작합니다.

## 전체 이벤트 유형

각 이벤트가 언제 실행되고 무엇을 할 수 있는지 정리했습니다.

§ I · 사용자 입력

이벤트 1개

### after_user_input

사용자 입력이 추가된 뒤, 턴마다 한 번 실행됩니다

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

§ II · 반복마다

이벤트 4개

### before_iteration

각 반복이 시작되기 전에 실행됩니다(IO 폴링, 모드 변경 확인)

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

LLM이 응답할 때마다 실행됩니다(한 턴에 여러 번)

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

§ III · 도구 실행

이벤트 5개

### before_each_tool

각 도구가 실행되기 전마다 실행됩니다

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

묶음에 든 모든 도구가 실행되기 전에 한 번만 실행됩니다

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

각 도구가 끝날 때마다 실행됩니다(로깅 전용, 메시지 추가용 아님)

**경고:** 여기서 메시지를 추가하지 마세요! Anthropic Claude API의 메시지 순서가 깨집니다.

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

모든 도구가 끝난 뒤 한 번만 실행됩니다(메시지를 추가해도 안전)

**안전:** 도구 실행 뒤에 되돌아보기 메시지를 추가하려면 여기가 올바른 곳입니다.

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

도구 실행이 실패하거나 도구를 찾을 수 없을 때 실행됩니다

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

§ IV · 라이프사이클

이벤트 3개

### after_iteration

각 반복이 끝난 뒤 실행됩니다(체크포인트, 루프를 계속할지 제어 가능)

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

stop_signal이 설정되면 실행됩니다(중단된 작업 정리)

**참고:** on_complete와는 동시에 실행되지 않습니다. 중단되면 이 이벤트가, 정상적으로 끝나면 on_complete가 실행되며 둘 다 실행되는 일은 없습니다.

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

에이전트가 작업을 끝낸 뒤 한 번 실행됩니다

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

## 여러 이벤트 조합하기

여러 이벤트 핸들러를 함께 써서 빈틈없이 모니터링하고 제어하세요.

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

## 핵심 개념

### 이벤트 핸들러 시그니처

모든 이벤트 핸들러는 에이전트 인스턴스를 받습니다.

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

### 메시지를 주입하는 시점

**중요:** 도구 실행 뒤에 메시지를 주입하려면 `after_tools`를 쓰세요.

**after_each_tool은 쓰지 마세요:** 도구를 실행하는 도중에 메시지를 주입하면 Anthropic Claude의 메시지 순서가 깨집니다(모든 tool_results는 tool_use 뒤에 와야 합니다)

**after_tools를 쓰세요:** 모든 도구 결과가 메시지에 추가된 뒤 한 번 실행되므로 되돌아보기를 안전하게 주입할 수 있습니다

### 오류 처리

이벤트 핸들러는 빠르게 실패하는 원칙(fail-fast)을 따릅니다.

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

## 실제 활용 사례

### 1. 성능 모니터링 대시보드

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

### 2. 컨텍스트 자동 주입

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

### 3. 스마트 재시도 로직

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

## API 레퍼런스

### 이벤트 래퍼 함수

- **`after_user_input(func: Callable[[Agent], None]) → EventHandler`**: 사용자 입력이 세션에 추가된 뒤, 턴마다 한 번 실행됩니다.
- **`before_iteration(func: Callable[[Agent], None]) → EventHandler`**: 각 반복이 시작되기 전에 실행됩니다(IO 폴링, 모드 변경 확인).
- **`before_llm(func: Callable[[Agent], None]) → EventHandler`**: 각 LLM 호출 전에 실행됩니다.
- **`after_llm(func: Callable[[Agent], None]) → EventHandler`**: 각 LLM 응답 후에 실행됩니다.
- **`before_each_tool(func: Callable[[Agent], None]) → EventHandler`**: 각 도구가 실행되기 전마다 실행됩니다. 대기 중인 도구는 `agent.current_session['pending_tool']`로 접근하세요.
- **`before_tools(func: Callable[[Agent], None]) → EventHandler`**: 묶음에 든 모든 도구가 실행되기 전에 한 번만 실행됩니다.
- **`after_each_tool(func: Callable[[Agent], None]) → EventHandler`**: 각 도구가 끝날 때마다 실행됩니다. **경고:** 여기서 메시지를 추가하지 마세요!
- **`after_tools(func: Callable[[Agent], None]) → EventHandler`**: 모든 도구가 끝난 뒤 한 번만 실행됩니다. 메시지를 추가해도 **안전**합니다.
- **`on_error(func: Callable[[Agent], None]) → EventHandler`**: 도구 실행이 실패하거나 도구를 찾을 수 없을 때 실행됩니다.
- **`after_iteration(func: Callable[[Agent], None]) → EventHandler`**: 각 반복이 끝난 뒤 실행됩니다(체크포인트, 루프를 계속할지 제어 가능).
- **`on_stop_signal(func: Callable[[Agent], None]) → EventHandler`**: stop_signal이 설정되면 실행됩니다(중단된 작업 정리). **on_complete와는 동시에 실행되지 않습니다.**
- **`on_complete(func: Callable[[Agent], None]) → EventHandler`**: 에이전트가 작업을 마친 뒤 한 번 실행됩니다.

### Agent 생성자

`Agent(name, tools, on_events: Optional[List[EventHandler]] = None, ...)`

**on_events**: 이벤트 유형 함수로 감싼 이벤트 핸들러 목록

## 권장 사항

- **핸들러를 간단하게 유지하세요:** 각 이벤트 핸들러는 한 가지 일만 잘하게 만드세요. 복잡한 동작은 여러 핸들러를 조합하세요.
- **메시지 주입에는 after_tools를 쓰세요:** 묶음에 든 모든 도구가 끝난 뒤라 되돌아보기나 컨텍스트를 안전하게 주입할 수 있습니다.
- **예외는 핸들러 안에서 처리하세요:** 이벤트 핸들러가 실패할 수 있다면 예외를 잡아 에이전트가 멈추지 않게 하세요.
- **도구 실행 중에는 주입하지 마세요:** after_each_tool로 메시지를 주입하면 Anthropic Claude의 tool_result 메시지 순서가 깨집니다.
- **무거운 계산은 하지 마세요:** 이벤트 핸들러는 동기로 실행되어 에이전트 실행을 막습니다. 빠르게 끝나게 만드세요.

## 다음 단계

### @xray 디버깅 →

@xray 데코레이터로 에이전트가 무슨 생각을 하는지 확인하세요

### 자동 디버깅 →

중단점과 단계별 실행을 지원하는 대화형 디버깅

### Agent 레퍼런스 →

Agent 클래스의 전체 API 문서

### 예제 →

실제 에이전트 예제를 더 둘러보세요
