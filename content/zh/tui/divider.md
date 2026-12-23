---
title: "Python 终端分隔线 Divider（Rich Text） | ConnectOnion"
description: "用 Divider(width=20).render() 渲染水平分隔线，它输出 Rich Text，可以和终端状态组件搭配使用。"
heading: "Divider"
lead: "简单的水平分隔线"
source: "6c512262cd72"
anchors: ["quick-start","configuration","api","methods","usage-example"]
---

## 快速开始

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

## 配置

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

### 方法

```python
divider.render() -> Text  # Returns Rich Text object
```

## 使用示例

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
