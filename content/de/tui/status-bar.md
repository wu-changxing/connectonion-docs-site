---
title: "StatusBar: Statusleiste im Python-Terminal | ConnectOnion"
description: "Statusleiste im Powerline-Stil mit farbigen Segmenten. So nutzt du StatusBar in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "StatusBar"
lead: "Statusleiste im Powerline-Stil mit farbigen Segmenten"
source: "85671af9e667"
anchors: ["quick-start","segments","text-segments","progress-segments","progresssegment","styles","example-output"]
---

## Schnellstart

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

## Segmente

### Textsegmente

```python
# (icon, text, color)
segments = [
    ("🤖", "gpt-4", "magenta"),
    ("💰", "$0.02", "yellow"),
    ("", "main", "blue"),
]
```

### Fortschrittssegmente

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

## Darstellung

- Nutzt Powerline-Pfeile für die Übergänge zwischen Segmenten
- Übergib use_powerline=False in Terminals ohne Powerline-Schriften
- Funktioniert in hellen und dunklen Terminals

## Beispielausgabe

```
🤖 co/gemini-3.7-flash  📊 50%   main
```
