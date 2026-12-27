---
title: "Python ターミナルでキー入力を直接読み取る | ConnectOnion"
description: "connectonion.tui の getch と read_key をインポートして、ターミナルのキー入力を読み取り、キーボードで操作する画面を作れます。"
heading: "キーボード入力"
lead: "低レベルのキーボード入力の関数"
source: "7cb303061a92"
anchors: ["quick-start","getch","readkey","return-values","example-navigation-loop","platform-support","unixmacos","windows"]
---

## クイックスタート

```python
from connectonion.tui import getch, read_key

# Read single character
ch = getch()  # Blocks until keypress

# Read key with arrow handling
key = read_key()  # Returns 'up', 'down', etc.
```

## getch

Enter を待たずに 1 文字を読み取ります。

```python
from connectonion.tui import getch

ch = getch()
# Returns: 'a', '1', '\r', etc.
```

Unix（termios）と Windows（msvcrt）の両方で動きます。

## read_key

矢印キーやエスケープシーケンスを処理しながら、キーを読み取ります。

```python
from connectonion.tui import read_key

key = read_key()
```

### 戻り値

| 入力 | 戻り値 |
| --- | --- |
| `Arrow Up` | `'up'` |
| `Arrow Down` | `'down'` |
| `Arrow Left` | `'left'` |
| `Arrow Right` | `'right'` |
| `Escape` | `'esc'`（次のキーが届いた時点で返る） |
| `Shift+Tab` | `'shift+tab'` |
| `Paste` | `'paste:'` に続けて貼り付けた文字列（ブラケットペーストが有効なとき） |
| `Enter` | `'\r'`（`'\n'` も処理してください） |
| 通常の文字 | その文字 |

## 例：移動操作のループ

```python
from connectonion.tui import read_key

selected = 0
options = ["Option A", "Option B", "Option C"]

while True:
    key = read_key()

    if key == 'up':
        selected = max(0, selected - 1)
    elif key == 'down':
        selected = min(len(options) - 1, selected + 1)
    elif key in ('\r', '\n'):
        break  # Selected
    elif key == 'esc':
        selected = -1
        break  # Cancelled
```

## 対応プラットフォーム

### Unix/macOS

`termios` + `tty` を使います

### Windows

`msvcrt` を使います
