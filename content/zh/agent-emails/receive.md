---
title: "用 Python 接收智能体邮件 | ConnectOnion"
description: "调用 get_emails(unread=True) 获取未读邮件，在智能体里处理发件人、主题和正文。"
heading: "接收邮件"
lead: "一行代码查看收件箱，安全地处理邮件，保持简单。"
source: "0eb09c457b15"
anchors: ["usage","quick-start","core-concept","setup","common-patterns","check-for-new-emails","get-latest-email","reply-to-emails","api-reference","getemailslast10-unreadfalse","markreademailid","markunreademailid","email-agent-example","why-no-auto-mark","the-problem-with-auto-marking","our-safe-approach","philosophy"]
---

## 用法

方式一：直接导入

```python
from connectonion import get_emails, mark_read

agent = Agent("assistant", tools=[get_emails, mark_read])
```

方式二：复制后自行修改

```bash
co copy get_emails
```

```python
from tools.get_emails import get_emails, mark_read  # Your local copy
```

## 快速开始

10 秒

```python
from connectonion import get_emails, send_email, mark_read

# Get your emails
emails = get_emails()
```

就这样，邮件到手了。

## 核心概念

只有三个函数：

```python
get_emails(last=10, unread=False)  # Get emails
send_email(to, subject, message)   # Send email (already done)
mark_read(email_id)                # Mark as read after processing
```

重要：邮件**不会**自动标为已读。什么时候标记由你决定。

## 设置

不需要任何配置。智能体的邮箱会自动开通：

```bash
co init
co auth
```

你的智能体用 `0x{your_key}@mail.openonion.ai` 收信，这个地址以 `AGENT_EMAIL` 的名字保存在 `~/.co/keys.env` 里。

## 常见模式

### 检查新邮件

```python
from connectonion import get_emails, mark_read

# Get unread emails
new_emails = get_emails(unread=True)

for email in new_emails:
    print(f"New from {email['from']}: {email['subject']}")

    # Process the email
    if process_email(email):
        mark_read(email['id'])  # Only mark if processed successfully
```

### 获取最新一封邮件

```python
# Get just the most recent email
emails = get_emails(last=1)
if emails:
    latest = emails[0]
    print(f"Latest: {latest['subject']}")
```

### 回复邮件

```python
from connectonion import get_emails, send_email, mark_read

# Check and reply pattern
for email in get_emails(unread=True):
    if "urgent" in email["subject"].lower():
        # Send reply
        send_email(
            email["from"],
            f"Re: {email['subject']}",
            "I'm on it!"
        )
        # Mark as handled
        mark_read(email['id'])
```

## API 参考

### get_emails(last=10, unread=False)

从收件箱获取邮件。

`last`：要获取的邮件数量（默认：10）

`unread`：只获取未读邮件（默认：False）

返回一个由邮件字典组成的列表：

```python
[
    {
        'id': 'msg_123',
        'from': 'alice@example.com',
        'subject': 'Project Update',
        'message': 'The new feature is ready...',
        'timestamp': '2024-01-15T10:30:00Z',
        'read': False
    }
]
```

### mark_read(email_id)

把邮件标为已读。

`email_id`：get_emails() 返回的邮件 ID

### mark_unread(email_id)

把邮件标为未读。

`email_id`：get_emails() 返回的邮件 ID

## 邮件智能体示例

```python
from connectonion import Agent, get_emails, send_email, mark_read

def check_inbox() -> str:
    """Check inbox for new emails."""
    emails = get_emails(unread=True)
    if not emails:
        return "No new emails"
    return f"Found {len(emails)} unread emails:\n" + "\n".join(
        f"- {e['from']}: {e['subject']}" for e in emails
    )

def reply_to_email(email_id: str, message: str) -> str:
    """Reply to an email by ID."""
    emails = get_emails(last=50)
    email = next((e for e in emails if e['id'] == email_id), None)
    if not email:
        return "Email not found"

    send_email(email['from'], f"Re: {email['subject']}", message)
    mark_read(email_id)
    return f"Replied to {email['from']}"

agent = Agent(
    name="email-assistant",
    tools=[check_inbox, reply_to_email],
    system_prompt="You help manage emails. Check inbox and reply as needed."
)

agent.input("Check my inbox and summarize what's there")
```

## 为什么不自动标为已读？

### 自动标记的问题

```python
# BAD: Auto-mark on fetch
emails = get_emails(unread=True)  # Server marks as read
process_emails(emails)            # Crashes!
# Emails lost forever - marked read but not processed!
```

### 我们的安全做法

```python
# GOOD: Explicit marking
emails = get_emails(unread=True)  # Stays unread
process_emails(emails)            # Process them
mark_read([e['id'] for e in emails])  # Mark only after success
```

需要完整的 Gmail 功能（标签、搜索、CRM）？请看 [Gmail](/gmail)。

## 设计理念

邮件的事，三个函数就够：

- `get_emails()`：读取邮件
- `send_email()`：发送邮件
- `mark_read()`：标记为已处理

不复杂，不绕弯，只管邮件。

让简单的事保持简单。
