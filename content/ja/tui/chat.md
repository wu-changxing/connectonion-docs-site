---
title: "AI エージェント用のターミナルチャット画面 | ConnectOnion"
description: "Chat(agent=agent) を作って chat.run() を呼び出すと、ターミナルで会話できます。スラッシュコマンドと、モデルの状態のリアルタイム表示に対応しています。"
heading: "Chat"
lead: "AI エージェントのための、機能のそろったターミナルチャット画面"
source: "478f6e2345ca"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","status-bar","customizing","example-gmail-agent","included-widgets"]
---

## クイックスタート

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

## インストール

```bash
pip install connectonion[tui]
# or
pip install textual textual-autocomplete
```

## パラメーター

| パラメーター | 型 | 説明 |
| --- | --- | --- |
| agent | Agent | ConnectOnion のエージェントのインスタンス |
| handler | Callable | 独自のメッセージハンドラー（agent の代わりに使う） |
| title | str | ウィンドウのタイトル |
| welcome | str | 最初に表示するメッセージ（Markdown 対応） |
| hints | list[str] | フッターのヒント |
| triggers | dict | 自動補完のトリガー（/、@） |
| on_error | Callable | 独自のエラーハンドラー |

## 思考中の表示

LLM の呼び出しやツールの実行の進み具合を、リアルタイムで表示します。

LLM の思考中：

```
⠹ Thinking... 5s (usually 3-10s)
```

ツールの実行中：

```
⠹ Search emails in inbox
  └─ search_emails("aaron")
```

説明（何が起きているか）と、関数の呼び出し（技術的な詳細）を表示します。

## 自動補完のトリガー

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

## ステータスバー

3 列のレイアウトで、リアルタイムの情報を表示します。

```
🤖 Assistant    ◐ Thinking (1/10)    co/gpt-4o  1,234 tok  $0.0012
```

- **左：** エージェントの名前
- **中央：** 現在の状態とイテレーション
- **右：** モデル、トークン数、コスト

## カスタマイズ

Chat コンポーネントをコピーして変更します。

```bash
# Copy to ./tui/chat.py
co copy chat

# Then customize
from tui.chat import Chat, ThinkingIndicator

class MyThinkingIndicator(ThinkingIndicator):
    frames = ["◐", "◓", "◑", "◒"]  # Custom spinner
```

## 例：Gmail エージェント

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

## 含まれるウィジェット

| ウィジェット | 目的 |
| --- | --- |
| ChatStatusBar | 上部のステータスバー |
| HintsFooter | 下部のヒント |
| WelcomeMessage | 最初のあいさつ |
| UserMessage | ユーザーのメッセージの吹き出し |
| AssistantMessage | エージェントの応答 |
| ThinkingIndicator | 処理中のアニメーション |
| TriggerAutoComplete | トリガー文字による自動補完 |

```python
from connectonion.tui import (
    Chat,
    ChatStatusBar,
    ThinkingIndicator,
    TriggerAutoComplete,
)
```
