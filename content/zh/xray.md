---
title: "@xray 装饰器：调试 AI 智能体 | ConnectOnion"
description: "ConnectOnion 的 @xray 装饰器把运行时上下文注入工具，方便调试。在任何工具里访问 xray.agent、xray.task、xray.messages、xray.iteration，用 xray.trace() 可视化智能体的执行过程。"
heading: "@xray 调试"
lead: "看看你的 AI 智能体在想什么。加一个装饰器，就有了强大的调试能力。"
source: "7a45ede3f327"
anchors: ["how-xray-works","examples","basic-usage","execution-trace","ide-debug","what-you-can-access","xray-context-object","xrayagent","xraytask","xraymessages","xrayiteration","xrayprevioustools","xraytrace","practical-use-cases","understand-context","adaptive-behavior","debug-complex-flows","pro-tips","development-only","combine-with-ide","use-trace","check-context","ready-to-debug-like-a-pro"]
---

### @xray 的工作方式

- 你的函数
- @xray 装饰器
- 智能体上下文
- 完全可见

## 示例

### 基本用法

加上 @xray 装饰器，就能看到智能体内部的情况，包括智能体名称、任务和迭代次数。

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

### 执行轨迹

调用 xray.trace()，查看智能体完整的执行流程。非常适合用来理解多步过程。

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

### IDE 调试

在 IDE 里设置断点，查看 xray 上下文。可以访问智能体的完整状态，包括消息和之前的工具调用。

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

## 可以访问什么

### xray 上下文对象

- **xray.agent**：智能体实例
- **xray.task**：用户请求
- **xray.messages**：聊天历史

### xray.agent

正在调用这个工具的 Agent 实例

### xray.task

用户的原始请求

### xray.messages

完整的对话历史

### xray.iteration

第几轮工具调用（1-10）

### xray.previous_tools

在这个工具之前调用过的工具

### xray.trace()

可视化的执行轨迹

## 实际用途

### 了解上下文

看看工具为什么被调用，以及之前发生了什么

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

### 自适应行为

根据执行上下文改变工具的行为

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

### 调试复杂流程

完整看清智能体的多步过程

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

## 实用技巧

#### 只在开发时使用

生产环境请移除 @xray，以获得最佳性能

#### 搭配 IDE

设置断点，进行交互式调试

#### 使用 trace()

运行之后调用 xray.trace()，查看完整流程

#### 检查上下文

使用前一定要确认 xray.agent 存在

## 准备好像高手一样调试了吗？
