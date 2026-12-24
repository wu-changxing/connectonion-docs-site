---
title: "CLI 앱용 Python TUI 컴포넌트 | ConnectOnion"
description: "connectonion.tui로 Python 터미널 UI를 만드세요. 키보드 메뉴, 자동 완성, 상태 표시줄, 대화형 에이전트 채팅 예제를 바로 실행해 볼 수 있습니다."
heading: "TUI 컴포넌트"
lead: "connectonion.tui로 대화형 Python 명령줄 앱을 만드세요. 키보드 메뉴로 시작해 프롬프트에 자동 완성을 더하거나 에이전트와의 채팅을 띄울 수 있습니다."
source: "38aa57426a5d"
anchors: ["quick-start","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference"]
---

## 빠른 시작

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

## 아키텍처

# 데이터 흐름

```
User Input → TUI Component → Terminal (Rich) → User
     ↑                              ↓
     └──── Keyboard Events ────────┘
```

컴포넌트는 터미널 렌더링에 **Rich**를, 키보드 입력 캡처에 **raw 모드**를, 스타일에 **ANSI 코드**를 사용합니다.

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

`Dropdown(items, max_visible=5)`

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
