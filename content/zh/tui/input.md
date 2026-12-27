---
title: "Input：带自动补全的 Python 终端输入框 | ConnectOnion"
description: "智能文本输入，用触发字符启动自动补全。附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用 Input。"
heading: "Input"
lead: "智能文本输入，用触发字符启动自动补全"
source: "579b220b1cbe"
anchors: ["quick-start","features","trigger-autocomplete","hints-and-tips","api","styles","modern","minimal","classic","related"]
---

## 快速开始

```python
from connectonion.tui import Input

# Simple input
text = Input().run()

# With file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()
```

## 功能

### 触发自动补全

输入触发字符，就会启用对应 provider 的自动补全：

```python
from connectonion.tui import Input, FileProvider, StaticProvider

# @ triggers file browser
text = Input(triggers={"@": FileProvider()}).run()
# User types: "edit @src/" → shows file dropdown

# / triggers command palette
commands = StaticProvider([("/today", "/today"), ("/inbox", "/inbox")])
text = Input(triggers={"/": commands}).run()
```

### 提示信息

```python
text = Input(
    hints=["/ commands", "@ files", "Enter submit"],
    tips=["Try /today for briefing", "Join Discord!"],
    divider=True,
).run()
```

## API

```python
Input(
    prompt: str = None,       # Custom prompt text
    triggers: dict = None,    # {char: Provider} for autocomplete
    hints: list[str] = None,  # Always-visible hints
    tips: list[str] = None,   # Rotating tips
    divider: bool = False,    # Add horizontal dividers
    max_visible: int = 8,     # Max dropdown items
    console: Console = None,
    style: str = "modern",    # "modern", "minimal", "classic"
    on_special_key: Callable = None,  # Called on Shift+Tab; return True to consume
).run() -> str
```

## 样式

### modern

洋红色提示符，简洁的设计

### minimal

极简，没有装饰

### classic

传统的输入样式

## 相关内容

**Providers**

了解 FileProvider 和 StaticProvider

**Dropdown**

Input 使用的下拉组件
