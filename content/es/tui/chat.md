---
title: "Chat en la terminal para agentes de IA en Python | ConnectOnion"
description: "Crea Chat(agent=agent) y llama a chat.run() para conversar en la terminal con comandos con barra y el estado del modelo en vivo."
heading: "Chat"
lead: "Interfaz de chat completa en la terminal para agentes de IA"
source: "fb5a623da0d0"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","custom-commands","status-bar","customizing","example-gmail-agent","included-widgets"]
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
🤖 assistant    ● Ready    gpt-4o

┌─────────────────────────────────────────┐
│ Type a message... (/ for commands)      │
└─────────────────────────────────────────┘
Enter send  •  Ctrl+D quit
```

## Instalación

```bash
pip install connectonion
```

Textual y textual-autocomplete se instalan con el paquete.

## Parámetros

| Parámetro | Tipo | Descripción |
| --- | --- | --- |
| agent | Agent | Instancia de un agente de ConnectOnion |
| handler | Callable | Manejador de mensajes propio (alternativa a agent) |
| title | str | Título de la aplicación. También es el nombre en la barra de estado cuando no hay agente |
| subtitle | str | Subtítulo de la aplicación. Por defecto, el modelo del agente |
| welcome | str | Mensaje de bienvenida (admite Markdown) |
| hints | list[str] | Pistas del pie |
| triggers | dict | Activadores del autocompletado (/, @) |
| on_error | Callable | Recibe la excepción y devuelve el mensaje que se muestra |
| status_segments | list | Opción heredada. La barra muestra en su lugar el nombre del agente, el estado y el modelo |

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

## Comandos propios

Los activadores solo completan el texto. Registra un manejador para cada comando con barra; si no, Chat responde "Unknown command". `/quit`, `/exit` y `/q` ya vienen integrados.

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

## Barra de estado

Muestra información en tiempo real en tres columnas:

```
🤖 assistant    ◐ Thinking (1/100)    gpt-4o  1,234 tok (234 new · 1,000 cached)  $0.0012
```

- **Izquierda:** nombre del agente
- **Centro:** estado actual con la iteración
- **Derecha:** modelo y, tras la primera llamada al modelo, número de tokens y costo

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
