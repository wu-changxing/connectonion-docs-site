---
title: "Python 터미널 선택 메뉴(pick) | ConnectOnion"
description: "키보드로 이동하는 단일 선택 메뉴입니다. ConnectOnion에서 pick을 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "pick"
lead: "키보드로 이동하는 단일 선택 메뉴"
source: "d49e678727a7"
anchors: ["quick-start","options","simple-list","with-descriptions","with-other-option","keyboard-controls","api","example-output"]
---

## 빠른 시작

```python
from connectonion.tui import pick

choice = pick("Pick a color", ["Red", "Green", "Blue"])
# Press 1 → "Red", 2 → "Green", 3 → "Blue"
# Or use arrow keys + Enter
```

```text
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```

## 옵션

### 단순 목록

```python
choice = pick("Select model", ["gpt-4", "claude-3", "gemini"])
# Returns: "gpt-4" (selected string)
```

### 설명 추가

```python
choice = pick("Send email?", [
    ("Yes, send it", "Send immediately"),
    ("Auto approve", "Skip approval for this recipient"),
    ("No", "Cancel"),
])
```

### "기타" 옵션 추가

```python
choice = pick("Continue?", ["Yes", "No"], other=True)
# Adds "Other..." option for custom text input
```

## 키보드 조작

| 키 | 동작 |
| --- | --- |
| `↑/↓` | 위아래로 이동 |
| `1-9` | 해당 옵션으로 바로 이동 |
| `Enter` | 선택 확정 |
| `Ctrl+C` | 취소(KeyboardInterrupt 발생. Esc는 처리하지 않음) |

## API

```python
pick(
    title: str,           # Question to display
    options: list,        # Strings or (label, description) tuples
    other: bool = False,  # Add "Other..." option
    console: Console = None
) -> str                  # Returns selected label
```

## 출력 예시

```
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```
