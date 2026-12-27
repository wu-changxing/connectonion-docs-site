---
title: "StatusBar: barra de estado para terminal en Python | ConnectOnion"
description: "Barra de estado al estilo Powerline con segmentos de color. Aprende a usar StatusBar en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "StatusBar"
lead: "Barra de estado al estilo Powerline con segmentos de color"
source: "85671af9e667"
anchors: ["quick-start","segments","text-segments","progress-segments","progresssegment","styles","example-output"]
---

## Inicio rápido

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

### Segmentos de progreso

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

## Estilos

- Usa flechas Powerline en las transiciones entre segmentos
- Pasa use_powerline=False en las terminales sin fuentes Powerline
- Funciona en terminales claras y oscuras

## Ejemplo de salida

```
🤖 co/gemini-3.7-flash  📊 50%   main
```
