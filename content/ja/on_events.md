---
title: "イベントシステム：12 種類のイベントフック | ConnectOnion"
description: "ConnectOnion には 12 種類のライフサイクルフックがあります：after_user_input、before_llm、after_llm、before_tools、after_tools、before_each_tool、after_each_tool、on_error、on_complete、on_stop_signal、on_agent_ready。どの時点にも処理を差し込めます。"
heading: "イベント（on_events）"
lead: "エージェントの実行の流れで起きるイベントに反応し、ログ、監視、振り返り、独自の動作をどの段階にも加えられます。"
source: "e7ef4d18d435"
anchors: ["quick-start","group-multiple-handlers","all-event-types","afteruserinput","beforeiteration","afterllm","beforeeachtool","beforetools","aftereachtool","aftertools","onerror","afteriteration","onstopsignal","oncomplete","combining-multiple-events","key-concepts","event-handler-signature","message-injection-timing","error-handling","real-world-use-cases","1-performance-monitoring-dashboard","2-automatic-context-injection","3-smart-retry-logic","api-reference","event-wrapper-functions","agent-constructor","best-practices","next-steps","xray-debugging","auto-debug","agent-reference","examples"]
---

12 種類のイベント

- `after_user_input` ターンごとに 1 回、ユーザーの入力が追加された後に発生
- `before_iteration` 各イテレーションの開始前：IO をポーリングし、モードの変更を確認する
- `before_llm` LLM を呼び出すたびに、その前：文脈を差し込み、メッセージを変更する
- `after_llm` LLM が応答するたびに、その後：遅延を計測し、出力を記録する
- `before_each_tool` 個々のツールの実行前
- `before_tools` 一括で実行するツール全体の前に 1 回
- `after_each_tool` 個々のツールの実行後：ログ専用。メッセージを追加してはいけない
- `after_tools` すべてのツールの完了後に 1 回：メッセージを安全に追加できる場所
- `on_error` ツールの実行が失敗したとき、またはツールが見つからないとき
- `after_iteration` 各イテレーションの後：チェックポイント。ループを止められる
- `on_stop_signal` stop_signal が設定されたとき：中断した操作の後片付け
- `on_complete` エージェントがタスクを終えた後に 1 回発生

## クイックスタート

3 つの簡単な手順で、エージェントにイベントハンドラーを追加できます。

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

**ヒント：** イベントハンドラーは `agent` インスタンスを受け取るので、`current_session`、メッセージ、トレースなどのすべてにアクセスできます。

### 複数のハンドラーをまとめる

同じ種類のイベントに、複数のハンドラーを渡せます。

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

**注：デコレーター構文** `before_each_tool(fn)` の代わりに、`@before_each_tool` デコレーターも使えます。LLM がコードを読むときに理解しやすいため、ラッパーの書き方をおすすめしますが、デコレーターが好みなら、そちらでも動きます。

## すべてのイベント

それぞれのイベントがいつ発生し、何ができるのかを説明します。

§ I · ユーザーの入力

1 種類のイベント

### after_user_input

ターンごとに 1 回、ユーザーの入力が追加された後に発生します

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

§ II · イテレーションごと

4 種類のイベント

### before_iteration

各イテレーションの開始前に発生します（IO のポーリング、モード変更の確認）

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

LLM が応答するたびに発生します（1 ターンに複数回）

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

§ III · ツールの実行

5 種類のイベント

### before_each_tool

個々のツールを実行するたびに、その前に発生します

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

一括で実行するすべてのツールの前に、1 回だけ発生します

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

個々のツールの実行後に毎回発生します（ログ専用。メッセージには使えません）

**警告：** ここでメッセージを追加しないでください。Anthropic Claude の API が求めるメッセージの順序が崩れます。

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

すべてのツールの完了後に、1 回だけ発生します（メッセージを安全に追加できます）

**安全：** ツールの後に振り返りのメッセージを追加するなら、ここが正しい場所です。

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

ツールの実行が失敗したとき、またはツールが見つからないときに発生します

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

§ IV · ライフサイクル

3 種類のイベント

### after_iteration

各イテレーションの後に発生します（チェックポイント。ループを続けるかどうかを制御できます）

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

stop_signal が設定されたときに発生します（中断した操作の後片付け）

**注：** on_complete とは同時に発生しません。中断されたときはこのイベント、正常に完了したときは on_complete が発生し、両方が発生することはありません。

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

