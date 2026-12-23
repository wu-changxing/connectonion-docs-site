---
title: "Footer: rodapé e atalhos no terminal em Python | ConnectOnion"
description: "Mostre dicas e atalhos de teclado configuráveis abaixo do conteúdo do terminal com o componente Footer de connectonion.tui."
heading: "Footer"
lead: "Rodapé simples que mostra dicas"
source: "b5939ebe0887"
anchors: ["quick-start","api","methods","usage-with-input","example-output"]
---

## Início rápido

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

## Uso com Input

```python
from connectonion.tui import Input, Footer

# Footer tips shown below input
text = Input(
    hints=["? help", "/ commands", "Enter submit"]
).run()
```

## Exemplo de saída

```
? help  / commands  @ contacts
```
