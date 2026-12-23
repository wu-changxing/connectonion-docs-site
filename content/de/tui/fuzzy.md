---
title: "Fuzzy Matching im Python-Terminal | ConnectOnion"
description: "Unscharfe Suche im Terminal: fuzzy_match(query, text) liefert Punktzahl und Zeichenpositionen, highlight_match hebt die Treffer im Text hervor."
heading: "Unscharfe Suche"
lead: "Unscharfer Abgleich (Fuzzy Matching) für die Autovervollständigung"
source: "29d0ce1626d1"
anchors: ["quick-start","fuzzymatch","scoring","examples","highlightmatch","api"]
---

## Schnellstart

```python
from connectonion.tui import fuzzy_match, highlight_match

# Check if query matches text
matched, score, positions = fuzzy_match("gp", "gpt-4")
# matched: True
# score: 27 (higher = better)
# positions: [0, 1] (matched char indices)
```

## fuzzy_match

Gleicht eine Suchanfrage mit einem Text ab und vergibt Punkte:

```python
from connectonion.tui import fuzzy_match

matched, score, positions = fuzzy_match(query, text)
```

### Punktevergabe

| Bonus | Beschreibung |
| --- | --- |
| +1 | Pro gefundenem Zeichen |
| +10 | Bonus für aufeinanderfolgende Zeichen |
| +5 | Bonus für Wortgrenzen (nach `/_-.`) |

### Beispiele

```python
fuzzy_match("gp", "gpt-4")     # (True, 27, [0, 1])
fuzzy_match("g4", "gpt-4")     # (True, 22, [0, 4])
fuzzy_match("xyz", "gpt-4")    # (False, 0, [])
fuzzy_match("", "anything")    # (True, 0, [])
```

## highlight_match

Hebt gefundene Zeichen in Rich Text hervor:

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
