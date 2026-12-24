---
title: "pick：Python ターミナルの選択メニュー | ConnectOnion"
description: "キーボードで操作する単一選択メニューです。ConnectOnion での pick の使い方を、Python の例と設定方法とあわせて説明します。"
heading: "pick"
lead: "キーボードで操作する単一選択メニュー"
source: "d49e678727a7"
anchors: ["quick-start","options","simple-list","with-descriptions","with-other-option","keyboard-controls","api","example-output"]
---

## クイックスタート

```python
from connectonion.tui import pick

choice = pick("Pick a color", ["Red", "Green", "Blue"])
# Press 1 → "Red", 2 → "Green", 3 → "Blue"
# Or use arrow keys + Enter
```

```text
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```

## オプション

### シンプルなリスト

```python
choice = pick("Select model", ["gpt-4", "claude-3", "gemini"])
# Returns: "gpt-4" (selected string)
```

### 説明付き

```python
choice = pick("Send email?", [
    ("Yes, send it", "Send immediately"),
    ("Auto approve", "Skip approval for this recipient"),
    ("No", "Cancel"),
])
```

### 「その他」の選択肢付き

```python
choice = pick("Continue?", ["Yes", "No"], other=True)
# Adds "Other..." option for custom text input
```

## キーボード操作

| キー | 動作 |
| --- | --- |
| `↑/↓` | 上下に移動 |
| `1-9` | その番号の項目に移動 |
| `Enter` | 選択を確定 |
| `Ctrl+C` | キャンセル（KeyboardInterrupt が発生。Esc には対応していません） |

## API

```python
pick(
    title: str,           # Question to display
    options: list,        # Strings or (label, description) tuples
    other: bool = False,  # Add "Other..." option
    console: Console = None
) -> str                  # Returns selected label
```

## 出力例

```
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```
