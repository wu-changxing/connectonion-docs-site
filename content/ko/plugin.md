---
title: "에이전트 플러그인 시스템 | ConnectOnion"
description: "ConnectOnion 플러그인은 에이전트의 동작을 확장하는 이벤트 핸들러 목록입니다. 내장 플러그인을 쓰거나 직접 만드세요. plugins=[skills, tool_approval]로 추가하며, 라이프사이클 훅 12개에서 실행됩니다."
heading: "플러그인"
lead: "플러그인은 재사용할 수 있는 이벤트 핸들러입니다. 기능을 묶어 여러 에이전트에서 다시 쓰세요."
source: "6b5191092080"
anchors: ["quick-start","what-is-a-plugin","plugin-vs-onevents","built-in-plugins","writing-custom-plugins","reusing-plugins","next-steps","events","llmdo","examples"]
---

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act

agent = Agent("assistant", tools=[search], plugins=[re_act])
agent.input("Search for Python")
# 💭 Planning: Will search for Python info first.
# ... tool executes ...
# 🤔 Reflecting: Found Python basics, task complete.
```

## 플러그인이란?

플러그인은 이벤트 핸들러 목록입니다.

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

## 플러그인과 on_events 비교

```python
# on_events: one list (custom for this agent)
agent = Agent("a", on_events=[after_llm(handler)])

# plugins: list of lists (reusable across agents)
agent = Agent("a", plugins=[re_act, logger])
```

## 내장 플러그인

| 플러그인 | 목적 | 문서 |
| --- | --- | --- |
| re_act | 계획 + 되돌아보기(ReAct 패턴) | [문서](/useful-plugins/re-act) |
| auto_compact | 컨텍스트가 90%에 이르면 자동 압축. 토큰 한도에 걸리지 않게 합니다 | [문서](/useful-plugins/auto-compact) |
| subagents | task() 도구로 AGENT.md 파일의 하위 에이전트를 불러옵니다 | [문서](/useful-plugins/subagents) |
| ulw | Ultra Light Work. 웹 UI에서 쓰는 자율 모드 | [문서](/useful-plugins/ulw) |
| ui_stream | 완료 이벤트를 WebSocket으로 UI에 스트리밍 | [문서](/useful-plugins/ui-stream) |
| tool_approval | 도구를 호출할 때마다 먼저 사용자 승인을 요구 | [문서](/useful-plugins/tool-approval) |
| shell_approval | 셸 명령을 실행하기 전에 승인 | [문서](/useful-plugins/shell-approval) |
| prefer_write_tool | 에이전트가 bash 대신 FileTools.write()를 쓰도록 유도 | [문서](/useful-plugins/prefer-write-tool) |
| system_reminder | LLM 컨텍스트에 시스템 알림을 주입 | [문서](/useful-plugins/system-reminder) |
| image_result_formatter | 비전 모델에 맞게 이미지 형식을 변환 | [문서](/useful-plugins/image-result-formatter) |
| eval | 디버깅을 위한 작업 평가 | [문서](/useful-plugins/eval) |

```python
from connectonion.useful_plugins import re_act, eval, image_result_formatter, shell_approval

# Combine plugins
agent = Agent("assistant", plugins=[re_act, image_result_formatter])
```

## 플러그인 직접 만들기

간단한 예제: 도구를 실행할 때마다 로그 남기기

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

더 복잡한 플러그인을 만들려면 [이벤트](/on_events)에서 쓸 수 있는 이벤트 훅을 확인하세요.

## 플러그인 재사용하기

```python
# Define once
logger = [after_each_tool(log_tool)]

# Use across agents
researcher = Agent("researcher", tools=[search], plugins=[logger])
writer = Agent("writer", tools=[generate], plugins=[logger])
```

## 다음 단계

### 이벤트

쓸 수 있는 이벤트 훅

### llm_do

핸들러에서 LLM 쓰기

### 예제

더 많은 예제
