---
title: "Chat no terminal para agentes de IA em Python | ConnectOnion"
description: "Crie Chat(agent=agent) e chame chat.run() para conversar no terminal, com comandos de barra e o status do modelo em tempo real."
heading: "Chat"
lead: "Interface de chat completa no terminal para agentes de IA"
source: "478f6e2345ca"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","status-bar","customizing","example-gmail-agent","included-widgets"]
---

## Início rápido

```python
from connectonion import Agent
from connectonion.tui import Chat

agent = Agent("assistant", tools=[search, analyze])

chat = Chat(agent=agent)
chat.run()
```

```text
🤖 Assistant    ● Ready    co/gpt-4o  0 tok  $0.0000

Welcome! How can I help?

┌─────────────────────────────────────────┐
│ Type a message... (/ for commands)      │
└─────────────────────────────────────────┘
/ commands  •  Enter send  •  Ctrl+D quit
```

## Instalação

```bash
pip install connectonion[tui]
# or
pip install textual textual-autocomplete
```

## Parâmetros

| Parâmetro | Tipo | Descrição |
| --- | --- | --- |
| agent | Agent | Instância de agente do ConnectOnion |
| handler | Callable | Manipulador de mensagens personalizado (alternativa ao agent) |
| title | str | Título da janela |
| welcome | str | Mensagem de boas-vindas (aceita Markdown) |
| hints | list[str] | Dicas do rodapé |
| triggers | dict | Gatilhos de autocompletar (/, @) |
| on_error | Callable | Manipulador de erros personalizado |

## Indicador de raciocínio

Mostra o progresso em tempo real durante as chamadas de LLM e a execução de ferramentas:

Enquanto o LLM raciocina:

```
⠹ Thinking... 5s (usually 3-10s)
```

Durante a execução de uma ferramenta:

```
⠹ Search emails in inbox
  └─ search_emails("aaron")
```

Mostra a descrição (o que está acontecendo) e a chamada de função (o detalhe técnico).

## Gatilhos de autocompletar

```python
from connectonion.tui import Chat, CommandItem
from textual_autocomplete import DropdownItem

chat = Chat(
    agent=agent,
    triggers={
        "/": [
            CommandItem(main="/help", prefix="?", id="/help"),
            CommandItem(main="/clear", prefix="⌫", id="/clear"),
            CommandItem(main="/quit", prefix="→", id="/quit"),
        ],
        "@": [
            DropdownItem(main="John", id="@john@example.com"),
            DropdownItem(main="Jane", id="@jane@example.com"),
        ],
    }
)
```

## Barra de status

Mostra informações em tempo real em um layout de três colunas:

```
🤖 Assistant    ◐ Thinking (1/10)    co/gpt-4o  1,234 tok  $0.0012
```

- **Esquerda:** nome do agente
- **Centro:** status atual, com a iteração
- **Direita:** modelo, contagem de tokens, custo

## Personalização

Copie e modifique o componente Chat:

```bash
# Copy to ./tui/chat.py
co copy chat

# Then customize
from tui.chat import Chat, ThinkingIndicator

class MyThinkingIndicator(ThinkingIndicator):
    frames = ["◐", "◓", "◑", "◒"]  # Custom spinner
```

## Exemplo: agente do Gmail

```python
from connectonion import Agent
from connectonion.tui import Chat, CommandItem
from connectonion.useful_tools import Gmail

gmail = Gmail()
agent = Agent("gmail-agent", tools=[gmail])

chat = Chat(
    agent=agent,
    title="Gmail Agent",
    welcome="**Gmail Assistant**\n\nI can search, read, and send emails.",
    hints=["/ commands", "@ mentions", "Enter send"],
    triggers={
        "/": [
            CommandItem(main="/inbox", prefix="📥", id="/inbox"),
            CommandItem(main="/sent", prefix="📤", id="/sent"),
            CommandItem(main="/compose", prefix="✏️", id="/compose"),
        ]
    }
)

chat.run()
```

## Widgets incluídos

| Widget | Finalidade |
| --- | --- |
| ChatStatusBar | Barra de status superior |
| HintsFooter | Dicas na parte inferior |
| WelcomeMessage | Boas-vindas iniciais |
| UserMessage | Balão de mensagem do usuário |
| AssistantMessage | Resposta do agente |
| ThinkingIndicator | Animação de processamento |
| TriggerAutoComplete | Autocompletar acionado por gatilhos |

```python
from connectonion.tui import (
    Chat,
    ChatStatusBar,
    ThinkingIndicator,
    TriggerAutoComplete,
)
```
