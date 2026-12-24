---
title: "Componentes de TUI em Python para apps de CLI | ConnectOnion"
description: "Crie uma interface de terminal em Python com connectonion.tui. Teste exemplos prontos de menus de teclado, autocompletar, barras de status e chat interativo com um agente."
heading: "Componentes de TUI"
lead: "Crie aplicações interativas de linha de comando em Python com connectonion.tui. Comece com um menu de teclado, adicione autocompletar a um prompt ou abra um chat com um agente."
source: "38aa57426a5d"
anchors: ["quick-start","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference"]
---

## Início rápido

```python
from connectonion.tui import pick, Input, StatusBar
from rich.console import Console

console = Console()

# Single-select menu
choice = pick("Select model:", ["gpt-4", "claude-3", "gemini-pro"])

# Text input with file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()

# Status bar
status = StatusBar([
    ("model", "gpt-4", "magenta"),
    ("tokens", "1.2k", "green"),
])
console.print(status.render())
```

## Arquitetura

# fluxo de dados

```
User Input → TUI Component → Terminal (Rich) → User
     ↑                              ↓
     └──── Keyboard Events ────────┘
```

Os componentes usam **Rich** para renderizar no terminal, **modo raw** para capturar o teclado e **códigos ANSI** para os estilos.

## Componentes de entrada

Elementos interativos de entrada

### Chat

`Chat`

Interface de chat completa, integrada ao agente

`Chat(agent=agent).run()`

### pick

`pick`

Menu de seleção única com navegação pelo teclado

`pick("Select model", ["gpt-4", "claude-3"])`

### Input

`Input`

Entrada de texto inteligente, com autocompletar acionado por gatilhos

`Input(triggers={"@": FileProvider()}).run()`

### Dropdown

`Dropdown`

Lista de seleção para menus de autocompletar

`Dropdown(items, max_visible=5)`

## Componentes de exibição

Elementos visuais de layout

### StatusBar

`StatusBar`

Barra de status no estilo Powerline, com segmentos coloridos

`StatusBar([("model", "gpt-4", "magenta")])`

### Footer

`Footer`

Rodapé simples que mostra dicas

`Footer(["? help", "/ commands"])`

### Divider

`Divider`

Linha horizontal simples de separação

`Divider(width=40)`

## Utilitários

Funções auxiliares e provedores

### Busca aproximada (fuzzy)

`fuzzy_match`

Utilitários de busca aproximada para autocompletar

`fuzzy_match("gp", "gpt-4")`

### Entrada do teclado

`getch / read_key`

Primitivas de baixo nível para ler o teclado

`key = read_key() # "up", "down", etc.`

### Provedores de autocompletar

`Providers`

Provedores de dados para autocompletar (FileProvider, StaticProvider)

`FileProvider(root="src/")`

## Referência rápida

| Componente | Finalidade | Importação |
| --- | --- | --- |
| [Chat](/tui/chat) | Interface de chat completa com agente | `from connectonion.tui import Chat` |
| [Input](/tui/input) | Entrada de texto com autocompletar | `from connectonion.tui import Input` |
| [pick](/tui/pick) | Menu de seleção única | `from connectonion.tui import pick` |
| [Dropdown](/tui/dropdown) | Menus suspensos | `from connectonion.tui import Dropdown` |
| [StatusBar](/tui/status-bar) | Status no estilo Powerline | `from connectonion.tui import StatusBar` |
| [Footer](/tui/footer) | Rodapé com texto de ajuda | `from connectonion.tui import Footer` |
| [Divider](/tui/divider) | Separadores visuais | `from connectonion.tui import Divider` |
| [fuzzy](/tui/fuzzy) | Busca aproximada | `from connectonion.tui import fuzzy_match` |
| [keys](/tui/keys) | Entrada do teclado | `from connectonion.tui import getch` |
| [providers](/tui/providers) | Fontes de dados para autocompletar | `from connectonion.tui import FileProvider` |
