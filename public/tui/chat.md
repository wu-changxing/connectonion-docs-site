# Chat

Full-featured terminal chat interface for AI agents.

## Quick Start

```python
from connectonion import Agent
from connectonion.tui import Chat

agent = Agent("assistant", tools=[search, analyze])

chat = Chat(agent=agent)
chat.run()
```

## Installation

```bash
pip install connectonion
```

Textual and textual-autocomplete are installed with it.

## Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `agent` | Agent | ConnectOnion agent instance |
| `handler` | Callable | Custom message handler (alternative to agent) |
| `title` | str | App title. Also the status bar name when there is no agent |
| `subtitle` | str | App subtitle. Defaults to the agent's model |
| `welcome` | str | Welcome message (markdown supported) |
| `hints` | list[str] | Footer hints like `["/ commands", "Enter send"]` |
| `triggers` | dict | Autocomplete triggers (see below) |
| `on_error` | Callable | Takes the exception, returns the message to show |
| `status_segments` | list | Legacy option. The bar shows the agent name, status and model instead |

## Autocomplete Triggers

Add command or mention autocomplete:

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

## Custom Commands

Triggers only fill in the text. Register a handler for each slash command, or Chat replies "Unknown command". `/quit`, `/exit` and `/q` are built in.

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

## Status Bar

Shows real-time information:

```
🤖 assistant    ◐ Thinking (1/100)    gpt-4o  1,234 tok (234 new · 1,000 cached)  $0.0012
```

- **Left**: Agent name
- **Center**: Current status with iteration
- **Right**: Model, then token count and cost after the first model call

## Thinking Indicator

Visual feedback during processing:

```
⠹ Thinking... 5s (usually 3-10s)
```

During tool execution:

```
⠹ Search emails in inbox
  └─ search_emails("aaron")
```

Shows:
- Description (what's happening)
- Function call (technical detail)

## Customizing

Copy and modify:

```bash
co copy chat
```

Then edit `./tui/chat.py`:

```python
from tui.chat import Chat, ThinkingIndicator

# Customize ThinkingIndicator
class MyThinkingIndicator(ThinkingIndicator):
    frames = ["◐", "◓", "◑", "◒"]  # Custom spinner

# Use in your Chat subclass
```

## Example: Gmail Agent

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

## Widgets

Chat includes these widgets (all exported):

| Widget | Purpose |
|--------|---------|
| `ChatStatusBar` | Top status bar |
| `HintsFooter` | Bottom hints |
| `WelcomeMessage` | Initial welcome |
| `UserMessage` | User message bubble |
| `AssistantMessage` | Agent response |
| `ThinkingIndicator` | Processing animation |
| `TriggerAutoComplete` | Trigger-based autocomplete |

Import individually:

```python
from connectonion.tui import (
    Chat,
    ChatStatusBar,
    ThinkingIndicator,
    TriggerAutoComplete,
)
```
