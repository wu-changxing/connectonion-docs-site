---
title: "AI 智能体的 Python 终端聊天界面 | ConnectOnion"
description: "创建 Chat(agent=agent) 并调用 chat.run()，在终端里和智能体对话，支持斜杠命令，并实时显示模型状态。"
heading: "Chat"
lead: "功能完整的 AI 智能体终端聊天界面"
source: "fb5a623da0d0"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","custom-commands","status-bar","customizing","example-gmail-agent","included-widgets"]
---

## 快速开始

```python
from connectonion import Agent
from connectonion.tui import Chat

agent = Agent("assistant", tools=[search, analyze])

chat = Chat(agent=agent)
chat.run()
```

```text
🤖 assistant    ● Ready    gpt-4o

┌─────────────────────────────────────────┐
│ Type a message... (/ for commands)      │
└─────────────────────────────────────────┘
Enter send  •  Ctrl+D quit
```

## 安装

```bash
pip install connectonion
```

Textual 和 textual-autocomplete 会一并安装。

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| agent | Agent | ConnectOnion 智能体实例 |
| handler | Callable | 自定义消息处理函数（可代替 agent） |
| title | str | 应用标题。没有智能体时，也用作状态栏里的名称 |
| subtitle | str | 应用副标题，默认是智能体的模型 |
| welcome | str | 欢迎信息（支持 markdown） |
| hints | list[str] | 页脚提示 |
| triggers | dict | 自动补全的触发字符（/、@） |
| on_error | Callable | 接收异常，返回要显示的消息 |
| status_segments | list | 旧选项。状态栏现在显示智能体名称、状态和模型 |

## 思考状态提示

调用 LLM 和执行工具时，实时显示进度：

LLM 思考时：

```
⠹ Thinking... 5s (usually 3-10s)
```

执行工具时：

```
⠹ Search emails in inbox
  └─ search_emails("aaron")
```

会显示描述（正在做什么）和函数调用（技术细节）。

## 自动补全触发字符

```python
from connectonion.tui import Chat, CommandItem
from textual_autocomplete import DropdownItem

chat = Chat(
    agent=agent,
    triggers={
        "/": [
            CommandItem(main="/help", prefix="?", id="/help"),
            CommandItem(main="/model", prefix="*", id="/model"),
            CommandItem(main="/quit", prefix="→", id="/quit"),
        ],
        "@": [
            DropdownItem(main="John", id="@john@example.com"),
            DropdownItem(main="Jane", id="@jane@example.com"),
        ],
    }
)
```

## 自定义命令

触发字符只负责补全文字。每个斜杠命令都要注册处理函数，否则 Chat 会回复 "Unknown command"。`/quit`、`/exit` 和 `/q` 是内置命令。

```python
chat = Chat(agent=agent)

def show_help(text):
    return "Available commands: /help, /model"

def show_model(text):
    return f"Model: {agent.llm.model}"

chat.command("/help", show_help)
chat.command("/model", show_model)

chat.run()
```

## 状态栏

用三栏布局显示实时信息：

```
🤖 assistant    ◐ Thinking (1/100)    gpt-4o  1,234 tok (234 new · 1,000 cached)  $0.0012
```

- **左**：智能体名称
- **中**：当前状态和迭代次数
- **右**：模型；第一次调用模型后，还会显示 token 数量和费用

## 自行修改

复制并修改 Chat 组件：

```bash
# Copy to ./tui/chat.py
co copy chat

# Then customize
from tui.chat import Chat, ThinkingIndicator

class MyThinkingIndicator(ThinkingIndicator):
    frames = ["◐", "◓", "◑", "◒"]  # Custom spinner
```

## 示例：Gmail 智能体

```python
from connectonion import Agent
from connectonion.tui import Chat, CommandItem
from connectonion.useful_tools import Gmail

gmail = Gmail()
agent = Agent("gmail-agent", tools=[gmail])

chat = Chat(
    agent=agent,
    title="Gmail Agent",
    welcome="**Gmail Assistant**\n\nI can search, read, and send emails.",
    hints=["/ commands", "Enter send"],
    triggers={
        "/": [
            CommandItem(main="/inbox", prefix="📥", id="/inbox"),
            CommandItem(main="/sent", prefix="📤", id="/sent"),
        ]
    }
)

chat.command("/inbox", lambda text: gmail.read_inbox())
chat.command("/sent", lambda text: gmail.get_sent_emails())

chat.run()
```

## 包含的部件

| 部件 | 用途 |
| --- | --- |
| ChatStatusBar | 顶部状态栏 |
| HintsFooter | 底部提示 |
| WelcomeMessage | 初始欢迎信息 |
| UserMessage | 用户消息气泡 |
| AssistantMessage | 智能体的回复 |
| ThinkingIndicator | 处理中动画 |
| TriggerAutoComplete | 用触发字符启动的自动补全 |

```python
from connectonion.tui import (
    Chat,
    ChatStatusBar,
    ThinkingIndicator,
    TriggerAutoComplete,
)
```
