---
title: "Provider für Autovervollständigung in Python | ConnectOnion"
description: "Datenquellen für die Autovervollständigung in Input und CommandPalette. So nutzt du die Provider in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "Provider für Autovervollständigung"
lead: "Datenquellen für die Autovervollständigung in Input und CommandPalette"
source: "12576c9f962a"
anchors: ["quick-start","staticprovider","simple-display-value","with-descriptions","with-icons","fileprovider","custom-provider","provider-protocol","built-in-providers","fileprovider-2","staticprovider-2","related"]
---

## Schnellstart

```python
from connectonion.tui import Input, FileProvider, StaticProvider

# File autocomplete
text = Input(triggers={"@": FileProvider()}).run()

# Command autocomplete
commands = StaticProvider([
    ("/today", "/today", "Daily briefing"),
    ("/inbox", "/inbox", "Show emails"),
])
text = Input(triggers={"/": commands}).run()
```

## StaticProvider

Provider für eine feste Liste von Einträgen:

### Einfach (display, value)

```python
from connectonion.tui import StaticProvider

provider = StaticProvider([
    ("/today", "/today"),
    ("/inbox", "/inbox"),
])
```

### Mit Beschreibungen

```python
provider = StaticProvider([
    ("/today", "/today", "Daily email briefing"),
    ("/inbox", "/inbox", "Show recent emails"),
])
```

### Mit Symbolen

```python
provider = StaticProvider([
    ("/today", "/today", "Daily briefing", "📅"),
    ("/inbox", "/inbox", "Show emails", "📥"),
])
```

## FileProvider

Provider zur Autovervollständigung im Dateisystem:

```python
from connectonion.tui import FileProvider

# Default: current directory
provider = FileProvider()

# Custom root
provider = FileProvider(root="src/")

# Results include:
# - Folders with 📁 icon
# - Files with type-specific icons
# - Fuzzy matched against query
```

## Eigener Provider

Implementiere das Provider-Protokoll:

```python
from connectonion.tui import DropdownItem

class MyProvider:
    def search(self, query: str) -> list[DropdownItem]:
        # Return matching items
        return [
            DropdownItem(display="Result", value="result"),
        ]
```

## Provider-Protokoll

```python
class Provider(Protocol):
    def search(self, query: str) -> list[DropdownItem]:
        ...
```

Gibt eine Liste von `DropdownItem` oder Tupeln `(display, value, score, positions)` zurück.

## Eingebaute Provider

### FileProvider

Dateisystem durchsuchen, mit passenden Symbolen je Dateityp

### StaticProvider

Feste Liste von Optionen mit optionalen Metadaten

## Verwandte Themen

**Input**

Texteingabe mit Autovervollständigung über Auslösezeichen

**Dropdown**

Die Dropdown-Komponente, die Ergebnisse anzeigt
