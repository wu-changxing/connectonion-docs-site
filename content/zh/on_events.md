---
title: "事件系统：智能体的 12 个生命周期钩子 | ConnectOnion"
description: "ConnectOnion 有 12 个生命周期事件钩子：after_user_input、before_llm、after_llm、before_tools、after_tools、before_each_tool、after_each_tool、on_error、on_complete、on_stop_signal、on_agent_ready。可以在任何环节插入逻辑。"
heading: "事件（on_events）"
lead: "响应智能体执行流程里的事件，在每一步加入日志、监控、反思或自定义行为。"
source: "e7ef4d18d435"
anchors: ["quick-start","group-multiple-handlers","all-event-types","afteruserinput","beforeiteration","afterllm","beforeeachtool","beforetools","aftereachtool","aftertools","onerror","afteriteration","onstopsignal","oncomplete","combining-multiple-events","key-concepts","event-handler-signature","message-injection-timing","error-handling","real-world-use-cases","1-performance-monitoring-dashboard","2-automatic-context-injection","3-smart-retry-logic","api-reference","event-wrapper-functions","agent-constructor","best-practices","next-steps","xray-debugging","auto-debug","agent-reference","examples"]
---

12 种事件类型

- `after_user_input` 每轮触发一次，在加入用户输入之后
- `before_iteration` 每次迭代开始前：轮询 IO，检查模式变化
- `before_llm` 每次调用 LLM 前：注入上下文，修改消息
- `after_llm` 每次 LLM 响应后：跟踪延迟，记录输出
- `before_each_tool` 每个工具执行前
- `before_tools` 一批工具全部执行之前，触发一次
- `after_each_tool` 每个工具执行后：只用于日志，不要添加消息
- `after_tools` 所有工具完成后触发一次：可以安全地添加消息
- `on_error` 工具执行失败或找不到工具时
- `after_iteration` 每次迭代后：检查点，可以停止循环
- `on_stop_signal` 设置了 stop_signal 时：清理被中断的操作
- `on_complete` 智能体完成任务后触发一次

## 快速开始

3 个简单步骤，给智能体加上事件处理函数：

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

**提示**：事件处理函数会收到 `agent` 实例，可以完整访问 `current_session`、消息、轨迹等内容。

### 把多个处理函数放在一起

同一个事件类型可以传入多个处理函数：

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

**注意：装饰器语法** 你也可以用 `@before_each_tool` 装饰器代替 `before_each_tool(fn)`。我们推荐包装函数的写法，因为 LLM 读你的代码时更容易理解。不过如果你更喜欢装饰器，也可以用。

## 全部事件类型

下面说明每个事件什么时候触发，以及可以用它做什么：

§ I · 用户输入

1 个事件

### after_user_input

每轮触发一次，在加入用户输入之后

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

§ II · 每次迭代

4 个事件

### before_iteration

每次迭代开始前触发（轮询 IO，检查模式变化）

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

每次 LLM 响应后触发（每轮多次）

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

§ III · 工具执行

5 个事件

### before_each_tool

**每个**工具执行前触发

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

一批工具**全部**执行之前，触发**一次**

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

**每个**工具执行后触发（只用于日志，**不要**用来添加消息）

**警告**：不要在这里添加消息！这会打乱 Anthropic Claude API 要求的消息顺序。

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

**所有**工具完成后触发**一次**（可以安全地添加消息）

**安全**：要在工具执行后添加反思消息，就应该在这里加。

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

工具执行失败或找不到工具时触发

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

§ IV · 生命周期

3 个事件

### after_iteration

每次迭代后触发（检查点，可以控制循环是否继续）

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

设置了 stop_signal 时触发（清理被中断的操作）

**注意**：它和 on_complete 互斥。要么触发它（被中断），要么触发 on_complete（正常完成），绝不会两个都触发。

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

智能体完成任务后触发一次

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

## 组合多个事件

同时使用多个事件处理函数，实现全面的监控和控制：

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

## 关键概念

### 事件处理函数的签名

所有事件处理函数都会收到智能体实例：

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

### 注入消息的时机

**重要**：要在工具执行后注入消息，请用 `after_tools`：

**不要用 after_each_tool**：在工具执行期间注入消息，会破坏 Anthropic Claude 的消息顺序（所有 tool_results 必须紧跟在 tool_use 之后）

**要用 after_tools**：它在**所有**工具结果都加入消息之后触发一次，可以安全地注入反思内容

### 错误处理

事件处理函数遵循快速失败原则：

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

## 实际用途

### 1. 性能监控面板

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

### 2. 自动注入上下文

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

### 3. 智能重试逻辑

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

## API 参考

### 事件包装函数

- **`after_user_input(func: Callable[[Agent], None]) → EventHandler`**：每轮触发一次，在用户输入加入会话之后。
- **`before_iteration(func: Callable[[Agent], None]) → EventHandler`**：每次迭代开始前触发（轮询 IO，检查模式变化）。
- **`before_llm(func: Callable[[Agent], None]) → EventHandler`**：每次调用 LLM 前触发。
- **`after_llm(func: Callable[[Agent], None]) → EventHandler`**：每次 LLM 响应后触发。
- **`before_each_tool(func: Callable[[Agent], None]) → EventHandler`**：**每个**工具执行前触发。用 `agent.current_session['pending_tool']` 访问即将执行的工具。
- **`before_tools(func: Callable[[Agent], None]) → EventHandler`**：一批工具**全部**执行之前，触发**一次**。
- **`after_each_tool(func: Callable[[Agent], None]) → EventHandler`**：**每个**工具执行后触发。**警告**：不要在这里添加消息！
- **`after_tools(func: Callable[[Agent], None]) → EventHandler`**：**所有**工具完成后触发**一次**。可以**安全**地添加消息。
- **`on_error(func: Callable[[Agent], None]) → EventHandler`**：工具执行失败或找不到工具时触发。
- **`after_iteration(func: Callable[[Agent], None]) → EventHandler`**：每次迭代后触发（检查点，可以控制循环是否继续）。
- **`on_stop_signal(func: Callable[[Agent], None]) → EventHandler`**：设置了 stop_signal 时触发（清理被中断的操作）。**与 on_complete 互斥。**
- **`on_complete(func: Callable[[Agent], None]) → EventHandler`**：智能体完成任务后触发一次。

### Agent 构造函数

`Agent(name, tools, on_events: Optional[List[EventHandler]] = None, ...)`

**on_events**：由事件类型函数包装过的事件处理函数列表

## 最佳实践

- **处理函数保持简单**：每个事件处理函数只做好一件事。复杂行为用多个处理函数组合。
- **用 after_tools 注入消息**：一批工具**全部**完成之后，才能安全地注入反思/上下文。
- **在内部处理异常**：如果事件处理函数可能失败，请自己捕获异常，以免智能体停下来。
- **不要在工具执行期间注入**：用 after_each_tool 注入消息，会打乱 Anthropic Claude 的 tool_result 消息顺序。
- **不要做繁重的计算**：事件处理函数同步运行，会阻塞智能体执行，所以要保持快速。

## 接下来

### @xray 调试 →

用 @xray 装饰器看看智能体在想什么

### 自动调试 →

用断点和单步执行进行交互式调试

### Agent 参考 →

Agent 类的完整 API 文档

### 示例 →

浏览更多真实的智能体示例
