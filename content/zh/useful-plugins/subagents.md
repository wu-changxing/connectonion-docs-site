---
title: "subagents 插件：子智能体分工 | ConnectOnion"
description: "启动专门的子智能体来处理特定任务。把工作交给专注的智能体，它们有自己的工具、模型和系统提示词。"
heading: "subagents"
lead: "启动专门的子智能体来处理特定任务。把工作交给专注的智能体，它们有自己的工具、模型和系统提示词。"
source: "d692a5758387"
anchors: ["quick-start","agentmd-format","agent-discovery","events-used"]
---

父智能体调用 `task(prompt, agent_type)` → 子智能体运行并返回结果。自带内置智能体。

## 快速开始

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

## AGENT.md 格式

在 `.co/agents/name/AGENT.md` 创建文件：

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

| 字段 | 是否必填 | 说明 |
| --- | --- | --- |
| name | 是 | 智能体标识（在 task() 调用里使用） |
| description | 是 | 父智能体选择子智能体时会看到 |
| model | 否 | 默认：co/gemini-3.7-flash |
| max_iterations | 否 | 默认：10 |
| tools | 否 | 提供给子智能体的工具名列表 |

可用的工具名：

glob, grep, read_file, edit, multi_edit, write, bash, WebFetch, Memory, Browser

## 发现智能体

按以下优先级查找智能体：

```bash
.co/agents/{name}/AGENT.md      # Project-level (highest priority)
~/.co/agents/{name}/AGENT.md    # User-level
builtin/{name}/AGENT.md         # Built-in agents (lowest priority)
```

项目级智能体会覆盖内置智能体。`co ai` 自带内置智能体，用于浏览代码库、规划等常见任务。

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `on_agent_ready` | initialize_subagents | 发现智能体，注册 task() 工具 |
