---
title: "Python 终端页脚与快捷键提示 Footer | ConnectOnion"
description: "用 connectonion.tui 的 Footer 组件，在终端内容下方显示可配置的提示和键盘快捷键。"
heading: "Footer"
lead: "简单的页脚，显示提示信息"
source: "b5939ebe0887"
anchors: ["quick-start","api","methods","usage-with-input","example-output"]
---

## 快速开始

```python
from connectonion.tui import Footer
from rich.console import Console

console = Console()

footer = Footer(["? help", "/ commands", "@ contacts"])
console.print(footer.render())
```

```text
? help  / commands  @ contacts
```

## API

```python
Footer(tips: list[str])
```

### 方法

```python
footer.render() -> Text  # Returns Rich Text object
```

## 搭配 Input 使用

```python
from connectonion.tui import Input, Footer

# Footer tips shown below input
text = Input(
    hints=["? help", "/ commands", "Enter submit"]
).run()
```

## 输出示例

```
? help  / commands  @ contacts
```
