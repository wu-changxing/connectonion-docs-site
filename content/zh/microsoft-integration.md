---
title: "Microsoft 集成：智能体接入 Outlook 和日历 | ConnectOnion"
description: "让 AI 智能体通过 Outlook 发送邮件、读取日历日程，30 秒完成设置。附 Python 示例和配置说明。"
heading: "Microsoft 集成"
source: "bcd92e695031"
anchors: ["quick-start","what-happens","prerequisites","what-gets-saved","security-notes","permissions-requested","privacy-first","using-microsoft-oauth-in-agents","send-email-via-outlook","read-calendar-events","outlook-tool-methods","microsoft-calendar-tool-methods","troubleshooting","not-authenticated-with-openonion","authorization-timeout","credentials-not-working","revoke-access","google-vs-microsoft"]
---

让 AI 智能体通过 Outlook 发送邮件、读取日历日程，30 秒完成设置。

## 快速开始

```bash
co auth microsoft
```

### 会发生什么：

1. 用一把临时加密密钥启动一个临时的 `127.0.0.1` 回调
2. 在浏览器里打开 Microsoft OAuth 授权页面
3. 你授予邮件和日历权限
4. 加密的结果直接返回给 CLI；只有成功之后，凭据才会保存到本地 `.env` 和全局 `~/.co/keys.env`
5. 马上就能使用 Outlook 和日历工具

就这样。你的智能体现在可以通过 Outlook 发送邮件，也能读取你的 Microsoft 日历。

## 前提条件

运行 `co auth microsoft` 之前，必须先登录 OpenOnion：

```bash
co auth
```

这会创建你的 `OPENONION_API_KEY`，Microsoft OAuth 需要它才能工作。

## 会保存什么

认证成功后，你的 `.env` 文件里会有：

```bash
# Microsoft OAuth Credentials
MICROSOFT_ACCESS_TOKEN=eyJ0eXAi...
MICROSOFT_REFRESH_TOKEN=0.ATcA...
MICROSOFT_TOKEN_EXPIRES_AT=2025-12-31T23:59:59
MICROSOFT_SCOPES=Mail.Read,Mail.Send,Calendars.Read,Calendars.ReadWrite
MICROSOFT_EMAIL=your.email@outlook.com
```

### 安全说明

- 凭据会同时保存到本地 `.env` 和 `~/.co/keys.env`
- 在 Unix 系统上，文件权限设为 `0600`（只有所有者可以读写）
- oo-api 不保存 Microsoft 令牌，也不保存加密的凭据内容
- 刷新通过无状态的后端代理完成；轮换后的令牌由 CLI 保存到本地 env 文件
- 你可以随时在 Microsoft 账号设置里撤销访问权限

## 申请的权限

运行 `co auth microsoft` 时，我们会申请这些 Microsoft Graph API 权限范围：

| 权限范围 | 用途 | 智能体能做什么 |
| --- | --- | --- |
| Mail.Read | 读取用户邮件 | 读取收件箱，搜索邮件 |
| Mail.Send | 以你的名义发送邮件 | 通过 Outlook 发送邮件 |
| Calendars.Read | 读取日历日程 | 读取你的日历，查看空闲时间 |
| Calendars.ReadWrite | 创建/修改日程 | 创建和更新日历日程 |
| User.Read | 获取你的个人资料 | 识别连接的是哪个 Microsoft 账号 |

### 隐私优先

我们只申请必要的权限。我们不能：

- ✕ 删除你的邮件
- ✕ 访问你的 OneDrive 或其他服务
- ✕ 访问基本资料以外的联系人信息

## 在智能体里使用 Microsoft OAuth

认证之后，你的智能体就能使用基于 Microsoft 的工具：

### 通过 Outlook 发送邮件

```python
from connectonion import Agent, Outlook

outlook = Outlook()

agent = Agent(
    "Outlook Assistant",
    tools=[outlook]
)

agent.input("Send an email to alice@example.com saying hello")
```

### 读取日历日程

```python
from connectonion import Agent, MicrosoftCalendar

calendar = MicrosoftCalendar()

agent = Agent(
    "Calendar Assistant",
    tools=[calendar]
)

agent.input("What's on my calendar this week?")
```

## Outlook 工具方法

`Outlook` 工具提供这些能力：

```python
from connectonion import Outlook

outlook = Outlook()

# Reading emails
outlook.read_inbox(last=10, unread=False)  # Get recent inbox emails
outlook.get_sent_emails(max_results=10)    # Get sent emails
outlook.search_emails("quarterly report")   # Search all emails
outlook.get_email_body(email_id)           # Get full email content

# Sending emails
outlook.send(to="alice@example.com", subject="Hello", body="Hi there!")
outlook.send(to="alice@example.com", subject="Hello", body="Hi!", cc="bob@example.com")
outlook.reply(email_id, body="Thanks for your message")

# Actions
outlook.mark_read(email_id)     # Mark email as read
outlook.mark_unread(email_id)   # Mark email as unread
outlook.archive_email(email_id) # Move to archive folder

# Stats
outlook.count_unread()          # Count unread emails in inbox
outlook.get_my_email()          # Get connected Microsoft email address
```

## Microsoft 日历工具方法

`MicrosoftCalendar` 工具提供：

```python
from connectonion import MicrosoftCalendar

calendar = MicrosoftCalendar()

# Reading events
calendar.list_events(days_ahead=7, max_results=20)  # Get upcoming events
calendar.get_today_events()                          # Get today's events
calendar.get_event(event_id)                         # Get event details

# Creating events
calendar.create_event(
    title="Team Meeting",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    description="Weekly sync",
    attendees="alice@example.com,bob@example.com",
    location="Conference Room A"
)

# Create Teams meeting (with auto-generated meeting link)
calendar.create_teams_meeting(
    title="Project Sync",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    attendees="alice@example.com,bob@example.com"
)

# Updating & deleting
calendar.update_event(event_id, title="Updated Title")
calendar.delete_event(event_id)

# Meetings & availability
calendar.get_upcoming_meetings(days_ahead=7)   # Get events with attendees
calendar.find_free_slots("2025-01-15", duration_minutes=60)  # Find free time
calendar.check_availability("2025-01-15 14:00")  # Check if specific time is free
```

## 故障排查

### "Not authenticated with OpenOnion"

需要先运行 `co auth`，拿到你的 `OPENONION_API_KEY`：

```bash
co auth
co auth microsoft
```

### 授权超时

如果浏览器窗口在 5 分钟内没有完成授权：

```bash
co auth microsoft
```

这条命令会等待临时的 localhost 回调。后端不会保存结果供以后轮询。

### 凭据不起作用

检查凭据是否已正确保存：

```bash
# Check local .env
cat .env | grep MICROSOFT_

# Check global keys
cat ~/.co/keys.env | grep MICROSOFT_
```

如果凭据存在但不起作用，请重新认证：

```bash
co auth microsoft
```

### 撤销访问权限

要断开你的 Microsoft 账号：

- 1.打开 [Microsoft 账号权限页面](https://account.live.com/consent/Manage)
- 2.找到 "OpenOnion"，点击 "Remove"

## Google 与 Microsoft 对比

两种集成使用相同的 CLI 模式：

| 特性 | Google | Microsoft |
| --- | --- | --- |
| 命令 | co auth google | co auth microsoft |
| 邮件 | Gmail | Outlook |
| 日历 | Google 日历 | Microsoft 日历 |
| API | Google APIs | Microsoft Graph API |
