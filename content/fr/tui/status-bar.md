---
title: "StatusBar : barre d’état de terminal en Python | ConnectOnion"
description: "Barre d’état de style Powerline, avec segments colorés. Apprenez à utiliser StatusBar dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "StatusBar"
lead: "Barre d’état de style Powerline, avec segments colorés"
source: "85671af9e667"
anchors: ["quick-start","segments","text-segments","progress-segments","progresssegment","styles","example-output"]
---

## Démarrage rapide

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

## Segments

### Segments de texte

```python
# (icon, text, color)
segments = [
    ("🤖", "gpt-4", "magenta"),
    ("💰", "$0.02", "yellow"),
    ("", "main", "blue"),
]
```

### Segments de progression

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

## Styles

- Utilise des flèches Powerline pour les transitions entre segments
- Passez use_powerline=False dans les terminaux sans polices Powerline
- Fonctionne dans les terminaux clairs comme sombres

## Exemple de résultat

```
🤖 co/gemini-3.7-flash  📊 50%   main
```
