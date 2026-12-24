---
title: "터미널 자동 완성용 Python 퍼지 매칭 | ConnectOnion"
description: "fuzzy_match(query, text)로 일치 점수와 글자 위치를 얻고, highlight_match로 일치한 텍스트를 강조해 표시하세요."
heading: "퍼지 매칭"
lead: "자동 완성을 위한 퍼지 매칭 유틸리티"
source: "29d0ce1626d1"
anchors: ["quick-start","fuzzymatch","scoring","examples","highlightmatch","api"]
---

## 빠른 시작

```python
from connectonion.tui import fuzzy_match, highlight_match

# Check if query matches text
matched, score, positions = fuzzy_match("gp", "gpt-4")
# matched: True
# score: 27 (higher = better)
# positions: [0, 1] (matched char indices)
```

## fuzzy_match

검색어를 텍스트와 비교해 점수를 매깁니다.

```python
from connectonion.tui import fuzzy_match

matched, score, positions = fuzzy_match(query, text)
```

### 점수 계산

| 보너스 | 설명 |
| --- | --- |
| +1 | 일치한 글자마다 |
| +10 | 글자가 연속으로 일치할 때의 보너스 |
| +5 | 단어 경계 보너스(`/_-.` 뒤) |

### 예제

```python
fuzzy_match("gp", "gpt-4")     # (True, 27, [0, 1])
fuzzy_match("g4", "gpt-4")     # (True, 22, [0, 4])
fuzzy_match("xyz", "gpt-4")    # (False, 0, [])
fuzzy_match("", "anything")    # (True, 0, [])
```

## highlight_match

일치한 글자를 Rich Text로 강조합니다.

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
