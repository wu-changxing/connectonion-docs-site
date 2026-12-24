---
title: "re_act：ReAct 推論プラグイン | ConnectOnion"
description: "Agent のプラグインに re_act を追加すると、モデルの推論とツールの実行を、Reason + Act（考えて動く）のループで組み立てられます。"
heading: "re_act"
lead: "賢いエージェントのための ReAct（Reason + Act）パターン"
source: "7c9da7a7137f"
anchors: ["what-it-does","acknowledge-afteruserinput","reflect-aftertools","quick-start","how-it-works","1-acknowledge-phase","2-reflection-phase","combined-with-eval-plugin","events-used","source"]
---

## 機能

`re_act` プラグインは、ReAct パターンを実装しています。

### 依頼の受け止め（after_user_input）

エージェントは行動する前に、依頼を理解したことを 1〜2 文で伝えます。計画を立てるのは、メインのエージェントに任せます。

### 振り返り（after_tools）

ツールを実行するたびに、エージェントは結果を振り返り、次の手順を決めます。

## クイックスタート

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

カスタマイズしたいときは、[`co copy re_act`](/cli) を実行すると、編集できるコピーが手に入ります。

## 仕組み

### 1. 受け止めの段階

ユーザーの入力を受け取ると、プラグインは依頼を受け止めます（計画ではなく、理解したことを伝えるだけです）。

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

### 2. 振り返りの段階

一括で実行したツールが終わるたびに、プラグインは直近の結果を振り返ります。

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

## eval プラグインと組み合わせる

デバッグやテストでは、`eval` プラグインと組み合わせます。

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

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `after_user_input` | acknowledge_request | ユーザーの依頼を受け止める |
| `after_tools` | reflect | ツールの結果を振り返る |

## ソース

`connectonion/useful_plugins/re_act.py`

```python
# The plugin is just a list of event handlers
re_act = [acknowledge_request, reflect]
```
