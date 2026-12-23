---
title: "用 Markdown 给 Python 智能体加斜杠命令 | ConnectOnion"
description: "用 SlashCommand 从 Markdown 文件加载自定义命令，让 Python 智能体用上可重复使用的流程。"
heading: "SlashCommand"
lead: "从 markdown 文件加载并执行自定义命令。"
source: "3dbf8a46a52a"
anchors: ["usage","quick-start","command-file-format","yaml-frontmatter","tool-filtering","locations","api","customizing"]
---

## 用法

方式一：直接导入

```python
from connectonion import SlashCommand

cmd = SlashCommand.load("today")
```

方式二：复制后自行修改

```bash
co copy slash_command
```

```python
from tools.slash_command import SlashCommand  # Your local copy
```

## 快速开始

```python
from connectonion import SlashCommand

# Load command
cmd = SlashCommand.load("today")

# Get prompt
prompt = cmd.prompt

# List all commands
commands = SlashCommand.list_all()
```

想自己修改？运行 [`co copy slash_command`](/cli)，得到一份可以编辑的副本。

## 命令文件格式

创建 `.co/commands/today.md`：

```markdown
---
name: today
description: Daily email briefing
tools:
  - Gmail.search_emails
  - WebFetch
---
Summarize my important emails from today.
Focus on:
- Urgent requests
- Meeting invites
- Follow-ups needed
```

## YAML Frontmatter

| 字段 | 是否必填 | 说明 |
| --- | --- | --- |
| name | 是 | 命令名称 |
| description | 是 | 简短说明 |
| tools | 否 | 允许使用的工具（省略则全部允许） |

## 限制工具

限制命令可以使用哪些工具：

```yaml
tools:
  - Gmail.search_emails    # Specific method
  - WebFetch               # Whole class
  - my_function            # Standalone function
```

## 存放位置

命令从这些地方加载：

1. `.co/commands/*.md`（用户命令，优先）
2. `commands/*.md`（内置命令）

## API

```python
# Load single command
cmd = SlashCommand.load("today")
cmd.name          # "today"
cmd.description   # "Daily email briefing"
cmd.prompt        # "Summarize my important..."
cmd.tools         # ["Gmail.search_emails", "WebFetch"]

# Filter tools for command
filtered = cmd.filter_tools(all_tools)

# List all available commands (returns Dict[str, SlashCommand])
commands = SlashCommand.list_all()
for cmd in commands.values():
    print(f"/{cmd.name} - {cmd.description}")
```

## 自行修改

想改变 SlashCommand 的行为？把源代码复制到你的项目里：

```bash
co copy slash_command
```

然后从本地副本导入：

```python
# from connectonion import SlashCommand  # Before
from tools.slash_command import SlashCommand  # After - customize freely!
```
