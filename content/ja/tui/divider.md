---
title: "Divider：Python ターミナルの区切り線 | ConnectOnion"
description: "Divider(width=20).render() で横の区切り線を描きます。出力は Rich Text なので、ターミナルのステータス表示と組み合わせられます。"
heading: "Divider"
lead: "シンプルな横の区切り線"
source: "6c512262cd72"
anchors: ["quick-start","configuration","api","methods","usage-example"]
---

## クイックスタート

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

## 設定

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

### メソッド

```python
divider.render() -> Text  # Returns Rich Text object
```

## 使用例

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
