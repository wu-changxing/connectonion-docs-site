---
title: "system_reminder 플러그인 | ConnectOnion"
description: "도구 결과에 상황에 맞는 안내를 주입합니다. ConnectOnion에서 system_reminder를 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "system_reminder"
lead: "도구 결과에 상황에 맞는 안내를 주입합니다"
source: "052741f173b3"
anchors: ["what-it-does","example-after-writing-code","quick-start","how-it-works","reminder-categories","reminder-file-format","frontmatter-fields","customizing","design-principles","gentle-not-forceful","contextual-not-spammy","events-used","source"]
---

## 하는 일

`system_reminder` 플러그인은 추가 API 호출 없이 도구 결과에 상황에 맞는 안내를 주입해 에이전트의 행동을 가볍게 유도합니다.

### 예: 코드를 작성한 뒤

```text
write_file("app.py", code)
    ↓
Result: "File written successfully"
    ↓
With system reminder: "File written successfully

    <system-reminder>
    Consider running tests to verify your changes.
    This is a gentle reminder - ignore if not applicable.
    </system-reminder>"
```

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_plugins import system_reminder

agent = Agent("assistant", tools=[write_file], plugins=[system_reminder])
```

원하는 대로 수정하고 싶으신가요? [`co copy system_reminder`](/cli)를 실행하면 내장 알림이 포함된, 편집할 수 있는 사본을 받습니다.

## 동작 방식

```
┌─────────────────────────────────────────────┐
│          SYSTEM REMINDER FLOW                │
├─────────────────────────────────────────────┤
│                                             │
│  1. Tool executes (e.g., write_file)        │
│                 ↓                           │
│  2. after_each_tool event fires             │
│                 ↓                           │
│  3. Plugin checks triggers:                 │
│     - tool name matches?                    │
│     - path pattern matches?                 │
│                 ↓                           │
│  4. If match: append system reminder        │
│                 ↓                           │
│  5. LLM sees result + system reminder       │
│                                             │
└─────────────────────────────────────────────┘
```

## 알림 범주

Claude Code의 패턴을 바탕으로 시스템 알림을 다섯 가지 범주로 나눕니다.

| 범주 | 목적 | 예시 |
| --- | --- | --- |
| 워크플로 유도 | 모범 사례를 가볍게 제안 | "Consider running tests" |
| 상태 알림 | 상태가 바뀌었음을 알림 | "You exited plan mode" |
| 외부 이벤트 | 외부 변경에 반응 | "File was modified by linter" |
| 다음 단계 | 다음에 할 일 안내 | "Verify your implementation" |
| 컨텍스트 주입 | 관련 정보 제공 | "This file contains secrets" |

## 알림 파일 형식

각 시스템 알림은 YAML 프런트매터가 있는 마크다운 파일입니다.

```markdown
---
name: test-reminder
triggers:
  - tool: write_file
    path_pattern: "*.py"
---

<system-reminder>
Consider running tests to verify your changes.
This is a gentle reminder - ignore if not applicable.
</system-reminder>
```

### 프런트매터 필드

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| `name` | 예 | 고유 식별자 |
| `triggers` | 예 | 실행 조건 목록 |
| `triggers[].tool` | 아니요 | 일치시킬 도구 이름 |
| `triggers[].path_pattern` | 아니요 | 파일 경로용 glob 패턴 |
| `triggers[].command_pattern` | 아니요 | 명령용 glob 패턴 |

## 원하는 대로 수정하기

플러그인과 내장 알림을 프로젝트에 복사하세요.

```bash
co copy system_reminder
```

```text
✓ Copied: ./plugins/system_reminder.py
✓ Copied: ./prompts/system-reminders/
```

그러면 다음 파일이 만들어집니다.

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

그런 다음 복사한 파일에서 import하고 새 알림을 추가하세요.

```python
from plugins.system_reminder import system_reminder
agent = Agent("assistant", plugins=[system_reminder])
```

## 설계 원칙

### 강요하지 않고 부드럽게

- ✓ "Consider running tests"
- ✗ "You MUST run tests now"

### 남발하지 않고 상황에 맞게

도구를 호출할 때마다가 아니라 관련이 있을 때만 실행하세요

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `after_each_tool` | inject_reminder | 조건에 맞는 알림을 도구 결과에 덧붙임 |

## 소스

`connectonion/useful_plugins/system_reminder.py`

```python
# The plugin is just a list of event handlers
system_reminder = [inject_reminder]
```
