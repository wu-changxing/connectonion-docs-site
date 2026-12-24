---
title: "插件系统：扩展 AI 智能体的行为 | ConnectOnion"
description: "ConnectOnion 插件是一组事件处理函数，用来扩展智能体的行为。可以用内置插件，也可以自己写。用 plugins=[skills, tool_approval] 添加，在 12 个生命周期钩子上触发。"
heading: "插件"
lead: "插件是可以重复使用的事件处理函数。把能力打包好，在多个智能体之间复用。"
source: "6b5191092080"
anchors: ["quick-start","what-is-a-plugin","plugin-vs-onevents","built-in-plugins","writing-custom-plugins","reusing-plugins","next-steps","events","llmdo","examples"]
---

## 快速开始

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act

agent = Agent("assistant", tools=[search], plugins=[re_act])
agent.input("Search for Python")
# 💭 Planning: Will search for Python info first.
# ... tool executes ...
# 🤔 Reflecting: Found Python basics, task complete.
```

## 什么是插件？

插件就是一组事件处理函数：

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

## 插件与 on_events 对比

```python
# on_events: one list (custom for this agent)
agent = Agent("a", on_events=[after_llm(handler)])

# plugins: list of lists (reusable across agents)
agent = Agent("a", plugins=[re_act, logger])
```

## 内置插件

| 插件 | 用途 | 文档 |
| --- | --- | --- |
| re_act | 规划 + 反思（ReAct 模式） | [文档](/useful-plugins/re-act) |
| auto_compact | 用量到 90% 时自动压缩上下文，避免触及 token 上限 | [文档](/useful-plugins/auto-compact) |
| subagents | 通过 task() 工具，从 AGENT.md 文件加载子智能体 | [文档](/useful-plugins/subagents) |
| ulw | Ultra Light Work：网页界面里的自主模式 | [文档](/useful-plugins/ulw) |
| ui_stream | 把完成事件通过 WebSocket 推送到界面 | [文档](/useful-plugins/ui-stream) |
| tool_approval | 每次调用工具前都要用户批准 | [文档](/useful-plugins/tool-approval) |
| shell_approval | 执行 shell 命令前先批准 | [文档](/useful-plugins/shell-approval) |
| prefer_write_tool | 鼓励智能体用 FileTools.write()，而不是 bash | [文档](/useful-plugins/prefer-write-tool) |
| system_reminder | 把系统提醒注入 LLM 上下文 | [文档](/useful-plugins/system-reminder) |
| image_result_formatter | 为视觉模型格式化图片 | [文档](/useful-plugins/image-result-formatter) |
| eval | 用于调试的任务评估 | [文档](/useful-plugins/eval) |

```python
from connectonion.useful_plugins import re_act, eval, image_result_formatter, shell_approval

# Combine plugins
agent = Agent("assistant", plugins=[re_act, image_result_formatter])
```

## 编写自定义插件

简单的例子：记录每次工具执行：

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

更复杂的插件，请看[事件](/on_events)里可用的事件钩子。

## 复用插件

```python
# Define once
logger = [after_each_tool(log_tool)]

# Use across agents
researcher = Agent("researcher", tools=[search], plugins=[logger])
writer = Agent("writer", tools=[generate], plugins=[logger])
```

## 接下来

### 事件

可用的事件钩子

### llm_do

在处理函数里使用 LLM

### 示例

更多示例
