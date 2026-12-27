---
title: "StatusBar：Python ターミナルのステータスバー | ConnectOnion"
description: "色分けしたセグメントを並べる、Powerline 風のステータスバーです。ConnectOnion での StatusBar の使い方を、Python の例と設定方法とあわせて説明します。"
heading: "StatusBar"
lead: "色分けしたセグメントを並べる、Powerline 風のステータスバー"
source: "85671af9e667"
anchors: ["quick-start","segments","text-segments","progress-segments","progresssegment","styles","example-output"]
---

## クイックスタート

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

## セグメント

### テキストのセグメント

```python
# (icon, text, color)
segments = [
    ("🤖", "gpt-4", "magenta"),
    ("💰", "$0.02", "yellow"),
    ("", "main", "blue"),
]
```

### 進捗のセグメント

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

## スタイル

- セグメントの境目に Powerline の矢印を使う
- Powerline フォントのないターミナルでは use_powerline=False を渡す
- 明るい背景でも暗い背景でも使える

## 出力例

```
🤖 co/gemini-3.7-flash  📊 50%   main
```
