---
title: "Recherche approximative (fuzzy) en Python | ConnectOnion"
description: "Utilisez fuzzy_match(query, text) pour obtenir un score et la position des caractères trouvés, puis highlight_match pour mettre le texte en évidence."
heading: "Recherche approximative"
lead: "Utilitaires de recherche approximative pour l’autocomplétion"
source: "29d0ce1626d1"
anchors: ["quick-start","fuzzymatch","scoring","examples","highlightmatch","api"]
---

## Démarrage rapide

```python
from connectonion.tui import fuzzy_match, highlight_match

# Check if query matches text
matched, score, positions = fuzzy_match("gp", "gpt-4")
# matched: True
# score: 27 (higher = better)
# positions: [0, 1] (matched char indices)
```

## fuzzy_match

Compare une requête à un texte et calcule un score :

```python
from connectonion.tui import fuzzy_match

matched, score, positions = fuzzy_match(query, text)
```

### Calcul du score

| Bonus | Description |
| --- | --- |
| +1 | Par caractère trouvé |
| +10 | Bonus pour des caractères consécutifs |
| +5 | Bonus de début de mot (après `/_-.`) |

### Exemples

```python
fuzzy_match("gp", "gpt-4")     # (True, 27, [0, 1])
fuzzy_match("g4", "gpt-4")     # (True, 22, [0, 4])
fuzzy_match("xyz", "gpt-4")    # (False, 0, [])
fuzzy_match("", "anything")    # (True, 0, [])
```

## highlight_match

Met en évidence les caractères trouvés en Rich Text :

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
