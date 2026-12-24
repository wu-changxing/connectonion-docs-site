---
title: "Python の TUI コンポーネント（CLI アプリ用） | ConnectOnion"
description: "connectonion.tui で Python のターミナル UI を作れます。キーボードメニュー、自動補完、ステータスバー、エージェントとの対話式チャットを、動く例で試せます。"
heading: "TUI コンポーネント"
lead: "connectonion.tui で、対話式の Python コマンドラインアプリを作ります。キーボードメニューから始め、入力欄に自動補完を加えたり、エージェントとのチャットを起動したりできます。"
source: "38aa57426a5d"
anchors: ["quick-start","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference"]
---

## クイックスタート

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

## アーキテクチャ

# データの流れ

```
User Input → TUI Component → Terminal (Rich) → User
     ↑                              ↓
     └──── Keyboard Events ────────┘
```

コンポーネントは、ターミナルの描画に **Rich**、キー入力の取得に **raw モード**、装飾に **ANSI コード**を使います。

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

`Dropdown(items, max_visible=5)`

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
