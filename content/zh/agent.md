---
title: "Agent 类 API 参考：用 Python 写 AI 智能体 | ConnectOnion"
description: "ConnectOnion Agent 类的 API 参考：把普通 Python 函数当工具传入，配置提示词、模型、插件和 12 个事件钩子，用 agent.input() 运行任务。"
heading: "Agent"
lead: "ConnectOnion 的核心。把工具交给它，剩下的它自己想办法。"
source: "46906f9459cf"
anchors: ["quick-start","api-overview","creating-an-agent","using-your-agent","managing-tools","conversations-state","attributes-you-can-access","max-iterations","what-are-iterations","the-basics-90-of-cases","when-you-need-more-power","quick-override-for-one-task","when-to-adjust-maxiterations","best-practices","complete-docs","agents","system-prompts","tools","models","llm-function","event-system","plugin-system","examples","browser-agent","oo-chat","philosophy","simple-case","complex-case"]
---

## 快速开始（60 秒）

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

就这么简单，5 行代码写出你的第一个 AI 智能体。

## Agent 能做什么：完整 API 一览

看完上面的简单例子，下面是 Agent 的全部功能：

### 创建智能体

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

### 使用智能体

```python
# Give it a task
result = agent.input("Do something")

# Execute a tool directly (for testing)
result = agent.execute_tool("tool_name", {"arg": "value"})
```

### 管理工具

```python
agent.add_tool(new_function)    # Add tools after creation
agent.remove_tool("name")       # Remove tools
agent.list_tools()              # See available tools
```

### 对话与状态

```python
agent.input("What is 10 + 5?")     # Turn 1: "15"
agent.input("Multiply that by 2")  # Turn 2: "30" (remembers!)

agent.reset_conversation()         # Start fresh
session = agent.current_session    # Access internal state
```

### 可以访问的属性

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

完整的 API 就是这些。

下面逐个细讲，直接跳到你感兴趣的部分就行。

## max_iterations

**要点**：默认 100 次迭代，大多数任务都够用。可以按智能体设置，也可以按任务设置。

### 什么是迭代？

可以把迭代理解成“尝试次数”：为了完成一个任务，智能体最多可以用多少轮工具。

```python
# Your agent tries to complete the task
# Iteration 1: "I need to search for info" -> calls search tool
# Iteration 2: "Now I'll calculate something" -> calls calculate tool
# Iteration 3: "Let me save the result" -> calls save tool
# Done! Task completed in 3 iterations
```

### 基本用法（90% 的情况）

```python
from connectonion import Agent

# Default: 100 iterations (works for most tasks!)
agent = Agent("my_bot", tools=[search, calculate])

# That's it! Just use it:
result = agent.input("What's 2+2?")  # Uses 1 iteration
result = agent.input("Search for Python tutorials")  # Uses 1-2 iterations
```

### 需要更多迭代时

```python
# Complex tasks need more iterations
research_agent = Agent(
    "researcher",
    tools=[search, analyze, summarize],
    max_iterations=25  # I need more attempts for complex research
)
```

### 只为某个任务临时调整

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

### 什么时候该调整 max_iterations

**调高它，如果：**

- 智能体要跑复杂的多步流程
- 任务需要多次调用工具（调研、分析等）
- 日志里出现 "reached max iterations"

**调低它，如果：**

- 智能体在无谓地循环（反复调用同一个工具）
- 调试时想让它更快失败
- 任务很简单，本来就该很快完成

### 最佳实践

- **先用默认值（10）**，大多数场景都够用
- **留意日志**，看看任务实际用了多少次迭代
- **按智能体设置**，适合专门用途的智能体（researcher=25，calculator=5）
- **按任务覆盖**，适合你明确知道某个任务需要更多或更少的时候

## 完整文档

这一页是 Agent 类的快速概览。完整文档还包括：

- 创建智能体
- 管理工具
- 多轮对话
- 迭代控制
- 常见模式
- 测试策略

点上方的“复制”按钮，可以拿到完整的 Markdown 文档，包含所有细节、示例和模式。

## 智能体

深入了解 Agent 类的全部功能。

### 系统提示词

给智能体设定个性和行为

### 工具

写出智能体可以调用的函数

### 模型

GPT-4o、Gemini、Claude，以及托管的 co/ 模型

### LLM 函数

直接调用 LLM，不走智能体循环

### 事件系统

接入智能体生命周期的钩子：LLM 调用前后、工具、错误

### 插件系统

可以重复使用的事件处理函数组合

## 真实案例

用 ConnectOnion 写的开源智能体。

### browser-agent

有状态的网页自动化：用 Playwright 打开网页、截图、抓取内容

github.com/openonion ↗

### oo-chat

开源的 AI 智能体聊天界面，基于 React，可以自己部署

github.com/openonion ↗

## 设计理念

“让简单的事保持简单，让复杂的事成为可能”

### 简单的情况

```
agent = Agent("bot", tools=[search])
agent.input("Find Python docs")
```

### 复杂的情况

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

两种写法都可以。先从简单的开始，需要时再增加复杂度。

ConnectOnion：AI 智能体 = 提示词 + 函数

就这些，这就是整个框架。去做点有用的东西吧。
