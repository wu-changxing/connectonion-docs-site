---
title: "Python 终端读取键盘按键：getch、read_key | ConnectOnion"
description: "从 connectonion.tui 导入 getch 和 read_key，读取终端按键，实现用键盘操作的交互。"
heading: "键盘输入"
lead: "底层的键盘输入函数"
source: "7cb303061a92"
anchors: ["quick-start","getch","readkey","return-values","example-navigation-loop","platform-support","unixmacos","windows"]
---

## 快速开始

```python
from connectonion.tui import getch, read_key

# Read single character
ch = getch()  # Blocks until keypress

# Read key with arrow handling
key = read_key()  # Returns 'up', 'down', etc.
```

## getch

读取单个字符，不用等按下 Enter：

```python
from connectonion.tui import getch

ch = getch()
# Returns: 'a', '1', '\r', etc.
```

在 Unix（termios）和 Windows（msvcrt）上都能用。

## read_key

读取按键，并处理方向键/转义序列：

```python
from connectonion.tui import read_key

key = read_key()
```

### 返回值

| 输入 | 返回 |
| --- | --- |
| `Arrow Up` | `'up'` |
| `Arrow Down` | `'down'` |
| `Arrow Left` | `'left'` |
| `Arrow Right` | `'right'` |
| `Escape` | `'esc'`，要等下一个按键到达才返回 |
| `Shift+Tab` | `'shift+tab'` |
| `Paste` | `'paste:'` 加上粘贴的文本（需启用 bracketed paste） |
| `Enter` | `'\r'`（也要处理 `'\n'`） |
| 普通字符 | 该字符本身 |

## 示例：导航循环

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

## 平台支持

### Unix/macOS

使用 `termios` + `tty`

### Windows

使用 `msvcrt`
