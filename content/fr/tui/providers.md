---
title: "Autocomplétion de terminal : les fournisseurs | ConnectOnion"
description: "Fournisseurs de données pour l’autocomplétion dans Input et CommandPalette. Apprenez à les utiliser dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "Fournisseurs d’autocomplétion"
lead: "Fournisseurs de données pour l’autocomplétion dans Input et CommandPalette"
source: "12576c9f962a"
anchors: ["quick-start","staticprovider","simple-display-value","with-descriptions","with-icons","fileprovider","custom-provider","provider-protocol","built-in-providers","fileprovider-2","staticprovider-2","related"]
---

## Démarrage rapide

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

Fournisseur pour une liste d’éléments fixe :

### Simple (affichage, valeur)

```python
from connectonion.tui import StaticProvider

provider = StaticProvider([
    ("/today", "/today"),
    ("/inbox", "/inbox"),
])
```

### Avec descriptions

```python
provider = StaticProvider([
    ("/today", "/today", "Daily email briefing"),
    ("/inbox", "/inbox", "Show recent emails"),
])
```

### Avec icônes

```python
provider = StaticProvider([
    ("/today", "/today", "Daily briefing", "📅"),
    ("/inbox", "/inbox", "Show emails", "📥"),
])
```

## FileProvider

Fournisseur d’autocomplétion pour le système de fichiers :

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

## Fournisseur personnalisé

Implémentez le protocole Provider :

```python
from connectonion.tui import DropdownItem

class MyProvider:
    def search(self, query: str) -> list[DropdownItem]:
        # Return matching items
        return [
            DropdownItem(display="Result", value="result"),
        ]
```

## Protocole Provider

```python
class Provider(Protocol):
    def search(self, query: str) -> list[DropdownItem]:
        ...
```

Renvoie une liste de `DropdownItem` ou de tuples `(display, value, score, positions)`.

## Fournisseurs intégrés

### FileProvider

Parcourt le système de fichiers, avec des icônes par type

### StaticProvider

Liste d’options fixe, avec métadonnées facultatives

## Voir aussi

**Input**

Saisie de texte avec autocomplétion par déclencheurs

**Dropdown**

Le composant de liste déroulante qui affiche les résultats
