---
title: "Python 터미널 UI 텍스트 입력(Input) | ConnectOnion"
description: "트리거 기반 자동 완성을 갖춘 스마트 텍스트 입력입니다. ConnectOnion에서 Input을 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "Input"
lead: "트리거 기반 자동 완성을 갖춘 스마트 텍스트 입력"
source: "579b220b1cbe"
anchors: ["quick-start","features","trigger-autocomplete","hints-and-tips","api","styles","modern","minimal","classic","related"]
---

## 빠른 시작

```python
from connectonion.tui import Input

# Simple input
text = Input().run()

# With file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()
```

## 기능

### 트리거 자동 완성

트리거 문자를 입력하면 프로바이더의 자동 완성이 켜집니다.

```python
from connectonion.tui import Input, FileProvider, StaticProvider

# @ triggers file browser
text = Input(triggers={"@": FileProvider()}).run()
# User types: "edit @src/" → shows file dropdown

# / triggers command palette
commands = StaticProvider([("/today", "/today"), ("/inbox", "/inbox")])
text = Input(triggers={"/": commands}).run()
```

### 힌트와 팁

```python
text = Input(
    hints=["/ commands", "@ files", "Enter submit"],
    tips=["Try /today for briefing", "Join Discord!"],
    divider=True,
).run()
```

## API

```python
Input(
    prompt: str = None,       # Custom prompt text
    triggers: dict = None,    # {char: Provider} for autocomplete
    hints: list[str] = None,  # Always-visible hints
    tips: list[str] = None,   # Rotating tips
    divider: bool = False,    # Add horizontal dividers
    max_visible: int = 8,     # Max dropdown items
    console: Console = None,
    style: str = "modern",    # "modern", "minimal", "classic"
    on_special_key: Callable = None,  # Called on Shift+Tab; return True to consume
).run() -> str
```

## 스타일

### modern

자홍색 프롬프트와 깔끔한 디자인

### minimal

장식 없이 꼭 필요한 것만

### classic

전통적인 입력 스타일

## 관련 문서

**프로바이더**

FileProvider와 StaticProvider를 알아보세요

**Dropdown**

Input이 사용하는 드롭다운 컴포넌트
