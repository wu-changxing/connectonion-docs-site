---
title: "Divider : un séparateur de terminal en Python | ConnectOnion"
description: "Affichez une ligne de séparation horizontale avec Divider(width=20).render() et combinez sa sortie Rich Text avec les composants d’état du terminal."
heading: "Divider"
lead: "Simple ligne de séparation horizontale"
source: "6c512262cd72"
anchors: ["quick-start","configuration","api","methods","usage-example"]
---

## Démarrage rapide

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

## Configuration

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

### Méthodes

```python
divider.render() -> Text  # Returns Rich Text object
```

## Exemple d’utilisation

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
