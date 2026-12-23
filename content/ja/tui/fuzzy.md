---
title: "Python のあいまい検索でターミナルの自動補完 | ConnectOnion"
description: "fuzzy_match(query, text) で一致のスコアと文字の位置を取得し、highlight_match で一致した部分を強調表示します。"
heading: "あいまい検索"
lead: "自動補完のためのあいまい検索"
source: "29d0ce1626d1"
anchors: ["quick-start","fuzzymatch","scoring","examples","highlightmatch","api"]
---

## クイックスタート

```python
from connectonion.tui import fuzzy_match, highlight_match

# Check if query matches text
matched, score, positions = fuzzy_match("gp", "gpt-4")
# matched: True
# score: 27 (higher = better)
# positions: [0, 1] (matched char indices)
```

## fuzzy_match

検索語とテキストを照合し、スコアを付けます。

```python
from connectonion.tui import fuzzy_match

matched, score, positions = fuzzy_match(query, text)
```

### スコアの付け方

| 加点 | 説明 |
| --- | --- |
| +1 | 一致した文字ごと |
| +10 | 文字が連続して一致 |
| +5 | 単語の区切りで一致（`/_-.` の後） |

### 例

```python
fuzzy_match("gp", "gpt-4")     # (True, 27, [0, 1])
fuzzy_match("g4", "gpt-4")     # (True, 22, [0, 4])
fuzzy_match("xyz", "gpt-4")    # (False, 0, [])
fuzzy_match("", "anything")    # (True, 0, [])
```

## highlight_match

一致した文字を Rich Text で強調表示します。

```python
from connectonion.tui import highlight_match
from rich.console import Console

console = Console()

# Get match positions
matched, score, positions = fuzzy_match("gp", "gpt-4")

# Create highlighted text
text = highlight_match("gpt-4", positions)
console.print(text)  # "gp" highlighted in magenta
```

## API

```python
fuzzy_match(query: str, text: str) -> tuple[bool, int, list[int]]
# Returns: (matched, score, positions)

highlight_match(text: str, positions: list[int]) -> Text
# Returns: Rich Text with matched chars highlighted
```
