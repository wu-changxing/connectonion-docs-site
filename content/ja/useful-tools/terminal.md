---
title: "Python の対話式ターミナル：メニューと確認入力 | ConnectOnion"
description: "エージェントで使える Terminal ユーティリティで、選択メニュー、はい・いいえの確認、インラインの自動補完を作れます。"
heading: "Terminal"
lead: "対話式のターミナルユーティリティです。選択メニュー、はい・いいえの確認、インラインの自動補完があります。"
source: "91502b212057"
anchors: ["usage","quick-start","pick","yesno","autocomplete","keyboard-controls","customizing"]
---

## 使い方

方法 1：そのままインポートする

```python
from connectonion import pick, yes_no, autocomplete
```

方法 2：コピーしてカスタマイズする

```bash
co copy terminal
```

```python
from tools.terminal import pick, yes_no, autocomplete  # Your local copy
```

## クイックスタート

```python
from connectonion import pick, yes_no, autocomplete

# Selection menu
choice = pick("Pick a color", ["Red", "Green", "Blue"])

# Yes/No confirmation
ok = yes_no("Are you sure?")

# Inline autocomplete dropdown (you supply the candidates)
files = ["agent.py", "main.py", "utils.py"]
selected = autocomplete(files)
if selected:
    print(f"Selected: {selected}")
```

カスタマイズしたいときは、[`co copy terminal`](/cli) を実行すると、編集できるコピーが手に入ります。

## pick()

キーボードで操作する単一選択メニューです。

```python
# List options (press 1, 2, 3 or arrow keys)
choice = pick("Apply this command?", [
    "Yes, apply",
    "Yes for same command",
    "No, tell agent how"
])

# Dict options (returns key)
choice = pick("Continue?", {
    "y": "Yes, continue",
    "n": "No, cancel",
})
```

## yes_no()

「はい」か「いいえ」かのシンプルな確認です。

```python
ok = yes_no("Delete this file?")
# Press y → True, n → False
```

## autocomplete()

渡したリストを矢印キーで選べる、インラインのドロップダウンです。純粋な UI コンポーネントなので、絞り込みや検索は呼び出し側で行います。

```python
selected = autocomplete(["agent.py", "main.py", "utils.py"], max_visible=5)
# Arrow keys to navigate, Enter to select
# Returns the chosen string, or None if cancelled (Esc)
```

`connectonion.tui.Input` と組み合わせると、`@` で始まるファイルの自動補完を備えたテキスト入力欄になります。

## キーボード操作

| キー | 動作 |
| --- | --- |
| ↑/↓ | 選択肢を移動（pick、autocomplete） |
| 1-9 / 英字 | キーですばやく選択（pick、リストまたは辞書の選択肢） |
| Enter | 選択を確定 |
| Esc | キャンセル（autocomplete のみ。pick() は Esc に対応していないので、Ctrl+C を使う） |
| Ctrl+C / Ctrl+D | KeyboardInterrupt でキャンセル（pick、yes_no） |
| y / n | 直接答える（yes_no） |

## カスタマイズ

ターミナルユーティリティの動作を変えたいときは、ソースをプロジェクトにコピーします。

```bash
co copy terminal
```

次に、ローカルのコピーからインポートします。

```python
# from connectonion import pick, yes_no  # Before
from tools.terminal import pick, yes_no   # After - customize freely!
```
