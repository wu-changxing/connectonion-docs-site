---
title: "Python 터미널 상태 표시줄(StatusBar) | ConnectOnion"
description: "색이 있는 구간으로 나뉜 Powerline 스타일 상태 표시줄입니다. ConnectOnion에서 StatusBar를 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "StatusBar"
lead: "색이 있는 구간으로 나뉜 Powerline 스타일 상태 표시줄"
source: "85671af9e667"
anchors: ["quick-start","segments","text-segments","progress-segments","progresssegment","styles","example-output"]
---

## 빠른 시작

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

## 구간(segment)

### 텍스트 구간

```python
# (icon, text, color)
segments = [
    ("🤖", "gpt-4", "magenta"),
    ("💰", "$0.02", "yellow"),
    ("", "main", "blue"),
]
```

### 진행률 구간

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

## 스타일

- 구간 사이를 powerline 화살표로 잇습니다
- powerline 글꼴이 없는 터미널에서는 use_powerline=False를 전달하세요
- 밝은 터미널과 어두운 터미널에서 모두 잘 보입니다

## 출력 예시

```
🤖 co/gemini-3.7-flash  📊 50%   main
```
