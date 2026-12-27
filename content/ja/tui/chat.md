---
title: "AI エージェント用のターミナルチャット画面 | ConnectOnion"
description: "Chat(agent=agent) を作って chat.run() を呼び出すと、ターミナルで会話できます。スラッシュコマンドと、モデルの状態のリアルタイム表示に対応しています。"
heading: "Chat"
lead: "AI エージェントのための、機能のそろったターミナルチャット画面"
source: "fb5a623da0d0"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","custom-commands","status-bar","customizing","example-gmail-agent","included-widgets"]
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
🤖 assistant    ● Ready    gpt-4o

┌─────────────────────────────────────────┐
│ Type a message... (/ for commands)      │
└─────────────────────────────────────────┘
Enter send  •  Ctrl+D quit
```

## インストール

```bash
pip install connectonion
```

Textual と textual-autocomplete も一緒にインストールされます。

## パラメーター

| パラメーター | 型 | 説明 |
| --- | --- | --- |
| agent | Agent | ConnectOnion のエージェントのインスタンス |
| handler | Callable | 独自のメッセージハンドラー（agent の代わりに使う） |
| title | str | アプリのタイトル。エージェントがないときは、ステータスバーの名前にもなる |
| subtitle | str | アプリのサブタイトル。デフォルトはエージェントのモデル |
| welcome | str | 最初に表示するメッセージ（Markdown 対応） |
| hints | list[str] | フッターのヒント |
| triggers | dict | 自動補完のトリガー（/、@） |
| on_error | Callable | 例外を受け取り、表示するメッセージを返す |
| status_segments | list | 旧オプション。バーには代わりにエージェント名、状態、モデルが表示される |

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

## 独自のコマンド

トリガーは文字を補完するだけです。スラッシュコマンドごとにハンドラーを登録しないと、Chat は "Unknown command" と返します。`/quit`、`/exit`、`/q` は最初から使えます。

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

## ステータスバー

3 列のレイアウトで、リアルタイムの情報を表示します。

```
🤖 assistant    ◐ Thinking (1/100)    gpt-4o  1,234 tok (234 new · 1,000 cached)  $0.0012
```

- **左：** エージェントの名前
- **中央：** 現在の状態とイテレーション
- **右：** モデル。最初のモデル呼び出しの後は、トークン数とコストも表示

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
