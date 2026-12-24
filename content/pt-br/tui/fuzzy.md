---
title: "Busca aproximada (fuzzy) no terminal em Python | ConnectOnion"
description: "Use fuzzy_match(query, text) para obter a pontuação e as posições dos caracteres encontrados, e highlight_match para exibir o texto correspondente em destaque."
heading: "Busca aproximada (fuzzy)"
lead: "Utilitários de busca aproximada para autocompletar"
source: "29d0ce1626d1"
anchors: ["quick-start","fuzzymatch","scoring","examples","highlightmatch","api"]
---

## Início rápido

```python
from connectonion.tui import fuzzy_match, highlight_match

# Check if query matches text
matched, score, positions = fuzzy_match("gp", "gpt-4")
# matched: True
# score: 27 (higher = better)
# positions: [0, 1] (matched char indices)
```

## fuzzy_match

Compara a consulta com o texto e atribui uma pontuação:

```python
from connectonion.tui import fuzzy_match

matched, score, positions = fuzzy_match(query, text)
```

### Pontuação

| Bônus | Descrição |
| --- | --- |
| +1 | Por caractere correspondente |
| +10 | Bônus por caracteres consecutivos |
| +5 | Bônus por início de palavra (depois de `/_-.`) |

### Exemplos

```python
fuzzy_match("gp", "gpt-4")     # (True, 27, [0, 1])
fuzzy_match("g4", "gpt-4")     # (True, 22, [0, 4])
fuzzy_match("xyz", "gpt-4")    # (False, 0, [])
fuzzy_match("", "anything")    # (True, 0, [])
```

## highlight_match

Destaca os caracteres correspondentes em Rich Text:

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
