---
title: "Python 模糊匹配：终端自动补全 | ConnectOnion"
description: "用 fuzzy_match(query, text) 得到匹配分数和字符位置，再用 highlight_match 高亮显示匹配的文字。"
heading: "模糊匹配"
lead: "用于自动补全的模糊匹配工具"
source: "29d0ce1626d1"
anchors: ["quick-start","fuzzymatch","scoring","examples","highlightmatch","api"]
---

## 快速开始

```python
from connectonion.tui import fuzzy_match, highlight_match

# Check if query matches text
matched, score, positions = fuzzy_match("gp", "gpt-4")
# matched: True
# score: 27 (higher = better)
# positions: [0, 1] (matched char indices)
```

## fuzzy_match

把查询词和文本匹配，并计算分数：

```python
from connectonion.tui import fuzzy_match

matched, score, positions = fuzzy_match(query, text)
```

### 计分规则

| 加分 | 说明 |
| --- | --- |
| +1 | 每匹配一个字符 |
| +10 | 连续字符加分 |
| +5 | 词首加分（在 `/_-.` 之后） |

### 示例

```python
fuzzy_match("gp", "gpt-4")     # (True, 27, [0, 1])
fuzzy_match("g4", "gpt-4")     # (True, 22, [0, 4])
fuzzy_match("xyz", "gpt-4")    # (False, 0, [])
fuzzy_match("", "anything")    # (True, 0, [])
```

## highlight_match

在 Rich Text 里高亮匹配的字符：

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
