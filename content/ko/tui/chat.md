---
title: "AI 에이전트용 Python 터미널 채팅 | ConnectOnion"
description: "Chat(agent=agent)을 만들고 chat.run()을 호출하면 슬래시 명령과 실시간 모델 상태 표시를 갖춘 터미널 대화를 시작할 수 있습니다."
heading: "채팅"
lead: "AI 에이전트를 위한 모든 기능을 갖춘 터미널 채팅 인터페이스"
source: "fb5a623da0d0"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","custom-commands","status-bar","customizing","example-gmail-agent","included-widgets"]
---

## 빠른 시작

```python
from connectonion import Agent
from connectonion.tui import Chat

agent = Agent("assistant", tools=[search, analyze])

chat = Chat(agent=agent)
chat.run()
```

```text
🤖 assistant    ● Ready    gpt-4o

┌─────────────────────────────────────────┐
│ Type a message... (/ for commands)      │
└─────────────────────────────────────────┘
Enter send  •  Ctrl+D quit
```

## 설치

```bash
pip install connectonion
```

Textual과 textual-autocomplete도 함께 설치됩니다.

## 매개변수

| 매개변수 | 타입 | 설명 |
| --- | --- | --- |
| agent | Agent | ConnectOnion 에이전트 인스턴스 |
| handler | Callable | 사용자 지정 메시지 핸들러(agent 대신 사용) |
| title | str | 앱 제목. 에이전트가 없으면 상태 표시줄의 이름으로도 쓰임 |
| subtitle | str | 앱 부제목. 기본값은 에이전트의 모델 |
| welcome | str | 환영 메시지(마크다운 지원) |
| hints | list[str] | 푸터 힌트 |
| triggers | dict | 자동 완성 트리거(/, @) |
| on_error | Callable | 예외를 받아 표시할 메시지를 반환 |
| status_segments | list | 이전 버전용 옵션. 상태 표시줄에는 대신 에이전트 이름, 상태, 모델이 표시됨 |

## 생각 중 표시

LLM을 호출하고 도구를 실행하는 동안 진행 상황을 실시간으로 보여 줍니다.

LLM이 생각하는 동안:

```
⠹ Thinking... 5s (usually 3-10s)
```

도구를 실행하는 동안:

```
⠹ Search emails in inbox
  └─ search_emails("aaron")
```

설명(무슨 일이 일어나는지)과 함수 호출(기술적인 세부 정보)을 보여 줍니다.

## 자동 완성 트리거

```python
from connectonion.tui import Chat, CommandItem
from textual_autocomplete import DropdownItem

chat = Chat(
    agent=agent,
    triggers={
        "/": [
            CommandItem(main="/help", prefix="?", id="/help"),
            CommandItem(main="/model", prefix="*", id="/model"),
            CommandItem(main="/quit", prefix="→", id="/quit"),
        ],
        "@": [
            DropdownItem(main="John", id="@john@example.com"),
            DropdownItem(main="Jane", id="@jane@example.com"),
        ],
    }
)
```

## 사용자 지정 명령

트리거는 텍스트만 채워 줍니다. 슬래시 명령마다 핸들러를 등록하지 않으면 Chat이 "Unknown command"라고 답합니다. `/quit`, `/exit`, `/q`는 내장되어 있습니다.

```python
chat = Chat(agent=agent)

def show_help(text):
    return "Available commands: /help, /model"

def show_model(text):
    return f"Model: {agent.llm.model}"

chat.command("/help", show_help)
chat.command("/model", show_model)

chat.run()
```

## 상태 표시줄

실시간 정보를 3열 레이아웃으로 보여 줍니다.

```
🤖 assistant    ◐ Thinking (1/100)    gpt-4o  1,234 tok (234 new · 1,000 cached)  $0.0012
```

- **왼쪽:** 에이전트 이름
- **가운데:** 현재 상태와 반복 횟수
- **오른쪽:** 모델, 그리고 첫 모델 호출 이후에는 토큰 수와 비용

## 원하는 대로 수정하기

Chat 컴포넌트를 복사해 수정하세요.

```bash
# Copy to ./tui/chat.py
co copy chat

# Then customize
from tui.chat import Chat, ThinkingIndicator

class MyThinkingIndicator(ThinkingIndicator):
    frames = ["◐", "◓", "◑", "◒"]  # Custom spinner
```

## 예제: Gmail 에이전트

```python
from connectonion import Agent
from connectonion.tui import Chat, CommandItem
from connectonion.useful_tools import Gmail

gmail = Gmail()
agent = Agent("gmail-agent", tools=[gmail])

chat = Chat(
    agent=agent,
    title="Gmail Agent",
    welcome="**Gmail Assistant**\n\nI can search, read, and send emails.",
    hints=["/ commands", "Enter send"],
    triggers={
        "/": [
            CommandItem(main="/inbox", prefix="📥", id="/inbox"),
            CommandItem(main="/sent", prefix="📤", id="/sent"),
        ]
    }
)

chat.command("/inbox", lambda text: gmail.read_inbox())
chat.command("/sent", lambda text: gmail.get_sent_emails())

chat.run()
```

## 포함된 위젯

| 위젯 | 목적 |
| --- | --- |
| ChatStatusBar | 위쪽 상태 표시줄 |
| HintsFooter | 아래쪽 힌트 |
| WelcomeMessage | 처음에 나오는 환영 메시지 |
| UserMessage | 사용자 메시지 말풍선 |
| AssistantMessage | 에이전트 응답 |
| ThinkingIndicator | 처리 중 애니메이션 |
| TriggerAutoComplete | 트리거 기반 자동 완성 |

```python
from connectonion.tui import (
    Chat,
    ChatStatusBar,
    ThinkingIndicator,
    TriggerAutoComplete,
)
```
