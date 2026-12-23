---
title: "智能体日历审批插件 calendar_plugin | ConnectOnion"
description: "把 calendar_plugin 加到智能体的插件列表，修改日历之前必须先得到用户批准。"
heading: "calendar_plugin"
lead: "修改日历前需要批准"
source: "1bf766f4f82e"
anchors: ["what-it-does","create-events","update-events","delete-events","create-meetings","quick-start","protected-operations","approval-options","how-it-works","events-used","related","source"]
---

## 它做什么

每次修改日历之前，这个插件会显示预览并请你确认：

### 创建日程

显示标题、时间、参与者（他们会收到邀请！）

### 更新日程

显示将要改变的内容（时间、参与者等）

### 删除日程

提醒你删除后无法恢复

### 创建会议

带参与者的 Google Meet，参与者会收到通知

## 快速开始

```python
from connectonion import Agent, GoogleCalendar
from connectonion.useful_plugins import calendar_plugin

calendar = GoogleCalendar()  # Requires OAuth: co auth google

agent = Agent("scheduler", tools=[calendar], plugins=[calendar_plugin])

agent.input("Schedule a meeting with John tomorrow at 2pm")
```

```text
┌─ Create Event ─────────────────────────┐
│ Title: Meeting with John               │
│ Start: 2024-01-15 14:00                │
│ End: 2024-01-15 15:00                  │
│ Attendees: john@example.com            │
│            (will receive invite!)      │
└────────────────────────────────────────┘
Proceed with create event?
> Yes, create event
> Auto approve all calendar actions this session
> No, tell agent what I want
```

想自己修改？运行 [`co copy calendar_plugin`](/cli)，得到一份可以编辑的副本。

## 受保护的操作

这些日历方法需要批准：

| 方法 | 操作 | 预览内容 |
| --- | --- | --- |
| `create_event` | 创建日历日程 | 标题、时间、参与者、地点 |
| `create_meet` | 创建 Google Meet | 标题、时间、参与者 |
| `update_event` | 修改已有日程 | 日程 ID、改动的字段 |
| `delete_event` | 删除日程 | 日程 ID、警告信息 |

`list_events`、`get_event`、`search_events` 这类只读操作会自动放行。

## 审批选项

- **Yes, {action}**：执行这一次操作
- **Auto approve all calendar actions this session**：本次会话里所有日历操作都跳过审批
- **No, tell agent what I want**：拒绝，并告诉智能体应该怎么做

## 工作原理

```python
WRITE_METHODS = ('create_event', 'create_meet', 'update_event', 'delete_event')

@before_each_tool
def check_calendar_approval(agent):
    pending = agent.current_session.get('pending_tool')
    if not pending:
        return

    tool_name = pending['name']
    if tool_name not in WRITE_METHODS:
        return

    # Skip if all actions auto-approved
    if agent.current_session.get('calendar_approve_all', False):
        return

    args = pending['arguments']

    # Build preview based on action type
    preview = Text()
    if tool_name == 'create_event':
        preview.append(f"Title: {args.get('title')}\n")
        preview.append(f"Start: {args.get('start_time')}\n")
        if args.get('attendees'):
            preview.append(f"Attendees: {args['attendees']} (will receive invite!)\n")
        # ...

    # Show preview and get choice
    console.print(Panel(preview, title=f"[yellow]{action}[/yellow]"))

    choice = pick(f"Proceed with {action}?", options)

    if choice == "No, tell agent what I want":
        feedback = input("What do you want instead? ")
        raise ValueError(f"User feedback: {feedback}")
```

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `before_each_tool` | check_calendar_approval | 预览并批准日历改动 |

## 相关内容

**Google 日历工具**

了解 GoogleCalendar 工具

**Gmail 插件**

邮件也有类似的审批流程

## 源代码

`connectonion/useful_plugins/calendar_plugin.py`

```python
# Bundle as plugin
calendar_plugin = [
    check_calendar_approval,
]
```
