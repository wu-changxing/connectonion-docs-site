---
title: "터미널 및 CLI 앱용 TUI 컴포넌트 | ConnectOnion"
description: "connectonion.tui의 Python 터미널 UI 컴포넌트입니다. 키보드 메뉴, 자동 완성 입력, 상태 표시줄, 에이전트 채팅을 바로 실행할 수 있는 예제로 살펴보세요."
heading: "터미널 UI(TUI) 컴포넌트"
lead: "connectonion.tui는 대화형 터미널 앱을 만드는 Python 패키지입니다. 키보드 메뉴, 자동 완성을 갖춘 텍스트 입력, 상태 표시줄, 에이전트용 채팅 화면이 들어 있습니다."
source: "6a50ab8b26e6"
anchors: ["install","quick-start","menu-input-and-status-bar","chat-with-an-agent","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference","typescript-tui"]
---

## 설치

```bash
pip install connectonion
```

Python 3.11 이상이 필요합니다. Rich와 Textual도 함께 설치됩니다.

## 빠른 시작

### 메뉴, 입력, 상태 표시줄

```python
from connectonion.tui import pick, Input, StatusBar
from rich.console import Console

console = Console()

# Single-select menu
choice = pick("Select model:", ["gpt-4", "claude-3", "gemini-pro"])

# Text input with file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()

# Status bar
status = StatusBar([
    ("model", "gpt-4", "magenta"),
    ("tokens", "1.2k", "green"),
])
console.print(status.render())
```

### 에이전트와 채팅하기

```python
from connectonion import Agent
from connectonion.tui import Chat

agent = Agent("assistant")

chat = Chat(
    agent=agent,
    title="Assistant",
    welcome="Ask me anything.",
    hints=["Enter send", "Ctrl+D quit"],
)
chat.run()
```

에이전트는 모델을 호출하므로 먼저 [빠른 시작](/quickstart)을 따라 모델 접근을 설정하세요. 모델 없이 화면만 시험해 보려면 에이전트 대신 `handler` 함수를 전달하세요.

```python
from connectonion.tui import Chat

Chat(handler=lambda text: f"You said: {text}", title="Echo").run()
```

## 아키텍처

# 데이터 흐름

```
User Input → TUI Component → Terminal (Rich / Textual) → User
     ↑                                    ↓
     └────────── Keyboard Events ─────────┘
```

`Chat`은 **Textual** 앱입니다. Textual이 전체 화면을 그리고 키보드 이벤트를 처리합니다.

`Input`, `pick`, `Dropdown`, `StatusBar`, `Footer`, `Divider`는 **Rich**로 렌더링합니다. `Input`과 `pick`은 `read_key`로 키를 읽으며, 이 함수는 터미널을 **raw 모드**로 전환합니다.

## 입력 컴포넌트

대화형 입력 요소

### 채팅

`Chat`

에이전트와 통합된 완전한 채팅 인터페이스

`Chat(agent=agent).run()`

### pick

`pick`

키보드로 이동하는 단일 선택 메뉴

`pick("Select model", ["gpt-4", "claude-3"])`

### Input

`Input`

트리거 기반 자동 완성을 갖춘 스마트 텍스트 입력

`Input(triggers={"@": FileProvider()}).run()`

### Dropdown

`Dropdown`

자동 완성 메뉴용 선택 목록 컴포넌트

`Dropdown(max_visible=5)`

## 표시 컴포넌트

화면 레이아웃 요소

### StatusBar

`StatusBar`

색이 있는 구간으로 나뉜 Powerline 스타일 상태 표시줄

`StatusBar([("model", "gpt-4", "magenta")])`

### Footer

`Footer`

팁과 힌트를 보여 주는 간단한 푸터

`Footer(["? help", "/ commands"])`

### Divider

`Divider`

간단한 가로 구분선

`Divider(width=40)`

## 유틸리티

도우미 함수와 프로바이더

### 퍼지 매칭

`fuzzy_match`

자동 완성을 위한 퍼지 매칭 유틸리티

`fuzzy_match("gp", "gpt-4")`

### 키보드 입력

`getch / read_key`

저수준 키보드 입력 기본 함수

`key = read_key() # "up", "down", etc.`

### 자동 완성 프로바이더

`Providers`

자동 완성용 데이터 프로바이더(FileProvider, StaticProvider)

`FileProvider(root="src/")`

## 빠른 참조

| 컴포넌트 | 목적 | Import |
| --- | --- | --- |
| [Chat](/tui/chat) | 에이전트와 연결된 완전한 채팅 인터페이스 | `from connectonion.tui import Chat` |
| [Input](/tui/input) | 자동 완성을 갖춘 텍스트 입력 | `from connectonion.tui import Input` |
| [pick](/tui/pick) | 단일 선택 메뉴 | `from connectonion.tui import pick` |
| [Dropdown](/tui/dropdown) | 드롭다운 메뉴 | `from connectonion.tui import Dropdown` |
| [StatusBar](/tui/status-bar) | Powerline 스타일 상태 표시 | `from connectonion.tui import StatusBar` |
| [Footer](/tui/footer) | 도움말 텍스트가 있는 푸터 | `from connectonion.tui import Footer` |
| [Divider](/tui/divider) | 시각적 구분선 | `from connectonion.tui import Divider` |
| [fuzzy](/tui/fuzzy) | 퍼지 매칭 | `from connectonion.tui import fuzzy_match` |
| [keys](/tui/keys) | 키보드 입력 | `from connectonion.tui import getch` |
| [providers](/tui/providers) | 자동 완성 데이터 소스 | `from connectonion.tui import FileProvider` |

## TypeScript TUI를 찾고 있나요?

ConnectOnion은 TypeScript TUI를 제공하지 않습니다. 이 페이지의 컴포넌트는 Python 전용입니다.

TypeScript로 터미널 UI를 만들려면 [Ink](https://github.com/vadimdemedes/ink)나 [OpenTUI](https://opentui.com)를 살펴보세요. 둘 다 ConnectOnion과는 별개의 프로젝트입니다.

ConnectOnion에는 [TypeScript SDK](https://github.com/openonion/connectonion-ts)가 있습니다. TypeScript 앱을 Python으로 작성한 에이전트에 연결하는 SDK이며, 터미널 컴포넌트는 없습니다. 사용법은 [connect() 페이지](/connect)에 나와 있습니다.
