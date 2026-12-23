---
title: "Python 에이전트용 ReAct 추론 플러그인 | ConnectOnion"
description: "Agent 플러그인에 re_act를 추가해 모델의 추론과 도구 실행을 ReAct(Reason + Act) 루프로 구성하세요."
heading: "re_act"
lead: "똑똑한 에이전트를 위한 ReAct(Reason + Act) 패턴"
source: "7c9da7a7137f"
anchors: ["what-it-does","acknowledge-afteruserinput","reflect-aftertools","quick-start","how-it-works","1-acknowledge-phase","2-reflection-phase","combined-with-eval-plugin","events-used","source"]
---

## 하는 일

`re_act` 플러그인은 ReAct 패턴을 구현합니다.

### 요청 확인(after_user_input)

에이전트가 행동하기 전에 요청을 이해했음을 보여 주는 한두 문장으로 답합니다. 계획 자체는 메인 에이전트에 맡깁니다.

### 되돌아보기(after_tools)

도구를 실행할 때마다 에이전트가 결과를 되돌아보고 다음 단계를 정합니다.

## 빠른 시작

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

원하는 대로 수정하고 싶으신가요? [`co copy re_act`](/cli)를 실행해 편집할 수 있는 사본을 받으세요.

## 동작 방식

### 1. 요청 확인 단계

사용자 입력을 받으면 플러그인이 요청을 확인합니다(계획이 아니라 이해했다는 확인일 뿐입니다).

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

### 2. 되돌아보기 단계

도구 묶음이 실행될 때마다 플러그인이 가장 최근 결과를 되돌아봅니다.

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

## eval 플러그인과 함께 쓰기

디버깅과 테스트에는 `eval` 플러그인과 함께 쓰세요.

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

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `after_user_input` | acknowledge_request | 사용자가 무엇을 요청하는지 확인 |
| `after_tools` | reflect | 도구 결과 되돌아보기 |

## 소스

`connectonion/useful_plugins/re_act.py`

```python
# The plugin is just a list of event handlers
re_act = [acknowledge_request, reflect]
```
