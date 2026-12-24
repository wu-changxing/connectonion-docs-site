---
title: "Pie de terminal y atajos de teclado en Python | ConnectOnion"
description: "Muestra consejos configurables y atajos de teclado debajo del contenido de la terminal con el componente Footer de connectonion.tui."
heading: "Footer"
lead: "Pie sencillo que muestra consejos y pistas"
source: "b5939ebe0887"
anchors: ["quick-start","api","methods","usage-with-input","example-output"]
---

## Inicio rápido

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

### Métodos

```python
footer.render() -> Text  # Returns Rich Text object
```

## Uso con Input

```python
from connectonion.tui import Input, Footer

# Footer tips shown below input
text = Input(
    hints=["? help", "/ commands", "Enter submit"]
).run()
```

## Ejemplo de salida

```
? help  / commands  @ contacts
```
