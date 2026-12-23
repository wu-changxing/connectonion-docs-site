---
title: "eval 插件：评测和调试智能体提示词 | ConnectOnion"
description: "开发智能体时加上 eval 插件，评估任务结果，检查提示词和工具的表现。"
heading: "eval"
lead: "调试和测试智能体的提示词与工具"
source: "5aed505e096b"
anchors: ["what-it-does","generate-expected-afteruserinput","evaluate-oncomplete","quick-start","combined-with-react","one-evaluation-per-turn","how-it-works","1-generate-expected","2-evaluate-completion","events-used","use-cases","source"]
---

评估需要主动开启。普通的 `co ai` 会话只保留有限的记录，方便近期调试，不会发起评分调用。用 `co ai --eval` 开启完成度评分。

## 它做什么

`eval` 插件帮你在开发时调试智能体：

### 生成预期结果（after_user_input）

每个用户轮次生成一次“应该发生什么”，除非这一轮已经有别的插件设置过。

### 评估（on_complete）

智能体完成后，评估任务是否真的完成了。

## 快速开始

```python
from connectonion import Agent
from connectonion.useful_plugins import eval

def calculate(expression: str) -> str:
    """Calculate a math expression."""
    return str(eval(expression))

agent = Agent("assistant", tools=[calculate], plugins=[eval])

agent.input("What is 25 * 4?")
```

```text
[Expected: Should calculate 25 * 4 and return 100]
[Tool: calculate("25 * 4")]
Result: 100
/evaluating...
✓ Task complete: Calculated 25 * 4 = 100, which matches the expected result.
```

想自己修改？运行 [`co copy eval`](/cli)，得到一份可以编辑的副本。

## 和 re_act 搭配

用 `re_act` 处理意图和反思，再让 `eval` 独立判断这一轮是否完成：

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, eval

agent = Agent("assistant", tools=[search], plugins=[re_act, eval])

agent.input("Search for Python tutorials")
# re_act: Understands the request and reflects after tools
# eval: Generates this turn's expected outcome and evaluates completion
```

## 每轮只评估一次

继续进行的会话会把之前的消息和轨迹条目保留为对话上下文。评估依据的范围更小：从当前轮次的 `user_input` 条目开始，只包含这一轮的工具结果和最终回复。

每次有新的用户输入，预期结果和判定也会重新生成。所以，之前请求里用过的工具，不会让下一次请求出现错误的通过或失败。

## 工作原理

### 1. 生成预期结果

```python
@after_user_input
def generate_expected(agent):
    # Eval first refreshes its transient state for this Agent turn.
    # Preserve an expected outcome another plugin set for this turn.
    if agent.current_session.get('expected'):
        return

    user_prompt = agent.current_session.get('user_prompt', '')
    tool_names = agent.tools.names()

    expected = llm_do(
        f"User request: {user_prompt}\nTools: {tool_names}\nWhat should happen?",
        model="co/gemini-3.7-flash"
    )

    agent.current_session['expected'] = expected
```

### 2. 评估完成情况

```python
@on_complete
def evaluate_completion(agent):
    user_prompt = agent.current_session.get('user_prompt', '')
    result = agent.current_session.get('result', '')
    expected = agent.current_session.get('expected', '')
    trace = current_turn_trace(agent)

    # Summarize actions taken
    actions = [f"- {t['name']}: {t['result'][:100]}"
               for t in trace if t['type'] == 'tool_result']

    evaluation = llm_do(
        f"Request: {user_prompt}\nExpected: {expected}\n"
        f"Actions: {actions}\nResult: {result}\n"
        f"Is this complete?",
        model="co/gemini-3.7-flash"
    )

    agent.current_session['evaluation'] = evaluation
    agent.logger.print(f"✓ {evaluation}")
```

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `after_user_input` | generate_expected | 设置预期结果 |
| `on_complete` | evaluate_completion | 评估任务是否完成 |

## 用途

- **开发**：确认智能体正确完成了任务
- **测试**：自动评估智能体的回复
- **调试**：找出不完整或不正确的工具使用

## 源代码

`connectonion/useful_plugins/eval.py`

```python
# The plugin is just a list of event handlers
eval = [generate_expected, evaluate_completion]
```
