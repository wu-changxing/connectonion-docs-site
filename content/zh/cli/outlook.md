---
title: "Outlook CLI：邮件、日历和 Teams（co outlook） | ConnectOnion"
description: "不用注册 Azure 应用的 Outlook CLI。读取、搜索、起草、定时和发送邮件，管理日历和 Teams 会议。"
heading: "Outlook CLI（co outlook）"
source: "28e7ff50cf52"
anchors: ["quick-start","poll-a-shared-mailbox-without-writing-to-it","listen-for-new-mail","more-than-one-microsoft-account","setup","commands","co-outlook-contact-manage-contacts","co-outlook-show-the-inbox","co-outlook-inbox-list-received-email","co-outlook-read-ltgt-read-one-message","co-outlook-reply-ltgt-ltmessagegt-reply","co-outlook-send-lttogt-ltsubjectgt-ltmessagegt-send","co-outlook-sent-list-sent-email","co-outlook-search-ltquerygt-search","co-outlook-scheduled-co-outlook-cancel-ltgt-manage-scheduled-sends","co-outlook-calendar-your-calendar","same-functions-in-your-agent","troubleshooting"]
---

直接在终端里管理你 Outlook 账号的邮件、联系人和日历。智能体通过 [Outlook 工具](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md)和 [Microsoft 日历工具](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/microsoft_calendar.md)获得的 Microsoft Graph 访问能力，在这里以命令的形式提供。

Outlook 是一个产品，有三个部分：邮件、日历、联系人。`co outlook --help` 也按同样的方式分组：**Mail**、**Send**、**Scheduled sends**、**Contacts**、**Calendar**。

## 快速开始

```bash
# Connect your Microsoft account (one-time)
co auth microsoft

# Check your inbox (the zero-arg default)
co outlook

# Read message #3 from that list (the listing prints its token)
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read

# Send a message
co outlook send alice@example.com "Hello" "Thanks for the meeting today!"

# Save and find contacts
co outlook contact add "Nadia Marsh" marsh@example.com
co outlook contact search nadia

# Your calendar
co outlook calendar today
co outlook calendar teams "Design review" 2026-09-10T10:00:00Z 2026-09-10T11:00:00Z --attendees a@x.com --yes
```

全部功能就是这些，下面都是细节。每条命令结束时都会给出下一条命令，输出到管道时也一样，所以操作 `co outlook` 的智能体从来不用猜命令名。

## 轮询共享邮箱而不写入

先请邮箱所有者在 Exchange 里给登录的用户授予读取权限。如果你还用一个权限完整的账号来发送邮件，请使用单独的 env 文件。

```bash
co auth microsoft --read-only
co outlook folders --mailbox quotes@example.com --json
co outlook inbox --mailbox quotes@example.com --folder "Inbox/Quotes" --since 2026-12-10T10:00:00Z --until 2026-12-10T10:10:00Z --json
co outlook read MESSAGE_ID --mailbox quotes@example.com --json
co outlook download MESSAGE_ID --mailbox quotes@example.com --dir ./samples
```

只读配置会申请 `User.Read Mail.Read Mail.Read.Shared offline_access`，并拒绝更大的授权范围。OpenOnion 登录服务必须支持 `read-only` 配置。如果用的是租户自己的 Microsoft Entra 公共客户端，请启用公共客户端流，授予相同的委托权限，并改用下面的命令。登录和令牌刷新都直接与 Microsoft 进行。

```bash
co auth microsoft --read-only --app-id APPLICATION_UUID --tenant DIRECTORY_UUID
```

只有登录是你自己发起的，才输入显示的代码。不需要客户端密钥。用 `co auth microsoft` 可以把只读登录换成完整权限。原有的 `--core` 选项包含写入和发送权限。

