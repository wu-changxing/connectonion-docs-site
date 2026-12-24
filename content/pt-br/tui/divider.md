---
title: "Divider: linha separadora no terminal em Python | ConnectOnion"
description: "Renderize um separador horizontal com Divider(width=20).render() e combine a saída Rich Text dele com componentes de status do terminal."
heading: "Divider"
lead: "Linha horizontal simples de separação"
source: "6c512262cd72"
anchors: ["quick-start","configuration","api","methods","usage-example"]
---

## Início rápido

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

## Configuração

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

## Exemplo de uso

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
