---
title: "Trennlinie im Python-Terminal mit Rich Text | ConnectOnion"
description: "Zeichne mit Divider(width=20).render() eine waagerechte Trennlinie und kombiniere die Rich-Text-Ausgabe mit Statuskomponenten im Terminal."
heading: "Divider"
lead: "Einfache waagerechte Trennlinie"
source: "6c512262cd72"
anchors: ["quick-start","configuration","api","methods","usage-example"]
---

## Schnellstart

```python
from connectonion.tui import Divider
from rich.console import Console

console = Console()

divider = Divider()
console.print(divider.render())
```

```text
────────────────────────────────────────
```

## Konfiguration

```python
# Custom width
divider = Divider(width=20)

# Custom character
divider = Divider(char="═")

# Custom style
divider = Divider(style="bold cyan")
```

## API

```python
Divider(
    width: int = 40,
    char: str = "─",
    style: str = "dim",
)
```

### Methoden

```python
divider.render() -> Text  # Returns Rich Text object
```

## Anwendungsbeispiel

```python
from connectonion.tui import Divider, StatusBar
from rich.console import Console

console = Console()

console.print(Divider().render())
console.print(StatusBar([("🤖", "gpt-4", "magenta")]).render())
console.print(Divider().render())
```

```text
────────────────────────────────────────
🤖 gpt-4
────────────────────────────────────────
```
