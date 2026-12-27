---
title: "StatusBar：Python 终端状态栏 | ConnectOnion"
description: "Powerline 风格的状态栏，带彩色分段。附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用 StatusBar。"
heading: "StatusBar"
lead: "Powerline 风格的状态栏，带彩色分段"
source: "85671af9e667"
anchors: ["quick-start","segments","text-segments","progress-segments","progresssegment","styles","example-output"]
---

## 快速开始

```python
from connectonion.tui import StatusBar
from rich.console import Console

console = Console()

status = StatusBar([
    ("🤖", "co/gemini-3.7-flash", "magenta"),
    ("📊", "50%", "green"),
    ("", "main", "blue"),
])
console.print(status.render())
```

```text
🤖 co/gemini-3.7-flash  📊 50%   main
```

## 分段

### 文本分段

```python
# (icon, text, color)
segments = [
    ("🤖", "gpt-4", "magenta"),
    ("💰", "$0.02", "yellow"),
    ("", "main", "blue"),
]
```

### 进度分段

```python
from connectonion.tui import StatusBar, ProgressSegment

status = StatusBar([
    ("🤖", "gpt-4", "magenta"),
    ProgressSegment(percent=78, bg_color="green"),
])
# Output: 🤖 gpt-4  ███████░░░ 78%
```

## ProgressSegment

```python
ProgressSegment(
    percent: float,        # 0-100, how much used
    bg_color: str = "green",
    width: int = 10,
    show_percent: bool = True,
)
```

## 样式

- 分段之间用 powerline 箭头过渡
- 终端没有 powerline 字体时，传入 use_powerline=False
- 浅色和深色终端都适用

## 输出示例

```
🤖 co/gemini-3.7-flash  📊 50%   main
```
