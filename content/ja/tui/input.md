---
title: "Input：自動補完付きの Python ターミナル入力 | ConnectOnion"
description: "トリガー文字で自動補完が働くテキスト入力です。ConnectOnion での Input の使い方を、Python の例と設定方法とあわせて説明します。"
heading: "Input"
lead: "トリガー文字で自動補完が働くテキスト入力"
source: "579b220b1cbe"
anchors: ["quick-start","features","trigger-autocomplete","hints-and-tips","api","styles","modern","minimal","classic","related"]
---

## クイックスタート

```python
from connectonion.tui import Input

# Simple input
text = Input().run()

# With file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()
```

## 機能

### トリガーによる自動補完

トリガー文字を入力すると、プロバイダーの候補で自動補完が始まります。

```python
from connectonion.tui import Input, FileProvider, StaticProvider

# @ triggers file browser
text = Input(triggers={"@": FileProvider()}).run()
# User types: "edit @src/" → shows file dropdown

# / triggers command palette
commands = StaticProvider([("/today", "/today"), ("/inbox", "/inbox")])
text = Input(triggers={"/": commands}).run()
```

### ヒント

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

## スタイル

### modern

マゼンタのプロンプト、すっきりしたデザイン

### minimal

必要最小限、装飾なし

### classic

従来の入力スタイル

## 関連項目

**プロバイダー**

FileProvider と StaticProvider について学ぶ

**Dropdown**

Input が使うドロップダウンコンポーネント
