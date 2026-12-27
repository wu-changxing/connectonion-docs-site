# Built-in Tools

Pre-built tools for common agent tasks.

## Quick Reference

| Tool | Purpose | Import |
|------|---------|--------|
| [Shell](useful-tools/shell.md) | Execute shell commands | `from connectonion import Shell` |
| [FileTools](useful-tools/file_tools.md) | Read/edit files with safety tracking | `from connectonion.useful_tools import FileTools` |
| [DiffWriter](useful-tools/diff_writer.md) | Edit files with diffs | `from connectonion import DiffWriter` |
| [TodoList](useful-tools/todo_list.md) | Track task progress | `from connectonion import TodoList` |
| [WebFetch](useful-tools/web_fetch.md) | Fetch web content | `from connectonion import WebFetch` |
| [Gmail](useful-tools/gmail.md) | Gmail integration | `from connectonion import Gmail` |
| [get_emails](useful-tools/get_emails.md) | Email parsing utilities | `from connectonion import get_emails` |
| [send_email](useful-tools/send_email.md) | Send emails via API | `from connectonion import send_email` |
| [Outlook](useful-tools/outlook.md) | Outlook integration | `from connectonion import Outlook` |
| [GoogleCalendar](useful-tools/google_calendar.md) | Google Calendar | `from connectonion import GoogleCalendar` |
| [MicrosoftCalendar](useful-tools/microsoft_calendar.md) | Microsoft Calendar | `from connectonion import MicrosoftCalendar` |
| [Memory](useful-tools/memory.md) | Persistent memory | `from connectonion import Memory` |
| [Terminal](useful-tools/terminal.md) | Interactive terminal | `from connectonion import Terminal` |
| [SlashCommand](useful-tools/slash_command.md) | Custom commands | `from connectonion import SlashCommand` |

## Usage Pattern

```python
from connectonion import Agent, Shell
from connectonion.useful_tools import FileTools

# Create tool instances
shell = Shell()
file_tools = FileTools()  # Full access with read-before-edit tracking

# Pass to agent
agent = Agent("coder", tools=[shell, file_tools])

agent.input("Create a hello.py file that prints 'Hello World'")
```

## Categories

### File Operations
- **FileTools** - Read/edit files with safety tracking (read-before-edit, stale-read detection)
- **Shell** - Run commands, scripts, git
- **DiffWriter** - Edit files with visual diffs (legacy)

### Communication
- **Gmail** - Send/read Gmail
- **Outlook** - Send/read Outlook

### Calendar
- **GoogleCalendar** - Google Calendar events
- **MicrosoftCalendar** - Microsoft Calendar events

### Utilities
- **WebFetch** - Fetch and parse web pages
- **Memory** - Store/retrieve persistent data
- **TodoList** - Track tasks and progress
- **Terminal** - Interactive terminal UI
- **SlashCommand** - Define custom commands
