---
title: "Separador de terminal en Python con Rich Text | ConnectOnion"
description: "Dibuja un separador horizontal con Divider(width=20).render() y combina su salida Rich Text con componentes de estado de la terminal."
heading: "Divider"
lead: "Separador sencillo en forma de línea horizontal"
source: "6c512262cd72"
anchors: ["quick-start","configuration","api","methods","usage-example"]
---

## Inicio rápido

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

## Configuración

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

### Métodos

```python
divider.render() -> Text  # Returns Rich Text object
```

## Ejemplo de uso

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