エージェントがタスクを終えた後に 1 回発生します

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

## 複数のイベントを組み合わせる

複数のイベントハンドラーを組み合わせると、全体を監視し、制御できます。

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

## 押さえておきたい考え方

### イベントハンドラーのシグネチャ

どのイベントハンドラーも、エージェントのインスタンスを受け取ります。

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

### メッセージを差し込むタイミング

**重要：** ツールの実行後にメッセージを差し込むには、`after_tools` を使います。

**after_each_tool は使わない：** ツールの実行中にメッセージを差し込むと、Anthropic Claude のメッセージの並びが崩れます（すべての tool_results は tool_use の直後に続く必要があります）

**after_tools を使う：** すべてのツールの結果がメッセージに追加された後に 1 回だけ発生するので、振り返りを安全に差し込めます

### エラー処理

イベントハンドラーは、すぐに失敗させる（fail-fast）方針に従います。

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

## 実践的な使い方

### 1. 性能監視ダッシュボード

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

### 2. 文脈の自動的な差し込み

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

### 3. 賢い再試行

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

## API リファレンス

### イベントのラッパー関数

- **`after_user_input(func: Callable[[Agent], None]) → EventHandler`**：ターンごとに 1 回、ユーザーの入力がセッションに追加された後に発生します。
- **`before_iteration(func: Callable[[Agent], None]) → EventHandler`**：各イテレーションの開始前に発生します（IO のポーリング、モード変更の確認）。
- **`before_llm(func: Callable[[Agent], None]) → EventHandler`**：LLM を呼び出すたびに、その前に発生します。
- **`after_llm(func: Callable[[Agent], None]) → EventHandler`**：LLM が応答するたびに、その後に発生します。
- **`before_each_tool(func: Callable[[Agent], None]) → EventHandler`**：個々のツールを実行するたびに、その前に発生します。実行待ちのツールには `agent.current_session['pending_tool']` でアクセスできます。
- **`before_tools(func: Callable[[Agent], None]) → EventHandler`**：一括で実行するすべてのツールの前に、1 回だけ発生します。
- **`after_each_tool(func: Callable[[Agent], None]) → EventHandler`**：個々のツールの実行後に毎回発生します。**警告：** ここでメッセージを追加しないでください。
- **`after_tools(func: Callable[[Agent], None]) → EventHandler`**：すべてのツールの完了後に、1 回だけ発生します。メッセージを**安全に**追加できます。
- **`on_error(func: Callable[[Agent], None]) → EventHandler`**：ツールの実行が失敗したとき、またはツールが見つからないときに発生します。
- **`after_iteration(func: Callable[[Agent], None]) → EventHandler`**：各イテレーションの後に発生します（チェックポイント。ループを続けるかどうかを制御できます）。
- **`on_stop_signal(func: Callable[[Agent], None]) → EventHandler`**：stop_signal が設定されたときに発生します（中断した操作の後片付け）。**on_complete とは同時に発生しません。**
- **`on_complete(func: Callable[[Agent], None]) → EventHandler`**：エージェントがタスクを完了した後に 1 回発生します。

### Agent のコンストラクター

`Agent(name, tools, on_events: Optional[List[EventHandler]] = None, ...)`

**on_events**：イベントの種類に応じた関数でラップした、イベントハンドラーのリスト

## ベストプラクティス

- **ハンドラーはシンプルに保つ：** 1 つのイベントハンドラーには 1 つの仕事だけをさせます。複雑な動作は、複数のハンドラーを組み合わせて作ります。
- **メッセージの差し込みには after_tools を使う：** 一括で実行したすべてのツールが完了した後なら、振り返りや文脈を安全に差し込めます。
- **例外は内部で処理する：** イベントハンドラーが失敗する可能性があるなら、エージェントが止まらないように例外を捕捉します。
- **ツールの実行中には差し込まない：** after_each_tool でメッセージを差し込むと、Anthropic Claude の tool_result のメッセージ順序が崩れます。
- **重い計算をしない：** イベントハンドラーは同期的に動き、エージェントの実行を止めます。すばやく終わるようにしてください。

## 次のステップ

### @xray でデバッグ →

@xray デコレーターで、エージェントが何を考えているかを確認します

### 自動デバッグ →

ブレークポイントとステップ実行を使った対話式デバッグ

### Agent リファレンス →

Agent クラスの API ドキュメント

### 例 →

実際のエージェントの例をもっと見る
