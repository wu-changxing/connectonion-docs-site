---
title: "终端和 CLI 应用的 TUI 组件 | ConnectOnion"
description: "connectonion.tui 提供 Python 终端界面组件：键盘菜单、带自动补全的输入框、状态栏和智能体聊天，附可以直接运行的示例。"
heading: "终端界面（TUI）组件"
lead: "connectonion.tui 是一个用来开发交互式终端应用的 Python 包，提供键盘菜单、带自动补全的文本输入、状态栏，以及智能体聊天界面。"
source: "6a50ab8b26e6"
anchors: ["install","quick-start","menu-input-and-status-bar","chat-with-an-agent","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference","typescript-tui"]
---

## 安装

```bash
pip install connectonion
```

需要 Python 3.11 或更高版本。Rich 和 Textual 会一并安装。

## 快速开始

### 菜单、输入框和状态栏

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

### 和智能体聊天

```python
from connectonion import Agent
from connectonion.tui import Chat

agent = Agent("assistant")

chat = Chat(
    agent=agent,
    title="Assistant",
    welcome="Ask me anything.",
    hints=["Enter send", "Ctrl+D quit"],
)
chat.run()
```

智能体会调用模型，请先按[快速开始](/quickstart)配置好模型。想在没有模型的情况下试用界面，可以传入 `handler` 函数来代替智能体：

```python
from connectonion.tui import Chat

Chat(handler=lambda text: f"You said: {text}", title="Echo").run()
```

## 架构

# 数据流

```
User Input → TUI Component → Terminal (Rich / Textual) → User
     ↑                                    ↓
     └────────── Keyboard Events ─────────┘
```

`Chat` 是一个 **Textual** 应用，由 Textual 绘制整个屏幕并处理键盘事件。

`Input`、`pick`、`Dropdown`、`StatusBar`、`Footer` 和 `Divider` 用 **Rich** 渲染。`Input` 和 `pick` 通过 `read_key` 读取按键，这个函数会把终端切换到 **raw mode**。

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

`Dropdown(max_visible=5)`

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

## 在找 TypeScript 的 TUI？

ConnectOnion 没有 TypeScript 版 TUI。本页的组件只支持 Python。

要用 TypeScript 开发终端界面，可以看看 [Ink](https://github.com/vadimdemedes/ink) 或 [OpenTUI](https://opentui.com)。这两个都是独立的项目。

ConnectOnion 有 [TypeScript SDK](https://github.com/openonion/connectonion-ts)，用来把 TypeScript 应用连接到用 Python 写的智能体，里面没有终端组件。用法见 [connect() 页面](/connect)。
