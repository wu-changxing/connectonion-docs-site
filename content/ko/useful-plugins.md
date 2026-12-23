---
title: "내장 플러그인 | ConnectOnion"
description: "ConnectOnion 내장 플러그인: skills(슬래시 명령), tool_approval(웹 UI), re_act(ReAct 추론), eval, subagents, auto_compact 등. plugins=[...]로 어떤 에이전트에든 추가하세요."
heading: "유용한 플러그인"
lead: "connectonion.useful_plugins에 미리 만들어 둔 플러그인"
source: "e5508367716c"
anchors: ["what-is-a-plugin","react-pattern","task-evaluation","image-result-formatter","gmail-plugin","calendar-plugin","shell-approval","watch-events","system-reminder","combining-plugins","customizing-plugins","build-your-own-plugin"]
---

## 플러그인이란?

플러그인은 재사용할 수 있는 이벤트 핸들러 목록입니다. `plugins=[...]`를 쓰면 미리 만들어진 기능을 어떤 에이전트에든 추가할 수 있습니다.

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, image_result_formatter

# Combine multiple plugins
agent = Agent(
    "assistant",
    tools=[search, screenshot],
    plugins=[re_act, image_result_formatter]
)
```

직접 플러그인을 만드는 방법은 [플러그인 시스템 문서](/plugin)를 참고하세요.

### ReAct 패턴

`re_act`

행동하기 전에 사용자의 요청을 확인하고, 도구 호출 묶음이 끝날 때마다 알게 된 내용을 되돌아봅니다

에이전트가 행동하기 전에 단계별로 추론해야 할 때 쓰세요. 여러 단계로 된 작업의 정확도가 올라갑니다.

- 설정 불필요
- after_user_input (acknowledge)
- after_tools (reflect)

### 작업 평가

`eval`

작업 실행 전에 기대 결과를 생성하고, 에이전트가 실제로 달성했는지 LLM이 판정합니다

에이전트가 작업을 제대로 끝냈는지 자동으로 합격/불합격을 매기고 싶을 때 쓰세요.

- 설정 불필요
- after_user_input (generate_expected)
- on_complete (evaluate_completion)

### 이미지 결과 포매터

`image_result_formatter`

도구 결과에 담긴 base64 이미지를 비전 모델(GPT-4o 등)에 맞게 자동으로 변환합니다

도구가 스크린샷이나 이미지를 반환하고, 비전 모델이 그것을 실제로 보게 하고 싶을 때 쓰세요.

설정 불필요 after_tools

### Gmail 플러그인

`gmail_plugin`

Gmail 연동 워크플로를 위해 미리 설정된 이벤트 핸들러

이메일 도우미를 만들 때 쓰세요. 읽기, 답장, 라벨 워크플로를 바로 처리합니다.

- Gmail 인증 필요
- before_each_tool (approval)
- after_each_tool (CRM sync)

### 캘린더 플러그인

`calendar_plugin`

캘린더 관리 워크플로를 위해 미리 설정된 이벤트 핸들러

일정 도우미를 만들 때 쓰세요. 일정 생성과 빈 시간 확인을 처리합니다.

Google 인증 필요 before_each_tool

### 셸 승인

`shell_approval`

안전을 위해 셸 명령을 실행하기 전에 사용자 확인을 요구합니다

에이전트가 프로덕션에서 셸 명령을 실행한다면 꼭 필요합니다. 실수로 파괴적인 작업을 하는 것을 막아 줍니다.

설정 불필요 before_each_tool

### 이벤트 감시

`watch_events`

가져온 외부 이벤트를 반복 경계에서 실행 중인 에이전트에 추가합니다

활동 중인 에이전트가 다음 모델 결정을 내리기 전에 새 이벤트 데이터를 봐야 할 때 쓰세요.

- 이벤트 소스 필요
- before_iteration
- after_iteration

### 시스템 리마인더

`system_reminder`

도구 결과에 상황에 맞는 안내를 넣어 에이전트의 행동을 유도합니다

에이전트가 같은 실수를 반복할 때 쓰세요. 도구를 호출할 때마다 바로잡는 안내를 넣습니다.

설정 불필요 after_each_tool

## 플러그인 조합하기

플러그인을 조합하면 강력한 에이전트 동작을 만들 수 있습니다.

```python
from connectonion import Agent
from connectonion.useful_plugins import (
    re_act,              # Planning + Reflection
    image_result_formatter,  # Vision support
    shell_approval       # Safety for shell commands
)

agent = Agent(
    "devops_assistant",
    tools=[run_command, screenshot, analyze],
    plugins=[re_act, image_result_formatter, shell_approval]
)

# Now the agent will:
# 1. Plan before acting (re_act)
# 2. Format images for vision models (image_result_formatter)
# 3. Ask for approval before shell commands (shell_approval)
# 4. Reflect after tool execution (re_act)
```

## 플러그인 수정하기

내장 플러그인을 고쳐야 하나요? 프로젝트로 복사하세요.

```bash
# Copy a plugin to your project
co copy re_act

# Copy multiple plugins
co copy re_act shell_approval eval
```

```text
✓ Copied: ./plugins/re_act.py
✓ Copied: ./plugins/shell_approval.py
✓ Copied: ./plugins/eval.py
```

그런 다음 로컬 사본을 import해서 수정하세요.

```python
# Before (from package)
from connectonion.useful_plugins import re_act

# After (from your copy)
from plugins.re_act import re_act  # Customize freely!
```

자세한 내용은 [co copy](/cli)를 참고하세요.

## 나만의 플러그인 만들기

이벤트 시스템으로 사용자 지정 플러그인을 만드는 방법을 알아보세요

[플러그인 시스템 문서](/plugin)
