---
title: "Footer : raccourcis clavier en bas du terminal | ConnectOnion"
description: "Affichez des astuces et des raccourcis clavier configurables sous le contenu du terminal avec le composant Footer de connectonion.tui."
heading: "Footer"
lead: "Pied de page simple qui affiche des astuces"
source: "b5939ebe0887"
anchors: ["quick-start","api","methods","usage-with-input","example-output"]
---

## Démarrage rapide

```python
from connectonion.tui import Footer
from rich.console import Console

console = Console()

footer = Footer(["? help", "/ commands", "@ contacts"])
console.print(footer.render())
```

```text
? help  / commands  @ contacts
```

## API

```python
Footer(tips: list[str])
```

### Méthodes

```python
footer.render() -> Text  # Returns Rich Text object
```

## Utilisation avec Input

```python
from connectonion.tui import Input, Footer

# Footer tips shown below input
text = Input(
    hints=["? help", "/ commands", "Enter submit"]
).run()
```

## Exemple de résultat

```
? help  / commands  @ contacts
```
