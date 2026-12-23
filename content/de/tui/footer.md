---
title: "Fußzeile und Tastaturhinweise im Python-Terminal | ConnectOnion"
description: "Zeig mit der Komponente Footer aus connectonion.tui konfigurierbare Tipps und Tastenkürzel unter dem Inhalt des Terminals an."
heading: "Footer"
lead: "Einfache Fußzeile für Tipps und Hinweise"
source: "b5939ebe0887"
anchors: ["quick-start","api","methods","usage-with-input","example-output"]
---

## Schnellstart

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

### Methoden

```python
footer.render() -> Text  # Returns Rich Text object
```

## Zusammen mit Input verwenden

```python
from connectonion.tui import Input, Footer

# Footer tips shown below input
text = Input(
    hints=["? help", "/ commands", "Enter submit"]
).run()
```

## Beispielausgabe

```
? help  / commands  @ contacts
```
