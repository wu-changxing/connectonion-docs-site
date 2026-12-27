---
title: "ターミナル・CLI アプリ用の TUI コンポーネント | ConnectOnion"
description: "connectonion.tui の Python 製ターミナル UI コンポーネントです。キーボードメニュー、自動補完付きの入力欄、ステータスバー、エージェントとのチャットを、動く例で試せます。"
heading: "ターミナル UI（TUI）コンポーネント"
lead: "connectonion.tui は、対話式のターミナルアプリを作るための Python パッケージです。キーボードメニュー、自動補完付きのテキスト入力、ステータスバー、エージェント用のチャット画面がそろっています。"
source: "6a50ab8b26e6"
anchors: ["install","quick-start","menu-input-and-status-bar","chat-with-an-agent","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference","typescript-tui"]
---

## インストール

```bash
pip install connectonion
```

Python 3.11 以降が必要です。Rich と Textual も一緒にインストールされます。

## クイックスタート

### メニュー、入力、ステータスバー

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

### エージェントとチャットする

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

エージェントはモデルを呼び出すので、先に[クイックスタート](/quickstart)でモデルを使えるように設定してください。モデルなしで画面を試すには、エージェントの代わりに `handler` 関数を渡します。

```python
from connectonion.tui import Chat

Chat(handler=lambda text: f"You said: {text}", title="Echo").run()
```

## アーキテクチャ

# データの流れ

```
User Input → TUI Component → Terminal (Rich / Textual) → User
     ↑                                    ↓
     └────────── Keyboard Events ─────────┘
```

`Chat` は **Textual** のアプリです。Textual が画面全体を描画し、キーボードイベントを処理します。

`Input`、`pick`、`Dropdown`、`StatusBar`、`Footer`、`Divider` は **Rich** で描画します。`Input` と `pick` は `read_key` でキーを読み取ります。この関数はターミナルを **raw モード**に切り替えます。

## 入力コンポーネント

対話式の入力要素

### Chat

`Chat`

エージェントと連動する、本格的なチャット画面

`Chat(agent=agent).run()`

### pick

`pick`

キーボードで操作する単一選択メニュー

`pick("Select model", ["gpt-4", "claude-3"])`

### Input

`Input`

トリガー文字で自動補完が働くテキスト入力

`Input(triggers={"@": FileProvider()}).run()`

### Dropdown

`Dropdown`

自動補完メニュー用の選択リスト

`Dropdown(max_visible=5)`

## 表示コンポーネント

画面を構成する要素

### StatusBar

`StatusBar`

色分けしたセグメントを並べる、Powerline 風のステータスバー

`StatusBar([("model", "gpt-4", "magenta")])`

### Footer

`Footer`

ヒントを表示するシンプルなフッター

`Footer(["? help", "/ commands"])`

### Divider

`Divider`

シンプルな横の区切り線

`Divider(width=40)`

## ユーティリティ

補助関数とプロバイダー

### あいまい検索

`fuzzy_match`

自動補完のためのあいまい検索

`fuzzy_match("gp", "gpt-4")`

### キーボード入力

`getch / read_key`

低レベルのキーボード入力の関数

`key = read_key() # "up", "down", etc.`

### 自動補完のプロバイダー

`Providers`

自動補完のデータを供給するプロバイダー（FileProvider、StaticProvider）

`FileProvider(root="src/")`

## 早見表

| コンポーネント | 目的 | インポート |
| --- | --- | --- |
| [Chat](/tui/chat) | エージェントとの本格的なチャット画面 | `from connectonion.tui import Chat` |
| [Input](/tui/input) | 自動補完付きのテキスト入力 | `from connectonion.tui import Input` |
| [pick](/tui/pick) | 単一選択メニュー | `from connectonion.tui import pick` |
| [Dropdown](/tui/dropdown) | ドロップダウンメニュー | `from connectonion.tui import Dropdown` |
| [StatusBar](/tui/status-bar) | Powerline 風のステータス表示 | `from connectonion.tui import StatusBar` |
| [Footer](/tui/footer) | ヘルプの文を表示するフッター | `from connectonion.tui import Footer` |
| [Divider](/tui/divider) | 区切り線 | `from connectonion.tui import Divider` |
| [fuzzy](/tui/fuzzy) | あいまい検索 | `from connectonion.tui import fuzzy_match` |
| [keys](/tui/keys) | キーボード入力 | `from connectonion.tui import getch` |
| [providers](/tui/providers) | 自動補完のデータソース | `from connectonion.tui import FileProvider` |

## TypeScript の TUI をお探しですか？

ConnectOnion には TypeScript の TUI はありません。このページのコンポーネントは Python 専用です。

TypeScript でターミナル UI を作るなら、[Ink](https://github.com/vadimdemedes/ink) や [OpenTUI](https://opentui.com) を見てみてください。どちらも ConnectOnion とは別のプロジェクトです。

ConnectOnion には [TypeScript SDK](https://github.com/openonion/connectonion-ts) があります。TypeScript アプリを Python で書かれたエージェントに接続するためのもので、ターミナル用のコンポーネントは含まれていません。使い方は [connect() のページ](/connect)で説明しています。
