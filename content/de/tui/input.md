---
title: "Input: Texteingabe im Python-Terminal | ConnectOnion"
description: "Kluges Textfeld mit Autovervollständigung über Auslösezeichen. So nutzt du Input in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "Input"
lead: "Kluges Textfeld mit Autovervollständigung über Auslösezeichen"
source: "579b220b1cbe"
anchors: ["quick-start","features","trigger-autocomplete","hints-and-tips","api","styles","modern","minimal","classic","related"]
---

## Schnellstart

```python
from connectonion.tui import Input

# Simple input
text = Input().run()

# With file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()
```

## Funktionen

### Autovervollständigung über Auslösezeichen

Tippe ein Auslösezeichen, um Vorschläge eines Providers zu bekommen:

```python
from connectonion.tui import Input, FileProvider, StaticProvider

# @ triggers file browser
text = Input(triggers={"@": FileProvider()}).run()
# User types: "edit @src/" → shows file dropdown

# / triggers command palette
commands = StaticProvider([("/today", "/today"), ("/inbox", "/inbox")])
text = Input(triggers={"/": commands}).run()
```

### Hinweise und Tipps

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

## Stile

### modern

Prompt in Magenta, klares Design

### minimal

Auf das Nötigste reduziert, ohne Verzierungen

### classic

Klassischer Eingabestil

## Verwandte Themen

**Providers**

Mehr über FileProvider und StaticProvider

**Dropdown**

Die Dropdown-Komponente, die Input verwendet
