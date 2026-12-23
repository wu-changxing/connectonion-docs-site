---
title: "Proveedores de autocompletado para terminal | ConnectOnion"
description: "Proveedores de datos para el autocompletado en Input y CommandPalette. Aprende a usarlos en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "Proveedores de autocompletado"
lead: "Proveedores de datos para el autocompletado en Input y CommandPalette"
source: "12576c9f962a"
anchors: ["quick-start","staticprovider","simple-display-value","with-descriptions","with-icons","fileprovider","custom-provider","provider-protocol","built-in-providers","fileprovider-2","staticprovider-2","related"]
---

## Inicio rápido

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

Proveedor para una lista fija de elementos:

### Sencillo (display, value)

```python
from connectonion.tui import StaticProvider

provider = StaticProvider([
    ("/today", "/today"),
    ("/inbox", "/inbox"),
])
```

### Con descripciones

```python
provider = StaticProvider([
    ("/today", "/today", "Daily email briefing"),
    ("/inbox", "/inbox", "Show recent emails"),
])
```

### Con iconos

```python
provider = StaticProvider([
    ("/today", "/today", "Daily briefing", "📅"),
    ("/inbox", "/inbox", "Show emails", "📥"),
])
```

## FileProvider

Proveedor para autocompletar rutas del sistema de archivos:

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

## Proveedor propio

Implementa el protocolo Provider:

```python
from connectonion.tui import DropdownItem

class MyProvider:
    def search(self, query: str) -> list[DropdownItem]:
        # Return matching items
        return [
            DropdownItem(display="Result", value="result"),
        ]
```

## Protocolo Provider

```python
class Provider(Protocol):
    def search(self, query: str) -> list[DropdownItem]:
        ...
```

Devuelve una lista de `DropdownItem` o tuplas `(display, value, score, positions)`.

## Proveedores integrados

### FileProvider

Explora el sistema de archivos con iconos según el tipo

### StaticProvider

Lista fija de opciones con metadatos opcionales

## Relacionado

**Input**

Campo de texto con autocompletado mediante caracteres de activación

**Dropdown**

El componente desplegable que muestra los resultados
