---
title: "Chat no terminal para agentes de IA em Python | ConnectOnion"
description: "Crie Chat(agent=agent) e chame chat.run() para conversar no terminal, com comandos de barra e o status do modelo em tempo real."
heading: "Chat"
lead: "Interface de chat completa no terminal para agentes de IA"
source: "fb5a623da0d0"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","custom-commands","status-bar","customizing","example-gmail-agent","included-widgets"]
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
🤖 assistant    ● Ready    gpt-4o

┌─────────────────────────────────────────┐
│ Type a message... (/ for commands)      │
└─────────────────────────────────────────┘
Enter send  •  Ctrl+D quit
```

## Instalação

```bash
pip install connectonion
```

Textual e textual-autocomplete são instalados junto.

## Parâmetros

| Parâmetro | Tipo | Descrição |
| --- | --- | --- |
| agent | Agent | Instância de agente do ConnectOnion |
| handler | Callable | Manipulador de mensagens personalizado (alternativa ao agent) |
| title | str | Título do aplicativo. Também é o nome na barra de status quando não há agente |
| subtitle | str | Subtítulo do aplicativo. Por padrão, o modelo do agente |
| welcome | str | Mensagem de boas-vindas (aceita Markdown) |
| hints | list[str] | Dicas do rodapé |
| triggers | dict | Gatilhos de autocompletar (/, @) |
| on_error | Callable | Recebe a exceção e retorna a mensagem a exibir |
| status_segments | list | Opção legada. Em vez disso, a barra mostra o nome do agente, o status e o modelo |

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
            CommandItem(main="/model", prefix="*", id="/model"),
            CommandItem(main="/quit", prefix="→", id="/quit"),
        ],
        "@": [
            DropdownItem(main="John", id="@john@example.com"),
            DropdownItem(main="Jane", id="@jane@example.com"),
        ],
    }
)
```

## Comandos personalizados

Os gatilhos só preenchem o texto. Registre um manipulador para cada comando de barra; sem ele, o Chat responde "Unknown command". `/quit`, `/exit` e `/q` já vêm integrados.

```python
chat = Chat(agent=agent)

def show_help(text):
    return "Available commands: /help, /model"

def show_model(text):
    return f"Model: {agent.llm.model}"

chat.command("/help", show_help)
chat.command("/model", show_model)

chat.run()
```

## Barra de status

Mostra informações em tempo real em um layout de três colunas:

```
🤖 assistant    ◐ Thinking (1/100)    gpt-4o  1,234 tok (234 new · 1,000 cached)  $0.0012
```

- **Esquerda:** nome do agente
- **Centro:** status atual, com a iteração
- **Direita:** modelo e, depois da primeira chamada ao modelo, contagem de tokens e custo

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
    hints=["/ commands", "Enter send"],
    triggers={
        "/": [
            CommandItem(main="/inbox", prefix="📥", id="/inbox"),
            CommandItem(main="/sent", prefix="📤", id="/sent"),
        ]
    }
)

chat.command("/inbox", lambda text: gmail.read_inbox())
chat.command("/sent", lambda text: gmail.get_sent_emails())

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
