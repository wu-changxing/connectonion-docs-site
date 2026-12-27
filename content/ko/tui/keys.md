---
title: "Python 터미널에서 키보드 입력 바로 읽기 | ConnectOnion"
description: "connectonion.tui에서 getch와 read_key를 import해 터미널의 키 입력을 읽고, 키보드로 조작하는 기능을 만드세요."
heading: "키보드 입력"
lead: "저수준 키보드 입력 기본 함수"
source: "7cb303061a92"
anchors: ["quick-start","getch","readkey","return-values","example-navigation-loop","platform-support","unixmacos","windows"]
---

## 빠른 시작

```python
from connectonion.tui import getch, read_key

# Read single character
ch = getch()  # Blocks until keypress

# Read key with arrow handling
key = read_key()  # Returns 'up', 'down', etc.
```

## getch

Enter를 기다리지 않고 글자 하나를 읽습니다.

```python
from connectonion.tui import getch

ch = getch()
# Returns: 'a', '1', '\r', etc.
```

Unix(termios)와 Windows(msvcrt)에서 모두 동작합니다.

## read_key

화살표 키와 이스케이프 시퀀스를 처리하며 키를 읽습니다.

```python
from connectonion.tui import read_key

key = read_key()
```

### 반환값

| 입력 | 반환값 |
| --- | --- |
| `Arrow Up` | `'up'` |
| `Arrow Down` | `'down'` |
| `Arrow Left` | `'left'` |
| `Arrow Right` | `'right'` |
| `Escape` | `'esc'`(다음 키가 들어올 때 반환) |
| `Shift+Tab` | `'shift+tab'` |
| `Paste` | `'paste:'` 뒤에 붙여 넣은 텍스트(bracketed paste가 켜져 있을 때) |
| `Enter` | `'\r'`(`'\n'`도 처리하세요) |
| 일반 문자 | 해당 문자 |

## 예제: 탐색 루프

```python
from connectonion.tui import read_key

selected = 0
options = ["Option A", "Option B", "Option C"]

while True:
    key = read_key()

    if key == 'up':
        selected = max(0, selected - 1)
    elif key == 'down':
        selected = min(len(options) - 1, selected + 1)
    elif key in ('\r', '\n'):
        break  # Selected
    elif key == 'esc':
        selected = -1
        break  # Cancelled
```

## 플랫폼 지원

### Unix/macOS

`termios` + `tty` 사용

### Windows

`msvcrt` 사용
