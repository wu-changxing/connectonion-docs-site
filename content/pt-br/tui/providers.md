---
title: "Provedores de autocompletar no terminal em Python | ConnectOnion"
description: "Provedores de dados para autocompletar em Input e CommandPalette. Aprenda a usá-los no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "Provedores de autocompletar"
lead: "Provedores de dados para autocompletar em Input e CommandPalette"
source: "12576c9f962a"
anchors: ["quick-start","staticprovider","simple-display-value","with-descriptions","with-icons","fileprovider","custom-provider","provider-protocol","built-in-providers","fileprovider-2","staticprovider-2","related"]
---

## Início rápido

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

Provedor para uma lista estática de itens:

### Simples (display, value)

```python
from connectonion.tui import StaticProvider

provider = StaticProvider([
    ("/today", "/today"),
    ("/inbox", "/inbox"),
])
```

### Com descrições

```python
provider = StaticProvider([
    ("/today", "/today", "Daily email briefing"),
    ("/inbox", "/inbox", "Show recent emails"),
])
```

### Com ícones

```python
provider = StaticProvider([
    ("/today", "/today", "Daily briefing", "📅"),
    ("/inbox", "/inbox", "Show emails", "📥"),
])
```

## FileProvider

Provedor para autocompletar caminhos do sistema de arquivos:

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

## Provedor personalizado

Implemente o protocolo Provider:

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

Retorna uma lista de `DropdownItem` ou de tuplas `(display, value, score, positions)`.

## Provedores integrados

### FileProvider

Navega pelo sistema de arquivos, com ícones por tipo

### StaticProvider

Lista estática de opções, com metadados opcionais

## Relacionados

**Input**

Entrada de texto com autocompletar acionado por gatilhos

**Dropdown**

O componente de menu suspenso que mostra os resultados
