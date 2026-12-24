---
title: "StatusBar: barra de status no terminal em Python | ConnectOnion"
description: "Barra de status no estilo Powerline, com segmentos coloridos. Aprenda a usar a StatusBar no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "StatusBar"
lead: "Barra de status no estilo Powerline, com segmentos coloridos"
source: "bf0388330ef0"
anchors: ["quick-start","segments","text-segments","progress-segments","progresssegment","styles","example-output"]
---

## Início rápido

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

## Segmentos

### Segmentos de texto

```python
# (icon, text, color)
segments = [
    ("🤖", "gpt-4", "magenta"),
    ("💰", "$0.02", "yellow"),
    ("", "main", "blue"),
]
```

### Segmentos de progresso

```python
from connectonion.tui import StatusBar, ProgressSegment

status = StatusBar([
    ("🤖", "gpt-4", "magenta"),
    ProgressSegment(percent=78, bg_color="green"),
])
# Output: 🤖 gpt-4  ████████░░ 78%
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

## Estilos

- Usa setas Powerline nas transições entre segmentos
- Recorre a caracteres unicode em terminais sem fontes Powerline
- Funciona em terminais claros e escuros

## Exemplo de saída

```
🤖 co/gemini-3.7-flash  📊 50%   main
```
