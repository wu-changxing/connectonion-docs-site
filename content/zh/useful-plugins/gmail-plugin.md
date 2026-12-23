---
title: "Gmail 发信审批与 CRM 同步插件 | ConnectOnion"
description: "加上 gmail_plugin，Gmail 操作必须先得到批准，并把邮件往来同步到 CRM 流程。"
heading: "gmail_plugin"
lead: "为 Gmail 操作提供发信审批和 CRM 同步"
source: "f309e5d195e8"
anchors: ["what-it-does","email-approval-beforeeachtool","crm-sync-aftereachtool","quick-start","approval-options","for-new-emails","for-replies","crm-integration","events-used","related","source"]
---

## 它做什么

gmail_plugin 为使用 Gmail 的智能体提供两项功能：

### 邮件审批（before_each_tool）

发送任何邮件之前，先显示预览并请你确认。

### CRM 同步（after_each_tool）

发送后，更新 CRM 里联系人的 `last_contact` 日期。

## 快速开始

```python
from connectonion import Agent, Gmail
from connectonion.useful_plugins import gmail_plugin

gmail = Gmail()  # Requires OAuth setup: co auth google

agent = Agent("email_assistant", tools=[gmail], plugins=[gmail_plugin])

agent.input("Send an email to john@example.com about the meeting tomorrow")
```

```text
┌─ Email to Send ────────────────────────┐
│ To: john@example.com                   │
│ Subject: Meeting Tomorrow              │
│                                        │
│ Hi John,                               │
│                                        │
│ This is a reminder about our meeting   │
│ scheduled for tomorrow...              │
└────────────────────────────────────────┘
Send this email?
> Yes, send it
> Auto approve emails to 'john@example.com'
> Auto approve all emails this session

[Sending...]
CRM updated: john@example.com
```

想自己修改？运行 [`co copy gmail_plugin`](/cli)，得到一份可以编辑的副本。

## 审批选项

### 新邮件

- **Yes, send it**：发送这一封邮件
- **Auto approve emails to '{recipient}'**：本次会话里，发给这个收件人的所有邮件都自动批准
- **Auto approve all emails this session**：所有邮件都跳过审批（请谨慎使用）

### 回复

回复邮件会话时，选项类似，另外还有 "Auto approve all replies this session"。

## CRM 集成

每次邮件发送成功后，插件会自动更新联系人的 CRM 数据：

```python
@after_each_tool
def sync_crm_after_send(agent):
    trace = agent.current_session['trace'][-1]
    if trace['type'] != 'tool_result':
        return

    # Only after successful email sends
    if trace['name'] not in ('send', 'reply'):
        return
    if trace['status'] != 'success':
        return

    to = trace['args'].get('to', '')
    if not to:
        return

    # Access Gmail instance via agent.tools.gmail
    gmail = agent.tools.gmail
    today = datetime.now().strftime('%Y-%m-%d')

    # Update last_contact date, clear next_contact_date
    gmail.update_contact(to, last_contact=today, next_contact_date='')
```

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `before_each_tool` | check_email_approval | 预览并批准邮件 |
| `after_each_tool` | sync_crm_after_send | 发送后更新 CRM |

## 相关内容

**Gmail 工具**

了解 Gmail 工具本身

**日历插件**

日历日程也有类似的审批流程

## 源代码

`connectonion/useful_plugins/gmail_plugin.py`

```python
# Bundle both handlers as plugin
gmail_plugin = [
    check_email_approval,
    sync_crm_after_send,
]
```
