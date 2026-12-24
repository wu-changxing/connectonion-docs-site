---
title: "ReAct 推理插件：Python 智能体 | ConnectOnion"
description: "把 re_act 加到 Agent 的插件里，用“推理 + 行动”的循环组织模型推理和工具执行。"
heading: "re_act"
lead: "用于智能体的 ReAct（推理 + 行动）模式"
source: "7c9da7a7137f"
anchors: ["what-it-does","acknowledge-afteruserinput","reflect-aftertools","quick-start","how-it-works","1-acknowledge-phase","2-reflection-phase","combined-with-eval-plugin","events-used","source"]
---

## 它做什么

`re_act` 插件实现了 ReAct 模式：

### 确认（after_user_input）

采取任何行动之前，智能体先用 1-2 句话复述请求，表明自己理解了。规划本身留给主智能体。

### 反思（after_tools）

每次执行工具后，智能体反思结果，并决定下一步。

## 快速开始

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act

def search(query: str) -> str:
    """Search the web for information."""
    return f"Results for '{query}': Python is a programming language..."

agent = Agent("assistant", tools=[search], plugins=[re_act])

agent.input("Search for Python and explain what it is")
```

```text
💭 I'll search for information about Python, then explain what it is based on the results.
[Tool: search("Python")]
💭 The search returned that Python is a programming language. I now have enough context to explain.
Python is a high-level, interpreted programming language known for its simplicity...
```

想自己修改？运行 [`co copy re_act`](/cli)，得到一份可以编辑的副本。

## 工作原理

### 1. 确认阶段

收到用户输入后，插件会确认这个请求（不是计划，只是表明已经理解）：

```python
# Internal: acknowledge_request handler
@after_user_input
def acknowledge_request(agent):
    user_prompt = agent.current_session.get('user_prompt', '')
    conversation = _format_conversation(agent.current_session.get('messages', []))

    ack = llm_do(
        f"Conversation so far:\n{conversation}\n\nCurrent user input: {user_prompt}\n\nAcknowledge this request (1-2 sentences):",
        model="co/gemini-3.7-flash",
        system_prompt=ACKNOWLEDGE_PROMPT
    )

    agent.current_session['intent'] = ack
    agent.current_session['messages'].append({
        'role': 'assistant',
        'content': ack
    })
```

### 2. 反思阶段

每一批工具执行完后，插件会反思最近的结果：

```python
# Uses the built-in reflect handler from useful_events_handlers
@after_tools
def reflect(agent):
    trace = agent.current_session['trace'][-1]

    if trace['type'] != 'tool_result':
        return

    tool_name = trace['name']
    tool_args = trace['args']

    if trace['status'] == 'success':
        reflection = llm_do(
            f"Action: {tool_name}({tool_args})\nResult: {str(trace['result'])[:300]}\nWhat did we learn? What's next?",
            model="co/gemini-3.7-flash"
        )
        agent.current_session['messages'].append({
            'role': 'assistant',
            'content': reflection
        })
```

## 和 eval 插件搭配

调试和测试时，可以搭配 `eval` 插件：

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, eval

# ReAct provides planning, eval provides evaluation at completion
agent = Agent("assistant", tools=[search], plugins=[re_act, eval])

agent.input("Search for Python")
# Output includes:
# Acknowledge: "I'll search for Python information and explain it to you."
# [Tool execution]
# Reflection: We learned Python is a programming language
# ✓ Evaluation: Task complete - found and understood Python info
```

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `after_user_input` | acknowledge_request | 确认用户的请求 |
| `after_tools` | reflect | 反思工具结果 |

## 源代码

`connectonion/useful_plugins/re_act.py`

```python
# The plugin is just a list of event handlers
re_act = [acknowledge_request, reflect]
```