读取你自己的账号时，单独用 `--folder` 就行。选择了文件夹或邮箱并加上 `--since` 时，会读取所有页，除非用 `-n` 限制为最新的若干封。时间区间包含起点，不包含终点。成功处理完整个 JSON 数组之后，把这次的结束时间作为下次的起点。请让区间稍有重叠，并按邮箱和不可变的 `id` 去重，以应对延迟到达的邮件。JSON 列表在有数据时包含 `folderPath`、`internetMessageId`、`parentFolderId`、`webLink` 和 `hasAttachments`。每次读取和下载都要传入同一个邮箱。作为附件的邮件会保存为 MIME `.eml` 文件。共享邮箱读取和 JSON 读取都不允许使用 `--mark-read`。

见 Microsoft 的[委托邮件指南](https://learn.microsoft.com/en-us/graph/outlook-share-messages-folders)、[不可变 ID](https://learn.microsoft.com/en-us/graph/outlook-immutable-id)和[设备代码登录](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code)。

## 监听新邮件

`co outlook listen` 把邮箱当作聊天收件箱来用，方式和 `co telegram listen` 一样。它使用 Microsoft Graph 的增量查询（delta query），把每封新邮件写入 `~/.co/inbox/outlook`，再由 `co outlook receive` 以一行 JSON 取出。它只读取：从不标记、移动或删除邮件，所以 `--read-only` 登录就够了。

```bash
co outlook listen                         # runs in the background; one listener per computer
co outlook receive -t 60                  # the next email as JSON; exit 124 if none came
co outlook reply ID "Thanks, quote attached"   # replies and marks the listened email done
co outlook done ID                        # handled without a reply
co outlook ls                             # queued, not yet taken
co outlook log --since 7d                 # everything the listener has seen
co outlook check                          # sign-in, mailbox, folders and queue
```

每封邮件的主题和纯文本正文在 `text` 里，发件人地址在 `sender` 里，会话在 `chat` 里。ID 都是不可变的，所以邮件被规则移动之后，`co outlook read ID` 和 `co outlook reply ID` 仍然有效。带文件的邮件会写明下载用的 `co outlook download` 命令。

设置通过环境变量完成，例如写在项目的 `.env` 里：

| 变量 | 默认值 | 作用 |
| --- | --- | --- |
| `CO_OUTLOOK_MAILBOX` | 你自己的邮箱 | 共享邮箱，例如 `quotes@example.com`。需要 `Mail.Read.Shared`，`co auth microsoft --read-only` 会申请它 |
| `CO_OUTLOOK_FOLDERS` | `Inbox` | 以逗号分隔的文件夹路径，写法和 `co outlook folders` 打印的一样 |
| `CO_OUTLOOK_FROM` | 所有人 | 只看这些发件人，用逗号分隔。设置之后也会读取垃圾邮件文件夹 |
| `CO_OUTLOOK_EVERY` | `60s` | 多久查看一次：`90`、`90s`、`5m`。不会少于 15 秒 |
| `CO_OUTLOOK_SINCE` | 现在 | 第一次监听从多久以前开始：`7d`、`12h` 或某个日期 |

只有设置了 `CO_OUTLOOK_FROM` 才会读取垃圾邮件文件夹。新客户的询价邮件经常落在那里，但如果没有发件人名单，监听程序会把每封垃圾邮件都排进队列，让你的智能体去回复。

监听程序自己不会回复。负责回信的 `host.yaml` 处理程序，只会用你自己的邮箱在原邮件会话里回复；要以共享邮箱的身份回复，需要你自己用 `co outlook reply` 发送。

## 使用多个 Microsoft 账号

连接第二个账号，例如合作公司在他们自己的 Microsoft 365 租户里给你的邮箱，不用退出你自己的账号：

```bash
co auth microsoft --add                         # sign in to the second account; your default stays
co outlook accounts                             # list them; * marks the default
co outlook --account sam@partner.example inbox  # one command as the second account
co outlook accounts default sam@partner.example # make it the default from now on
co outlook accounts remove sam@partner.example  # forget it on this computer
```

`--account` 写在命令前面，对每条 `co outlook` 命令都有效，日历和联系人也包括在内。不写时，命令使用默认账号。

默认账号仍然是 `~/.co/keys.env` 里的 `MICROSOFT_*` 记录，所以只有一个账号时没有任何变化。每个额外账号在 `~/.co/microsoft-accounts/` 里有自己的文件，只保存那个账号的登录信息，所以刷新一个账号不会动到另一个。`co outlook accounts default` 会对调两个文件里的记录，两份登录都不会丢失。默认账号要等另一个账号成为默认之后才能移除。

如果账号属于另外的项目，用 `co --env-file PATH auth microsoft` 和 `co --env-file PATH outlook inbox`，可以把它保存在那个项目的 env 文件里。

## 设置

`co outlook` 需要一个已连接的 Microsoft 账号：

```bash
co auth microsoft
```

这会打开 Microsoft 的 OAuth 流程，并把 `MICROSOFT_*` 凭据（访问令牌、刷新令牌、权限、邮箱、过期时间）保存到全局的 `~/.co/keys.env`，或 `co --env-file PATH auth microsoft` 指定的文件。项目目录本身从不决定使用哪份凭据。

保存的访问令牌在有效期内会一直使用；只有离过期不到五分钟，或 Microsoft Graph 返回 401 之后，才会刷新。1.8.4 之前，每条命令都会丢弃保存的令牌，先经过刷新代理，所以 oo-api 一出故障，明明可以访问的邮箱看起来就像过期了（#1312）。

Microsoft 凭据只留在 CLI 本地。oo-api 作为无状态代理完成 OAuth 交换和刷新，Outlook 把轮换后的令牌保存回所选的 env 文件；后端不保留这对令牌。

联系人命令需要 `Contacts.ReadWrite`，日历命令需要 `Calendars`。如果你在申请这些权限之前就登录过，请再运行一次 `co auth microsoft` 来授予，因为刷新不能扩大权限。全部申请的权限见 [Microsoft 集成](../integrations/microsoft.md)。

## 命令

### `co outlook contact`：管理联系人

联系人功能有意从简单开始：一个显示名称和一个邮箱地址。

```bash
# Create
co outlook contact add "Nadia Marsh" marsh@example.com

# List (25 by default)
co outlook contact list
co outlook contact list -n 50

# Find by a case-insensitive name or email substring
co outlook contact search nadia
co outlook contact search gmail.com -n 10
```

`list` 和 `search` 在终端里打印 Rich 表格。输出到管道时，每个联系人是用制表符分隔的 `name`、`email` 和完整的 Microsoft Graph ID，所以脚本不会得到被截断的值。

### `co outlook`：显示收件箱

不带子命令时，打印你最近的邮件，和 `co outlook inbox` 一样。

```bash
co outlook
```

### `co outlook inbox`：列出收到的邮件

```bash
co outlook inbox                 # last 10
co outlook inbox -n 25           # last 25  (alias: --last)
co outlook inbox -u              # only unread  (alias: --unread)
```

未读邮件前面有绿色的 `●`。最左边的 `#` 是邮件的编号。每份收件箱列表或搜索列表还会打印一行 `Listing: <listing-id> (expires in 15 minutes ...)`；编号只代表*那份*列表里的行，所以两个要一起传：`co outlook read 3 --listing <listing-id>`。列表 ID 绑定已连接的账号，15 分钟后过期；之后的列表（包括空列表）都不会改变旧列表 ID 里各行的指向。没有 `--listing` 的单独编号会被拒绝，而不是靠猜。1.8.9 之前只保存一份编号，它在 `inbox --json` 和空搜索之后仍然有效，`reply 1` 可能会回复给另一个人，而不是屏幕上显示的那个人（#1754）。`--json` 输出带有完整的邮件 ID，不固定列表；完整 ID 在任何地方都能用，不需要列表 ID。

**选项**

- `--last, -n`：显示多少封（默认 10）
- `--unread, -u`：只显示未读邮件

### `co outlook read <#>`：阅读一封邮件

```bash
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read
co outlook read <message-id>
```

打印完整内容（发件人、主题、日期、正文）。可以用 `#` 加上显示它的那份收件箱或搜索列表的 `--listing` ID，也可以用完整的 Graph 邮件 ID。默认保持未读。如果希望打开后就算处理过，请加 `--mark-read`；这个选项需要 `Mail.ReadWrite` 权限。

### `co outlook reply <#> <message>`：回复

```bash
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply <message-id> "Sounds good, see you then."
```

对那份列表里的邮件（或完整的邮件 ID）发送回复，保持在同一个会话里。消息写成 `-` 可以从 stdin 读取回复正文；用 `--at +2h`（或 UTC 的 ISO 时间）可以像定时发送一样安排回复。定时回复是一封由 Exchange 保管到那个时间的回复草稿，所以需要 `Mail.ReadWrite` 权限，并且和其他定时发送一样出现在 `co outlook scheduled` 里。

**选项**

- `--listing`：表格旁边打印的列表 ID；使用 `#` 时必须给出
- `--all`：回复邮件里的所有人（原来的收件人和抄送人），而不只是发件人
- `--cc`：抄送人（用逗号分隔）；回复仍留在原来的会话里
- `--bcc`：密送人（用逗号分隔）
- `--attach, -a FILE`：附上本地文件；多个文件就重复使用
- `--at`：定时送达：`+30m`、`+2h` 或 UTC 的 ISO 时间

**抄送给第三个人**：`--cc` 和 `--bcc` 直接设置在 Graph 的回复操作上（使用 `--at` 时设置在延迟发送的回复草稿上），所以邮件保留 `In-Reply-To` / `References` 头，落在原有的会话里。1.8.4b1 之前，要抄送给别人，只能用 `co outlook send` 新发一封主题带 "RE:" 的邮件，收件人看到的是一个没有历史的新会话（#1247）：

```bash
co outlook reply 3 "Looping in Sam so he has the context." --listing <listing-id> --cc sam@example.com
```

**回复多人会话**：普通回复只到发件人。`--all` 会调用 Graph 的 `replyAll`（使用 `--at` 时用 `createReplyAll` 生成草稿），所以原邮件的收件人和抄送人都会在同一个会话里收到答复。1.8.9b19 之前，要让所有人都收到，只能用 `co outlook send` 新发一封主题带 "Re:" 的邮件，在每个收件人那边都是一个新会话（#1834）：

```bash
co outlook reply 3 "Thanks both, Thursday works." --listing <listing-id> --all
```

`--all` 可以和 `--cc`、`--bcc`、`--attach`、`--at` 一起用。使用 `--cc` 时，指定的人会加到原来的抄送里，而不是取代它；你自己不会出现在抄送里。

**附件**：文件、大小限制和参数都和 `send` 一样，仍然是真正的回复：

```bash
co outlook reply 3 "Signed copy attached." --listing <listing-id> \
    --attach signed.pdf --attach cover.png
```

文件随 Graph 的回复操作一起发送，所以邮件留在原来的会话里，而不是作为新邮件发出。附件和 `--at` 可以同时使用：定时回复会保留文件（在安排发送之前就加到回复草稿里）。

### `co outlook send <to> <subject> <message>`：发送

```bash
co outlook send bob@example.com "Subject line" "Body text"
```

三个参数都按位置填写，并且都是必需的。`to`、`--cc` 和 `--bcc` 可以填多个地址，用逗号分隔。

**选项**

- `--cc`：抄送人（用逗号分隔）
- `--bcc`：密送人（用逗号分隔）
- `--attach, -a FILE`：附上本地文件；多个文件就重复使用
- `--at`：定时送达：`+30m`、`+2h` 或 UTC 的 ISO 时间

**附件**：截图、PDF、图片，什么都可以：

```bash
co outlook send bob@example.com "Report" "See attached." \
    --attach report.pdf --attach screenshot.png
```

> Graph 的 `sendMail` 对附件总大小的限制约为 3MB。人直接运行 CLI 时，可以明确指定项目之外的文件；给智能体用的 `Outlook()` 工具仍然只能使用项目内的文件。

**定时发送**：邮件会创建为带有延迟发送时间的草稿，由 Exchange 保管到那个时间。创建草稿需要 `Mail.ReadWrite` 权限，`co auth microsoft` 默认会授予；在加入这个权限之前签发的令牌，需要再运行一次 `co auth microsoft`：

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook send bob@example.com "Launch" "We're live!" --at 2026-07-06T15:30:00Z
```

`+30m` / `+2h` 相对于现在计算；其他写法都当作 UTC 的 ISO 时间。确认信息会写明怎样撤回，因为定时发送正是你最可能想撤回的那一种（#1314）：

```
✓ Scheduled for 2026-09-09T22:30:00Z to bob@example.com
  From: you@example.com
  Cancel before it goes out: co outlook scheduled, then co outlook cancel <#>
Next: co outlook scheduled
```

**存为草稿**：`--draft` 把邮件放进你的 Outlook 草稿箱而不是发送，由你自己写完再发。它可以和 `--cc`、`--bcc`、`--attach` 一起用，需要同样的 `Mail.ReadWrite` 权限，并打印一个打开草稿的链接。`reply --draft` 让回复留在原来的会话里，收件人和抄送人都已填好。草稿从不会被发送，所以 `--draft` 和 `--at` 一起用会被拒绝（#2729）：

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
co outlook drafts          # unsent drafts, newest first, numbered, with links; scheduled sends are left out
co outlook send-draft 1               # send draft 1 as it now reads in Outlook
co outlook send-draft 1 --at +2h      # or schedule it: it moves to co outlook scheduled
co outlook delete-draft 2             # delete draft 2
```

`send-draft` 和 `delete-draft` 只接受最近一份 `co outlook drafts` 列表里的编号，并且会先读取邮件：只要不是草稿（收到的或已发送的邮件），就会拒绝，而不会发送或删除。

**较长的正文**：消息写成 `-`，从 stdin 读取正文：

```bash
co outlook send alice@example.com "Weekly update" - < body.txt
```

### `co outlook sent`：列出已发送的邮件

```bash
co outlook sent            # last 10
co outlook sent -n 25      # last 25
```

### `co outlook search <query>`：搜索

```bash
co outlook search "quarterly report"
co outlook search invoice -n 25
```

通过 Microsoft Graph 搜索匹配主题和正文。

### `co outlook scheduled` / `co outlook cancel <#>`：管理定时发送

```bash
co outlook scheduled      # what's queued, and when it sends
co outlook cancel 1       # cancel it before Exchange sends it
```

显示等待定时送达的每封邮件（延迟发送的草稿），带有取消时用的编号，以及收件人、主题和本地发送时间：

```
                     ⏰ Outlook — scheduled sends
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━┓
┃ To                          ┃ Subject                ┃ Sends at     ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━┩
│ greta.holloway@unsw.edu.au │ RE: Access to the MCIC │ Jul 07 08:00 │
└─────────────────────────────┴────────────────────────┴──────────────┘
```

定时邮件在送达之前一直放在草稿箱里；`cancel` 会删除待发送的邮件，所以它不会再发出。（有些 Exchange 工作或学校租户会以 403 拒绝删除，这时请用 Outlook 自己的“取消发送”。）

### `co outlook calendar`：你的日历

`co gcalendar` 为 Google 做的事，这里为 Microsoft 逐条对应地做了一遍（Google 那边叫 `meet` 的，这里叫 `teams`）。日程 ID 是稳定的 Graph ID，从来不是行号。读取会立即执行；每次写入默认先预览，并打印真正执行所需的、带 `--yes` 的完整命令。

| 命令 | `MicrosoftCalendar` 上的 Python 方法 |
| --- | --- |
| `list --days 7 -n 20` | `list_events` |
| `today` | `get_today_events` |
| `read EVENT_ID` | `get_event` |
| `meetings --days 7` | `get_upcoming_meetings` |
| `free 2026-09-10 --minutes 30` | `find_free_slots` |
| `create TITLE START END [--attendees … --location … --description …]` | `create_event` |
| `teams TITLE START END --attendees EMAILS` | `create_teams_meeting` |
| `update EVENT_ID --title … --start … --end …` | `update_event` |
| `delete EVENT_ID` | `delete_event` |

```bash
co outlook calendar                                 # bare = upcoming events
co outlook calendar today
co outlook calendar free 2026-09-10 --minutes 30
co outlook calendar create "Standup" 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00
# {"mode": "preview", "operation": "create", ...}
# No changes made.
# Next: co outlook calendar create Standup 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00 --yes
```

时间：带偏移量的 ISO 时间会换算成 UTC，不带时区的时间就当作 UTC；Graph 收到的每个日程都是 `timeZone: UTC`。打印的每个时间都写明时区：列表里写 `UTC`；创建时如果输入了偏移量，就按那个偏移量确认（`Start: 2026-09-10 09:00 AM +10:00`），方便和输入的内容核对。1.8.9 之前，打印的时间不带时区，悉尼下午 4 点的会议会显示成 `06:00 AM`（#1755）。`update` 会保留没有给出的字段；空字符串不会清空字段。`free` 只看这个日历在 09:00–17:00 UTC 的空闲时间，不看参会人的。需要 `Calendars` 权限。

退出码 0 表示读取、预览或写入成功；1 表示操作失败，并附有恢复命令；2 表示参数无效。Graph 出错时会打印 HTTP 状态和下一条命令，从不打印响应正文。

## 在智能体里使用同样的功能

CLI 只是对 [Outlook 工具](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md)的一层薄封装，所以 `co outlook` 能做的，你的智能体也都能做：

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Check my inbox and send the report to alice@example.com")
```

或者直接调用：

```python
outlook = Outlook()
outlook.list_inbox(last=10, unread=True)
outlook.add_contact("Nadia Marsh", "marsh@example.com")
outlook.list_contacts(max_results=25)
outlook.search_contacts("nadia")
outlook.send(
    "alice@example.com", "Report", "See attached.",
    attachments=["report.pdf"],
    send_at="2026-07-06T15:30:00Z",
)
```

## 故障排查

每次失败都会指出真正出问题的是哪一层，所以打印的 `Next:` 行就是解决办法（#1313）。可能出问题的有三层，各有对应的命令：

| 打印的原因 | 哪一层 | 下一条命令 |
| --- | --- | --- |
| `Microsoft account not connected` | 本地没有记录 | `co auth microsoft` |
| `Microsoft <scope> permission missing`（Mail、`Contacts.ReadWrite`、`Calendars`） | 记录早于这个权限 | `co auth microsoft`；刷新不能扩大权限 |
| `No OpenOnion API key …` / `OpenOnion authentication failed while refreshing provider access.` | 你的 OpenOnion key 缺失或失效；Microsoft 的授权没有问题 | `co auth` |
| `Microsoft authorization expired or was revoked.` | Microsoft 拒绝了刷新令牌 | `co auth microsoft` |
| `Microsoft access token is expiring and the saved record has no refresh token.` | 本地记录不完整 | `co auth microsoft` |
| `Microsoft Graph API error (HTTP nnn).` | Graph 拒绝了调用；从不打印正文 | 该命令自己给出的下一步（`co outlook inbox`、`co outlook calendar list`） |

其他情况：

- **`No email #N in your inbox`** → 编号超出范围；运行 `co outlook inbox` 刷新列表。
- **`co outlook cancel` 被 403 拒绝** → 有些 Exchange 工作或学校租户不允许通过 API 删除延迟发送的邮件；请改用 Outlook 里的“取消发送”。个人 outlook.com 账号可以正常取消。

Teams 会议需要工作或学校的 Microsoft 账号。在创建任何内容之前，`co outlook calendar teams` 会读取日历的 `allowedOnlineMeetingProviders`；如果其中没有 `teamsForBusiness`（个人 outlook.com 账号会显示 `unknown`），它以退出码 1 退出，提示 "This Microsoft account can't create Teams meetings"，既不会创建日程，也不会发送邀请。如果没有这项检查，Graph 会忽略 Teams 请求，照样创建日程，并给每位参会人发一封没有链接的邀请。

如果账号允许使用 Teams，但创建后返回的日程仍然没有可用的会议链接，命令会以退出码 1 退出，并保留日程 ID。请按 `co outlook calendar read EVENT_ID` 查看那个日程，不要重复创建。如果没有返回日程 ID，再次写入之前必须先列出日历。
