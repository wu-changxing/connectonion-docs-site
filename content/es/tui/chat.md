---
title: "Chat en la terminal para agentes de IA en Python | ConnectOnion"
description: "Crea Chat(agent=agent) y llama a chat.run() para conversar en la terminal con comandos con barra y el estado del modelo en vivo."
heading: "Chat"
lead: "Interfaz de chat completa en la terminal para agentes de IA"
source: "478f6e2345ca"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","status-bar","customizing","example-gmail-agent","included-widgets"]
---

## Inicio rápido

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

## Instalación

```bash
pip install connectonion[tui]
# or
pip install textual textual-autocomplete
```

## Parámetros

| Parámetro | Tipo | Descripción |
| --- | --- | --- |
| agent | Agent | Instancia de un agente de ConnectOnion |
| handler | Callable | Manejador de mensajes propio (alternativa a agent) |
| title | str | Título de la ventana |
| welcome | str | Mensaje de bienvenida (admite Markdown) |
| hints | list[str] | Pistas del pie |
| triggers | dict | Activadores del autocompletado (/, @) |
| on_error | Callable | Manejador de errores propio |

## Indicador de actividad

Muestra el progreso en tiempo real durante las llamadas al LLM y la ejecución de herramientas:

Mientras el LLM piensa:

```
⠹ Thinking... 5s (usually 3-10s)
```

Mientras se ejecuta una herramienta:

```
⠹ Search emails in inbox
  └─ search_emails("aaron")
```

Muestra una descripción (qué está pasando) y la llamada a la función (el detalle técnico).

## Activadores del autocompletado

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

## Barra de estado

Muestra información en tiempo real en tres columnas:

```
🤖 Assistant    ◐ Thinking (1/10)    co/gpt-4o  1,234 tok  $0.0012
```

- **Izquierda:** nombre del agente
- **Centro:** estado actual con la iteración
- **Derecha:** modelo, número de tokens, costo

## Personalización

Copia y modifica el componente Chat:

```bash
# Copy to ./tui/chat.py
co copy chat

# Then customize
from tui.chat import Chat, ThinkingIndicator

class MyThinkingIndicator(ThinkingIndicator):
    frames = ["◐", "◓", "◑", "◒"]  # Custom spinner
```

## Ejemplo: agente de Gmail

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

## Widgets incluidos

| Widget | Propósito |
| --- | --- |
| ChatStatusBar | Barra de estado superior |
| HintsFooter | Pistas en la parte inferior |
| WelcomeMessage | Bienvenida inicial |
| UserMessage | Burbuja con el mensaje del usuario |
| AssistantMessage | Respuesta del agente |
| ThinkingIndicator | Animación mientras se procesa |
| TriggerAutoComplete | Autocompletado mediante activadores |

```python
from connectonion.tui import (
    Chat,
    ChatStatusBar,
    ThinkingIndicator,
    TriggerAutoComplete,
)
```
