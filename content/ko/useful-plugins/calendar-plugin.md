---
title: "Python 에이전트용 캘린더 승인 플러그인 | ConnectOnion"
description: "에이전트의 플러그인 목록에 calendar_plugin을 추가하면 캘린더를 변경하기 전에 사용자 승인을 받습니다."
heading: "calendar_plugin"
lead: "캘린더를 변경할 때 승인을 요구합니다"
source: "1bf766f4f82e"
anchors: ["what-it-does","create-events","update-events","delete-events","create-meetings","quick-start","protected-operations","approval-options","how-it-works","events-used","related","source"]
---

## 하는 일

이 플러그인은 캘린더를 변경하기 전에 미리 보기를 보여 주고 확인을 요청합니다.

### 일정 만들기

제목, 시간, 참석자(초대장을 받게 됩니다!)를 보여 줍니다

### 일정 업데이트

무엇이 바뀌는지 보여 줍니다(시간, 참석자 등)

### 일정 삭제

삭제하면 되돌릴 수 없다고 경고합니다

### 회의 만들기

참석자에게 알림이 가는 Google Meet

## 빠른 시작

```python
from connectonion import Agent, GoogleCalendar
from connectonion.useful_plugins import calendar_plugin

calendar = GoogleCalendar()  # Requires OAuth: co auth google

agent = Agent("scheduler", tools=[calendar], plugins=[calendar_plugin])

agent.input("Schedule a meeting with John tomorrow at 2pm")
```

```text
┌─ Create Event ─────────────────────────┐
│ Title: Meeting with John               │
│ Start: 2024-01-15 14:00                │
│ End: 2024-01-15 15:00                  │
│ Attendees: john@example.com            │
│            (will receive invite!)      │
└────────────────────────────────────────┘
Proceed with create event?
> Yes, create event
> Auto approve all calendar actions this session
> No, tell agent what I want
```

원하는 대로 수정하고 싶으신가요? [`co copy calendar_plugin`](/cli)을 실행해 편집할 수 있는 사본을 받으세요.

## 보호되는 작업

다음 캘린더 메서드에는 승인이 필요합니다.

| 메서드 | 동작 | 미리 보기 내용 |
| --- | --- | --- |
| `create_event` | 캘린더 일정 만들기 | 제목, 시간, 참석자, 장소 |
| `create_meet` | Google Meet 만들기 | 제목, 시간, 참석자 |
| `update_event` | 기존 일정 수정 | 일정 ID, 바뀐 필드 |
| `delete_event` | 일정 삭제 | 일정 ID, 경고 메시지 |

`list_events`, `get_event`, `search_events` 같은 읽기 전용 작업은 자동으로 허용됩니다.

## 승인 옵션

- **Yes, {action}**: 이 작업만 진행합니다
- **Auto approve all calendar actions this session**: 이 세션의 모든 캘린더 작업에서 승인을 건너뜁니다
- **No, tell agent what I want**: 거부하고 다른 지시를 내립니다

## 동작 방식

```python
WRITE_METHODS = ('create_event', 'create_meet', 'update_event', 'delete_event')

@before_each_tool
def check_calendar_approval(agent):
    pending = agent.current_session.get('pending_tool')
    if not pending:
        return

    tool_name = pending['name']
    if tool_name not in WRITE_METHODS:
        return

    # Skip if all actions auto-approved
    if agent.current_session.get('calendar_approve_all', False):
        return

    args = pending['arguments']

    # Build preview based on action type
    preview = Text()
    if tool_name == 'create_event':
        preview.append(f"Title: {args.get('title')}\n")
        preview.append(f"Start: {args.get('start_time')}\n")
        if args.get('attendees'):
            preview.append(f"Attendees: {args['attendees']} (will receive invite!)\n")
        # ...

    # Show preview and get choice
    console.print(Panel(preview, title=f"[yellow]{action}[/yellow]"))

    choice = pick(f"Proceed with {action}?", options)

    if choice == "No, tell agent what I want":
        feedback = input("What do you want instead? ")
        raise ValueError(f"User feedback: {feedback}")
```

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `before_each_tool` | check_calendar_approval | 캘린더 변경 미리 보기와 승인 |

## 관련 문서

**Google Calendar 도구**

GoogleCalendar 도구를 알아보세요

**Gmail 플러그인**

이메일을 위한 비슷한 승인 절차

## 소스

`connectonion/useful_plugins/calendar_plugin.py`

```python
# Bundle as plugin
calendar_plugin = [
    check_calendar_approval,
]
```
