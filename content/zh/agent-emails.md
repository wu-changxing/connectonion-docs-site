---
title: "用 Python 让 AI 智能体收发邮件 | ConnectOnion"
description: "用 send_email() 和 get_emails()，直接在 Python 里发送邮件、读取智能体自己的邮箱。"
heading: "智能体邮件"
lead: "用简单的函数收发邮件。不用配置，也不复杂。"
source: "72b86cbbc72b"
anchors: ["quick-start","two-capabilities","send-email","receive-emails","all-functions","agent-emails-vs-gmail","agent-emails-this-page","gmail-oauth"]
---

## 快速开始

```python
from connectonion import send_email, get_emails

# Send an email
send_email("alice@example.com", "Hello!", "Welcome to our platform")

# Read your emails
emails = get_emails(unread=True)
for email in emails:
    print(f"{email['from']}: {email['subject']}")
```

## 两种能力

### 发送邮件

零配置发送邮件。你的智能体会自动得到一个专属邮箱地址。

`send_email(to, subject, message)`

### 接收邮件

读取任何 IMAP 收件箱里的邮件。Gmail、Outlook 或其他服务商都可以。

`get_emails(last=10, unread=False)`

## 全部函数

```python
# Sending (via OpenOnion - zero config)
send_email(to, subject, message)     # Send an email

# Receiving (via IMAP - any provider)
get_emails(last=10, unread=False)    # Get emails from inbox
mark_read(email_id)                  # Mark as read
mark_unread(email_id)                # Mark as unread
```

## 智能体邮件与 Gmail 对比

### 智能体邮件（本页）

- 函数简单：send_email、get_emails
- 支持任何邮件服务商（IMAP）
- 发送零配置（OpenOnion）
- 最适合简单的自动化

### Gmail（OAuth）

- 完整的 Gmail 类，有 15 个以上的方法
- 标签、归档、星标、移到回收站
- 高级搜索和 CRM 功能
- 最适合重度使用 Gmail 的人

需要更多功能？看看 [Gmail](/gmail)，可以完整管理收件箱。
