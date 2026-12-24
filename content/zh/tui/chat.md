---
title: "AI 智能体的 Python 终端聊天界面 | ConnectOnion"
description: "创建 Chat(agent=agent) 并调用 chat.run()，在终端里和智能体对话，支持斜杠命令，并实时显示模型状态。"
heading: "Chat"
lead: "功能完整的 AI 智能体终端聊天界面"
source: "478f6e2345ca"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","status-bar","customizing","example-gmail-agent","included-widgets"]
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
🤖 Assistant    ● Ready    co/gpt-4o  0 tok  $0.0000

Welcome! How can I help?

┌─────────────────────────────────────────┐
│ Type a message... (/ for commands)      │
└─────────────────────────────────────────┘
/ commands  •  Enter send  •  Ctrl+D quit
```

## 安装

```bash
pip install connectonion[tui]
# or
pip install textual textual-autocomplete
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| agent | Agent | ConnectOnion 智能体实例 |
| handler | Callable | 自定义消息处理函数（可代替 agent） |
| title | str | 窗口标题 |
| welcome | str | 欢迎信息（支持 markdown） |
| hints | list[str] | 页脚提示 |
| triggers | dict | 自动补全的触发字符（/、@） |
| on_error | Callable | 自定义错误处理函数 |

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
            CommandItem(main="/clear", prefix="⌫", id="/clear"),
            CommandItem(main="/quit", prefix="→", id="/quit"),
        ],
        "@": [
            DropdownItem(main="John", id="@john@example.com"),
            DropdownItem(main="Jane", id="@jane@example.com"),
        ],
    }
)
```

## 状态栏

用三栏布局显示实时信息：

```
🤖 Assistant    ◐ Thinking (1/10)    co/gpt-4o  1,234 tok  $0.0012
```

- **左**：智能体名称
- **中**：当前状态和迭代次数
- **右**：模型、token 数量、费用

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
    hints=["/ commands", "@ mentions", "Enter send"],
    triggers={
        "/": [
            CommandItem(main="/inbox", prefix="📥", id="/inbox"),
            CommandItem(main="/sent", prefix="📤", id="/sent"),
            CommandItem(main="/compose", prefix="✏️", id="/compose"),
        ]
    }
)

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
