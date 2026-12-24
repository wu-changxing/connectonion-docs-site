---
title: "Python 终端界面（TUI）组件 | ConnectOnion"
description: "用 connectonion.tui 做 Python 终端界面。提供可以直接运行的示例：键盘菜单、自动补全、状态栏和智能体聊天。"
heading: "TUI 组件"
lead: "用 connectonion.tui 做交互式的 Python 命令行应用。可以从键盘菜单开始，给输入框加上自动补全，或启动与智能体的聊天。"
source: "38aa57426a5d"
anchors: ["quick-start","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference"]
---

## 快速开始

```python
from connectonion.tui import pick, Input, StatusBar
from rich.console import Console

console = Console()

# Single-select menu
choice = pick("Select model:", ["gpt-4", "claude-3", "gemini-pro"])

# Text input with file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()

# Status bar
status = StatusBar([
    ("model", "gpt-4", "magenta"),
    ("tokens", "1.2k", "green"),
])
console.print(status.render())
```

## 架构

# 数据流

```
User Input → TUI Component → Terminal (Rich) → User
     ↑                              ↓
     └──── Keyboard Events ────────┘
```

组件用 **Rich** 渲染终端内容，用 **raw mode** 捕获键盘输入，用 **ANSI 代码**设置样式。

## 输入组件

可以交互的输入元素

### Chat

`Chat`

与智能体集成的完整聊天界面

`Chat(agent=agent).run()`

### pick

`pick`

用键盘操作的单选菜单

`pick("Select model", ["gpt-4", "claude-3"])`

### Input

`Input`

智能文本输入，用触发字符启动自动补全

`Input(triggers={"@": FileProvider()}).run()`

### Dropdown

`Dropdown`

用于自动补全菜单的选择列表组件

`Dropdown(items, max_visible=5)`

## 显示组件

视觉布局元素

### StatusBar

`StatusBar`

Powerline 风格的状态栏，带彩色分段

`StatusBar([("model", "gpt-4", "magenta")])`

### Footer

`Footer`

简单的页脚，显示提示信息

`Footer(["? help", "/ commands"])`

### Divider

`Divider`

简单的水平分隔线

`Divider(width=40)`

## 实用工具

辅助函数和 provider

### 模糊匹配

`fuzzy_match`

用于自动补全的模糊匹配工具

`fuzzy_match("gp", "gpt-4")`

### 键盘输入

`getch / read_key`

底层的键盘输入函数

`key = read_key() # "up", "down", etc.`

### 自动补全 provider

`Providers`

为自动补全提供数据（FileProvider、StaticProvider）

`FileProvider(root="src/")`

## 速查表

| 组件 | 用途 | 导入 |
| --- | --- | --- |
| [Chat](/tui/chat) | 带智能体的完整聊天界面 | `from connectonion.tui import Chat` |
| [Input](/tui/input) | 带自动补全的文本输入 | `from connectonion.tui import Input` |
| [pick](/tui/pick) | 单选菜单 | `from connectonion.tui import pick` |
| [Dropdown](/tui/dropdown) | 下拉菜单 | `from connectonion.tui import Dropdown` |
| [StatusBar](/tui/status-bar) | Powerline 风格的状态栏 | `from connectonion.tui import StatusBar` |
| [Footer](/tui/footer) | 带帮助文字的页脚 | `from connectonion.tui import Footer` |
| [Divider](/tui/divider) | 分隔线 | `from connectonion.tui import Divider` |
| [fuzzy](/tui/fuzzy) | 模糊匹配 | `from connectonion.tui import fuzzy_match` |
| [keys](/tui/keys) | 键盘输入 | `from connectonion.tui import getch` |
| [providers](/tui/providers) | 自动补全的数据来源 | `from connectonion.tui import FileProvider` |
