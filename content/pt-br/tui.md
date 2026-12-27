---
title: "Componentes de TUI para apps de terminal e CLI | ConnectOnion"
description: "Componentes de interface de terminal em Python do connectonion.tui: menus de teclado, entrada com autocompletar, barras de status e chat com agentes, com exemplos prontos para rodar."
heading: "Componentes de interface de terminal (TUI)"
lead: "connectonion.tui é um pacote Python para criar aplicativos de terminal interativos. Ele traz menus de teclado, entrada de texto com autocompletar, barras de status e uma tela de chat para o seu agente."
source: "6a50ab8b26e6"
anchors: ["install","quick-start","menu-input-and-status-bar","chat-with-an-agent","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference","typescript-tui"]
---

## Instalação

```bash
pip install connectonion
```

Requer Python 3.11 ou mais recente. Rich e Textual são instalados junto.

## Início rápido

### Menu, entrada de texto e barra de status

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

### Conversar com um agente

```python
from connectonion import Agent
from connectonion.tui import Chat

agent = Agent("assistant")

chat = Chat(
    agent=agent,
    title="Assistant",
    welcome="Ask me anything.",
    hints=["Enter send", "Ctrl+D quit"],
)
chat.run()
```

O agente chama um modelo, então configure primeiro o acesso ao modelo com o [início rápido](/quickstart). Para testar a tela sem um modelo, passe uma função `handler` no lugar de um agente:

```python
from connectonion.tui import Chat

Chat(handler=lambda text: f"You said: {text}", title="Echo").run()
```

## Arquitetura

# fluxo de dados

```
User Input → TUI Component → Terminal (Rich / Textual) → User
     ↑                                    ↓
     └────────── Keyboard Events ─────────┘
```

`Chat` é um aplicativo **Textual**. O Textual desenha a tela inteira e trata os eventos de teclado.

`Input`, `pick`, `Dropdown`, `StatusBar`, `Footer` e `Divider` são renderizados com **Rich**. `Input` e `pick` leem as teclas com `read_key`, que coloca o terminal em **modo raw**.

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

`Dropdown(max_visible=5)`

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

## Procurando uma TUI em TypeScript?

O ConnectOnion não oferece uma. Os componentes desta página são só para Python.

Para criar uma interface de terminal em TypeScript, veja o [Ink](https://github.com/vadimdemedes/ink) ou o [OpenTUI](https://opentui.com). Os dois são projetos independentes.

O ConnectOnion tem um [SDK para TypeScript](https://github.com/openonion/connectonion-ts). Ele conecta aplicativos TypeScript a agentes escritos em Python e não tem componentes de terminal. A [página do connect()](/connect) mostra como usá-lo.
