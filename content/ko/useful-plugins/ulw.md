---
title: "ulw 플러그인: 에이전트 자율 실행 루프 | ConnectOnion"
description: "ulw로 체크포인트나 턴 제한에 이를 때까지 에이전트 턴을 연속으로 실행하세요. 자율 실행 동작을 명시적으로 켜서 씁니다."
heading: "ulw"
lead: "Ultra Light Work는 체크포인트에 이를 때까지 승인을 요청하지 않고 에이전트가 턴을 거듭하며 계속 일하는 자율 모드입니다."
source: "505cae23a5a5"
anchors: ["usage","triggering-ulw-mode","from-the-web-ui","programmatically","turn-checkpoints","updating-goal-mid-session","events-used"]
---

에이전트에 "그냥 해 줘"라고 맡기세요. 승인 요청도, 방해도 없습니다. 작업이 끝나거나 턴 제한에 이를 때까지 일합니다.

## 사용법

```python
from connectonion import Agent
from connectonion.useful_plugins import tool_approval, ulw

# ulw requires tool_approval to work
agent = Agent("worker", plugins=[tool_approval, ulw], model="co/claude-opus-4-5")
```

ULW 모드는 `skip_tool_approval` 플래그를 설정해 `tool_approval` 플러그인이 모든 확인을 건너뛰게 합니다.

## ULW 모드 켜기

### 웹 UI에서

`co ai`의 모드 선택기에서 ULW 모드로 전환하세요. 프런트엔드가 다음을 보냅니다.

```json
{ "type": "mode_change", "mode": "ulw", "turns": 10 }
```

### 코드에서

```python
from connectonion.useful_plugins.ulw import handle_ulw_mode_change

handle_ulw_mode_change(agent, turns=10)
agent.input("Refactor all Python files to use type annotations")
```

## 턴 체크포인트

에이전트가 `ulw_turns`에 이르면 일시 정지하고 프런트엔드가 다음을 받습니다.

```json
{ "type": "ulw_turns_reached", "turns_used": 10, "max_turns": 10 }
```

사용자는 다음과 같이 응답할 수 있습니다.

`{ "action": "continue", "turns": 10 }`

N턴을 더 늘려 계속 진행합니다

`{ "action": "switch_mode", "mode": "safe" }`

안전 모드로 돌아갑니다(승인 요청이 다시 켜짐)

## 세션 도중에 목표 바꾸기

에이전트가 일하는 동안 `prompt_update` 메시지를 보내 방향을 조정하세요.

```json
{ "type": "prompt_update", "prompt": "Focus on the authentication module" }
```

각 LLM 호출 전에 시스템 프롬프트에 주입됩니다. 에이전트는 이후 모든 턴에서 바뀐 목표를 기억합니다.

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `on_complete` | ulw_keep_working | 턴이 남아 있으면 다음 턴 시작 |
| `before_iteration` | poll_prompt_update | 프런트엔드에서 온 목표 변경 확인 |
| `before_llm` | inject_ulw_prompt | 현재 목표를 시스템 프롬프트에 주입 |
