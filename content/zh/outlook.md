---
title: "Python 智能体接入 Outlook | ConnectOnion"
description: "用基于 Microsoft Graph 的 Outlook 工具，在 Python 智能体里读取、搜索、发送和管理邮件。"
heading: "Outlook"
lead: "通过 Microsoft Graph API，让你的智能体完整使用 Outlook：读取、搜索、发送和管理邮件。"
source: "6bf2d1bf3be1"
anchors: ["usage","quick-start","setup","cli-co-outlook","send-options","-cc-bcc","-attach-a","-at","message-","manage-scheduled-sends","agent-methods","reading-emails","readinboxlast10-unreadfalse","getsentemailsmaxresults10","getemailbodyemailid","search","searchemailsquery-maxresults10","sending-emails","sendto-subject-body-ccnone-bccnone","replyemailid-body","actions","markreademailid","markunreademailid","archiveemailemailid","stats","countunread","getmyemail","complete-example","customizing","troubleshooting","missing-microsoft-mail-scopes","credentials-not-found","token-expired","related","microsoft-integration","gmail"]
---

## 用法

方式一：直接导入

```python
from connectonion import Outlook

agent = Agent("assistant", tools=[Outlook()])
```

方式二：复制后自行修改

```bash
co copy outlook
```

```python
from tools.outlook import Outlook  # Your local copy
```

## 快速开始

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Show me my recent emails")
agent.input("Send an email to alice@example.com saying hello")
```

## 设置

用 Microsoft 账号授权：

```bash
co auth microsoft
```

现在你的智能体可以读取和管理 Outlook 邮件了。

**想换账号**？再运行一次 `co auth microsoft`，连接另一个 Microsoft 账号。

## CLI：co outlook

不需要智能体也能用你的邮箱，同一个 Outlook 连接还提供了一套 CLI。运行 `co auth microsoft` 之后，直接在终端处理邮件：

```bash
co outlook
```

```bash
co outlook inbox --unread
co outlook inbox --last 25
```

```bash
co outlook read 3
```

```bash
co outlook send alice@example.com "Quarterly report" "Draft attached, feedback welcome."
```

```bash
co outlook reply 3 "Sounds good, see you then."
```

```bash
co outlook sent
co outlook search "invoice"
```

### 发送选项

#### --cc, --bcc

抄送/密送收件人（多个用逗号分隔）

#### --attach, -a

附上本地文件，比如图片、截图、PDF。多个文件就重复使用这个参数。Microsoft Graph 把总大小限制在约 3 MB。

#### --at

定时发送：`+30m`、`+2h`，或 `2026-07-06T15:30:00Z` 这样的 UTC ISO 时间。它使用 Exchange 的延迟投递，邮件在服务端等待，所以你的电脑离线也没关系。

#### message = '-'

从 stdin 读取邮件正文，可以用管道传入命令输出或文件。

```bash
co outlook send alice@example.com "Screenshots" "See attached" --cc bob@example.com --attach shot1.png --attach shot2.png --at +2h
```

### 管理定时发送

定时邮件在发送之前一直放在草稿箱里。可以查看排队中的邮件，也可以在 Exchange 发出之前取消：

```bash
co outlook scheduled
```

```bash
co outlook cancel 1
```

`cancel` 会删除待发送的邮件，这样它就不会发出。有些 Exchange 工作/学校租户会用 403 拒绝删除，这时请用 Outlook 自带的 "Cancel Send"。个人 outlook.com 账号可以正常取消。

## 智能体方法

### 读取邮件

#### read_inbox(last=10, unread=False)

读取收件箱里的邮件

- `last`：邮件数量（默认：10）
- `unread`：只读未读邮件（默认：False）

#### get_sent_emails(max_results=10)

获取你发出的邮件

#### get_email_body(email_id)

获取邮件的完整内容，包括邮件头

### 搜索

#### search_emails(query, max_results=10)

用 Microsoft Graph 搜索邮件

查询示例：

- "quarterly report"
- "meeting notes"
- "invoice"

### 发送邮件

#### send(to, subject, body, cc=None, bcc=None)

通过 Microsoft Graph API 发送邮件

- `to`：收件人邮箱（多个用逗号分隔）
- `subject`：邮件主题
- `body`：邮件正文（纯文本）
- `cc`：抄送收件人，可选
- `bcc`：密送收件人，可选

#### reply(email_id, body)

回复一封已有的邮件

### 操作

#### mark_read(email_id)

把邮件标为已读

#### mark_unread(email_id)

把邮件标为未读

#### archive_email(email_id)

把邮件移到归档文件夹

### 统计

#### count_unread()

统计收件箱里的未读邮件数量

#### get_my_email()

获取已连接的 Microsoft 邮箱地址

## 完整示例

```python
from connectonion import Agent, Outlook, Memory

outlook = Outlook()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[outlook, memory],
    system_prompt="You help manage Outlook emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and summarize them")
agent.input("Send an email to alice@example.com about the project update")
agent.input("Find all emails about the quarterly report")
agent.input("How many unread emails do I have?")
```

## 自行修改

想改变 Outlook 工具的行为？把源代码复制到你的项目里：

```bash
co copy outlook
```

然后从本地副本导入：

```python
# from connectonion import Outlook  # Before
from tools.outlook import Outlook    # After - customize freely!
```

## 故障排查

#### 缺少 Microsoft 邮件权限

运行 `co auth microsoft`

#### 找不到凭据

运行 `co auth microsoft`

#### 令牌已过期

令牌会自动刷新。如果问题仍然存在，请再运行一次 `co auth microsoft`。

## 相关内容

#### Microsoft 集成

完整的 OAuth 设置和日历集成

#### Gmail

给 Google 用户的 Gmail 集成
