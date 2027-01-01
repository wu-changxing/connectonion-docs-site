---
title: "Gmail CLI：给 Claude Code、Codex 和脚本用（co gmail） | ConnectOnion"
description: "不用创建 Google Cloud 项目的 Gmail CLI。在终端里阅读、搜索、起草、发送和回复邮件，也可以交给 Claude Code 或 Codex 来做。"
heading: "Gmail CLI（`co gmail`）"
source: "0defe3aa7781"
anchors: ["quick-start","setup","how-it-compares-with-other-gmail-command-line-tools","commands","co-gmail-show-the-inbox","co-gmail-read-ltgt-read-one-email","co-gmail-reply-ltgt-ltmessagegt-reply","co-gmail-draft-build-and-review-an-unsent-message","co-gmail-send-lttogt-ltsubjectgt-ltmessagegt-send-immediately","co-gmail-sent-recently-sent","co-gmail-search-ltquerygt-search","piping","structured-pages-and-mailbox-actions","human-output","using-it-from-an-agent","troubleshooting","see-also"]
---

直接在终端里用你的 Gmail 账号收发邮件。它和 [Gmail 工具](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md)给智能体用的是同样的 Gmail API 权限，只是做成了命令。

## 快速开始

```bash
# Connect your Google account (one-time)
co auth google

# Check your inbox (the zero-arg default)
co gmail

# Read message #3 from the inbox list
co gmail read 3 --listing <listing-id>

# Create, review, and then explicitly send a draft
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft list               # choose the new draft's row from this listing
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

请使用和你的草稿对应的那一行；`create` 会打印完整的 ID，但不会把它排成第 1 行。也可以直接用这个 ID，不用再列一次。

## 设置

`co gmail` 需要先连接 Google 账号：

```bash
co auth google
```

这会打开 Google 的 OAuth 授权流程，并把 `GOOGLE_*` 凭据（访问令牌、刷新令牌、权限范围、邮箱）保存到选中的 env 文件，默认是全局的 `~/.co/keys.env`。要明确选择别的文件，请用 `co --env-file /absolute/project/.env auth google`。令牌会自动刷新：每条命令开始时都会更新访问令牌，所以只需要授权一次。创建和编辑草稿需要 `gmail.modify` 权限；如果旧令牌没有这项权限，请重新连接。

会请求哪些权限，见 [Google 集成](../integrations/google.md)。

## 和其他 Gmail 命令行工具对比

`co gmail` 不需要 Google Cloud 项目，也不需要应用专用密码：在浏览器里登录一次 Google 就行。表里的其他工具需要你自己准备项目、应用专用密码或令牌。

| 工具 | 能读邮件吗 | 先要准备什么 | 适合什么情况 |
| --- | --- | --- | --- |
| `co gmail` | 能 | 在浏览器里运行一次 `co auth google` | 想在终端里，或在 Claude Code、Codex 里用 Gmail，而且草稿发送前要先检查 |
| [`gwscli`](https://developers.google.com/workspace/guides/workspace-cli)，Google 官方的 Workspace CLI | 能 | Google Cloud 项目和 OAuth 客户端 | 想用 Google 自己的工具 |
| [`gog`](https://github.com/openclaw/gogcli) | 能 | Google Cloud 项目和桌面应用类型的 OAuth 客户端 | 想用一条命令管大部分 Google Workspace 应用，并且需要只读模式 |
| [Himalaya](https://github.com/pimalaya/himalaya) | 能 | 应用专用密码，或另一个程序提供的令牌 | 还要通过 IMAP、JMAP 或 Microsoft Graph 读其他邮箱 |
| [`msmtp`](https://marlam.de/msmtp/) | 不能，只能发送 | 应用专用密码，或 OAuth 令牌 | 服务器或脚本只需要发邮件 |

应用专用密码只能用在开启了两步验证的账号上，而且 Google 说[不建议使用应用专用密码](https://support.google.com/accounts/answer/185833)。

其他工具的说明来自它们各自的官方文档，查阅日期是 2027 年 1 月 1 日。

## 命令

### `co gmail`：查看收件箱

不带子命令时，打印你最近的邮件，和 `co gmail inbox` 一样。

```bash
co gmail                 # 10 most recent
co gmail inbox -n 25     # last 25
co gmail inbox -u        # unread only
```

每次列出邮件都会打印一行 `Listing:`，里面是列表 ID。用编号时必须带上它，例如 `co gmail read 3 --listing <listing-id>`。完整的邮件 ID 不需要列表 ID。列表会固定保存 15 分钟，并绑定到服务商确认过的账号。再打开别的收件箱、搜索、已发送或空列表，都不会改变先前列表里的行。最多保留 128 份列表；已过期、被清除、损坏或不匹配的列表会以退出码 1 退出。这时请重新列出，或使用完整的 ID。旧版的“最近一次列表”缓存会被忽略；现在只写编号会直接失败，不会去猜你指的是哪封邮件。

绿色的 ● 表示未读。

### `co gmail read <#>`：阅读一封邮件

```bash
co gmail read 3 --listing <listing-id>                    # by listing number
co gmail read 18f2c9d0a1b2c3d4     # by full message id
co gmail read 3 --listing <listing-id> --mark-read         # explicitly consume it
```

在面板里打印邮件头，下面是正文。默认保持未读状态不变；加上 `--mark-read` 才会标为已读，需要 `gmail.modify` 或完整邮件权限。如果已知授权是只读的，命令会以退出码 1 退出；本地缺少权限范围信息时，由服务商来决定。如果你要求标为已读而操作失败，命令绝不会报告成功。

### `co gmail reply <#> <message>`：回复

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Sounds good, see you then."
cat reply.txt | co gmail reply 18f2c9d0a1b2c3d4 -
```

回复会接在原来的会话里。把消息写成 `-`，就会从 stdin 读取正文。

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Signed copy attached." --cc sam@example.com --attach signed.pdf
co gmail reply 18f2c9d0a1b2c3d4 "Thanks both" --all
co gmail reply 18f2c9d0a1b2c3d4 "Draft for review" --draft --attach signed.pdf
```

- `--cc`、`--bcc` 和 `--attach/-a`（可重复使用）的用法和 `co gmail send` 一样，回复仍然留在原会话里。缺少文件时，会在发送任何内容之前以退出码 `1` 退出。
- `--all` 还会保留原邮件的收件人和抄送。你自己的地址会去掉，重复出现的人也只保留一次。
- `--draft` 会把回复保存下来而不发送，放在同一个会话里（threadId、`In-Reply-To`、`References`），并打印草稿 ID。Gmail 会把回复和所有附件保存在同一份草稿里。如果有本地附件没通过检查，命令会在创建草稿之前退出。之后可以用 `co gmail draft attach`、`review` 和 `send` 处理它，它会一直留在这个会话里。
- 没有 `--at`。Gmail 的 API 没有定时发送，所以在服务器端的暂缓发送功能（#934）推出之前，想先压住一封回复，就用 `--draft`。

### `co gmail draft`：撰写和检查未发送的邮件

涉及附件或云端硬盘文件时，走草稿流程更安全。创建、添加附件、移除、替换和预览都不会发出邮件。`draft review` 是正式的最终检查；`preview` 仍然保留，供现有的调用方查看内容。发送时必须提供那一次检查得到的令牌，或在真正的终端里确认（默认选项是 No）。通过管道传入 `yes` 不能算批准。

```bash
co gmail draft list
co gmail draft create alice@example.com "Report" "Please review."
co gmail draft list               # select the matching row before using a number
co gmail draft attach <draft-id> report.pdf
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

草稿编号要配合 `co gmail draft list` 给出的 `--listing <listing-id>` 使用，账号和过期规则与邮件相同。邮件的列表 ID 不能用来指定草稿。完整的 Gmail 草稿 ID 不需要列表 ID。附件编号来自 `draft preview`，仍然指那份草稿当前的附件清单。创建草稿会打印它的 ID，不会改变任何已经固定的列表。只存 ID 的缓存放在全局配置目录的 `gmail-listings/` 里；它保存的是账号摘要，不是账号地址或邮件内容。在确认提示处回答 no、结束输入或中断，都会保留草稿，以退出码 1 退出，并再次打印检查命令。

使用本地文件或云端硬盘文件时，不用先把云端硬盘的内容复制到磁盘：

```bash
co gdrive list -n 20
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id>          # attach Drive row 3 as bytes
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id> --link   # append its Drive URL instead
co gmail draft remove <draft-id> 2
co gmail draft replace <draft-id> 1 corrected.pdf
co gmail draft replace <draft-id> 1 3 --drive --drive-listing <Drive-listing-id>
co gmail draft replace <draft-id> 1 <Drive-file-id> --drive --link
```

Google 文档、表格、幻灯片和绘图的导出格式，和 `co gdrive get` 相同。使用云端硬盘链接不会改变文件的共享权限，收件人仍然需要有访问权限。附件解码后的总大小最多为 25,000,000 字节；最终的 MIME 不能超过 35,000,000 字节。这里用的是十进制 MB，沿用现有 SDK 的常量。`review --json` 包含账号、发件人、收件人/抄送/密送、正文和摘要、草稿和会话 ID、来源清单、每个文件和合计的大小、最终 MIME 和 base64 的大小、限制、警告和检查令牌。`items` 字段先列文件，再列受管理的链接。旧的 `attachments` 仍然只包含文件。大小未知的链接，值为 `null`。

受管理的云端硬盘记录会保存在服务商的 MIME 里，取回时原样还原；正文里的任意网址绝不会变成受管理的项目。链接的共享设置保持不变，收件人能否访问也没有经过核实。如果单独改动了受管理链接的文字，就必须移除或替换那个项目。普通的编辑会让检查令牌改变。来源元数据在计入检查哈希之后，会从发出的邮件里移除。

发送时会重新获取草稿，只要令牌有变化就拒绝；随后在一次 Gmail `drafts.send` 请求里，提交检查过的那份 MIME 原文和草稿 ID。服务商那边较晚的编辑无法替换发出的内容，但草稿发出后，那次编辑可能会丢失。Gmail 没有提供草稿编辑的比较并交换（compare-and-swap）机制，请避免同时编辑。创建和更新之前会先检查，来源无效或 MIME 过大时，在写入服务商之前就拒绝。即使没有收到服务商的更新响应，更新也可能已经完成；重试之前请先查看草稿。

提交之前，会先在全局的 `gmail-send-attempts/` 目录里保存一个私有的发送标记，范围限定于这个账号和这份草稿。它保存的是哈希和回执 ID，绝不保存邮件内容。如果响应不明确，再次运行发送命令时，会先按确定的 Message-ID 查找。Gmail 可能会改写这个邮件头，所以新的发送还会在检查过的 MIME 里带上 `X-ConnectOnion-Send-Attempt`。找不到 Message-ID 时，恢复流程会检查从提交前五分钟起的已发送邮件元数据，最多 100 条，并要求恰好有一条匹配的发送标记头。如果结果还有下一页、标记重复或没有匹配，结果就仍然是不确定，不会重发。没有这个邮件头的旧发送记录仍然受到保护，但不能使用这种备用查找。不要为了强制重试而删除这条记录。即使 Gmail 已经移除了草稿，也仍然可以返回已确认的回执。如果 HTTP 明确拒绝，之后可以有意再试一次。这只是本地的重试保护，并不代表 Gmail 能在其他客户端或机器之间保证恰好发送一次。现有的一次性 send/reply 仍然是另一套行为，不走这套机制。

实际验收脚本会核对服务商保存的内容，并单独报告有没有看到收件箱标签；邮件被分到哪个文件夹不影响发送回执，这也不是独立的 SMTP 送达证明。

### `co gmail send <to> <subject> <message>`：立即发送

```bash
co gmail send alice@example.com "Report" "See notes below."
co gmail send alice@example.com "Report" - < body.txt
co gmail send a@x.com,b@y.com "Update" "Shipping today" --cc lead@x.com
co gmail send alice@example.com "Report" "Attached" -a report.pdf -a chart.csv
```

多个收件人用逗号分隔，`--cc` 和 `--bcc` 的写法相同。把消息写成 `-`，就会从 stdin 读取正文。重复使用 `-a`/`--attach` 可以附加多个文件，合计大小最多 25 MB。因为这些路径是操作的人明确选定的，所以 CLI 可以附加当前项目以外的文件。给智能体用的 `Gmail()` 工具仍然只能使用项目里的文件。

这条命令会立即发送，保留它是为了向后兼容和自动化。如果发送之前需要有人检查收件人、正文和附件清单，请用 `co gmail draft`。

### `co gmail sent`：最近发送的邮件

```bash
co gmail sent
co gmail sent -n 25
```

只读列表，带有完整的邮件 ID 和它自己的固定列表 ID。阅读已发送的邮件，可以直接用 ID，也可以用行号加上这个列表 ID。之前的收件箱和搜索列表，行号保持不变。

### `co gmail search <query>`：搜索

支持完整的 Gmail 查询语法，不只是普通词语：

```bash
co gmail search "invoice"
co gmail search "from:alice@example.com is:unread"
co gmail search "subject:meeting after:2026/07/01" -n 25
```

搜索结果使用完整 ID 和 `--listing` 的规则，和收件箱一样。

## 管道

### 结构化分页与邮箱操作

```bash
co gmail inbox --json
co gmail search "in:sent" -n 25 --json
co gmail search "in:sent" -n 25 --cursor <next-cursor> --json
co gmail read <message-id> --json
co gmail draft list --json
co gmail draft preview <draft-id> --json
co gmail mark <message-id> --read
co gmail mark <message-id> --unread
co gmail archive <message-id>
co gmail star <message-id> --remove
co gmail label list --json
co gmail label add <message-id> <label-name-or-id>
co gmail label remove <message-id> <label-name-or-id>
co gmail attachments <message-id> --json
co gmail download <message-id> --all --to ~/Downloads --json
co gmail download <message-id> --attachment <attachment-id> --to ~/Downloads --json
co gmail unanswered --within-days 30 --last 20 --json
```

所有新的邮箱命令都支持 `--json`，inbox、sent、search、read、draft list、preview、review 和 send 也支持。`co gmail --json` 就是默认的收件箱。JSON 统一使用 schema-1 结构：`provider`、`account`、`operation`、`status`、`complete`、`data`、`error`、`next_command`。它不会打印提示，也不会在 stdout 输出多余的文字。新命令把给人看的提示输出到 stderr。操作失败或部分失败以退出码 1 退出，参数无效或缺少参数以退出码 2 退出。带 `--mark-read` 的读取，如果标为已读失败，整条命令也算失败。权限范围信息未知时，由服务商来决定。

`data.next_cursor` 可以在 15 分钟内，用同样的账号、查询、过滤条件和数量上限继续翻页。`data.truncated` 表示还有更多候选页；`complete` 表示这次请求的一页或一项操作已经完成，不代表整个邮箱都已取回。邮件和草稿每页可取 1–500 条；unanswered 每页扫描 1–100 个会话，返回的匹配可能更少。服务商给出的总数是估算值，unanswered 的估算值则明确是指候选会话数。如果邮件有变化，实时分页可能会重复或漏掉某些行。给人看的列表也会说明服务商那边是否还有更多结果。

unanswered 会按服务商的时间戳，选出会话里最新的一封非草稿邮件，检查它是不是收到的、是否在选定的时间范围内，由你发起的会话也包括在内。它依靠完全一致的规范化邮箱身份，以及服务商的 SENT 标记，避免按部分文字匹配或猜测别名。`--exclude-automated` 是可选的，会过滤带 Auto-Submitted 以及 bulk/list/junk 邮件头的邮件。像 support、billing、invoice 这样的发件人名称，不会自动过滤。

收到的附件包括嵌套的命名文件，以及明确标为内嵌的部分。服务商的附件 ID 和内嵌部分的 `part:<partId>` 标识，在同一封邮件内是固定的。作为附件的邮件会下载成一个文件；如果服务商把其中的嵌套内容作为 MIME 部分给出，也会一并列出。下载时目标目录必须已经存在，并且只能用一种选择方式：`--all` 或 `--attachment ID`。文件名会经过清理，重名时会加后缀。绝不会覆盖已有的文件和符号链接。私有的临时文件，只有通过 base64 和大小检查之后才会显示出来。限制：每个文件 25 MB，每次调用 100 MB，100 个附件，MIME 深度 30、节点 1,000 个，每次流式 API 响应 40 MB。文件系统如果不支持原子硬链接，会报告失败。部分成功时会保留已完成的文件，并列出每个路径、哈希或错误；重试之前请先检查。

操作类命令需要 `gmail.modify` 或完整邮件权限。读取、列出和下载需要 Gmail 读取权限。没有增加创建标签、自动回复、云端硬盘共享或定时发送。传输和分页方面的决定记录在 [DD-068](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/068-gmail-mailbox-pages-and-downloads.md)。

### 给人看的输出

在终端里，你会看到一个 Rich 表格，较长的列会截断。输出通过管道传走时，则是带有**完整邮件 ID** 的纯文本列表，这样脚本和智能体绝不会拿到被截断的值：

```bash
co gmail inbox -n 50 | grep "ID:"
co gmail draft list | cat
co gmail draft preview <draft-id> | cat
```

通过管道输出的纯文本，会保留那一行可以直接运行的下一步命令，失败时也一样，所以脚本和智能体始终能看到恢复方法。

## 在智能体里使用

CLI 封装的，就是你的智能体使用的那个 `Gmail` 工具：

```python
from connectonion import Agent, Gmail

agent = Agent("assistant", tools=[Gmail()])
agent.input("Any unread mail from Alice?")
```

或者直接调用：

```python
gmail = Gmail()
gmail.list_inbox(last=10, unread=True)
gmail.list_search("from:alice@example.com")
gmail.send("alice@example.com", "Report", "See attached.")

draft = gmail.create_draft("alice@example.com", "Report", "Please review.")
gmail.add_draft_attachment(draft["id"], "report.pdf")
gmail.get_draft(draft["id"])
```

## 故障排查

| 退出码 / 结果 | 恢复命令 |
| --- | --- |
| 0，收件箱或搜索结果 | `co gmail read <full-message-id>` |
| 1，缺少权限 | `co auth google` |
| 1，邮件编号不存在，或编号缓存无法读取 | `co gmail inbox` |
| 1，发送或回复时连接失败 | `co gmail sent` |
| 1，拒绝了确认，或草稿确认已过期 | `co gmail draft review <draft-id> --json` |
| 1，草稿发送结果不确定 | `co gmail sent --json` |
| 2，read 缺少参数 | `co gmail read --help` |

即使输出通过管道传走，也请阅读打印出来的原因和下一条命令。服务商返回的错误正文会省略。发送之后连接失败，可能是邮件已经送达、只是响应丢失：重复发送或回复之前，请先查看已发送邮件。

- **"Google account not connected"** → 运行 `co auth google`。
- **缺少 Gmail 权限** → 再运行一次 `co auth google`，重新授权。
- **草稿列表不可用** → 运行 `co gmail draft list`，使用它的完整 ID，或用编号加上 `--listing`。
- **`Draft has no attachment #N`** → 运行 `co gmail draft preview <draft>`，使用当前清单里的编号。
- **收件人打开云端硬盘链接时显示没有访问权限** → 请自己在云端硬盘里更改共享设置，或用 `--drive` 代替 `--link`，直接附上文件内容。
- **邮件列表不可用** → 用 `co gmail inbox` 重新列出，再使用完整 ID 或新的列表 ID。账号不匹配时，不会改用别的列表。
- **原本特意使用的项目账号不再被选中** → 使用 `co --env-file /absolute/project/.env gmail inbox`。默认使用全局设置，见[环境迁移](environment.md)。

## 相关页面

- [`co outlook`](outlook.md)：Outlook 邮箱的同一套命令
- [`co email`](email.md)：智能体自己的地址，不需要 OAuth
- [Gmail 工具](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md)：给智能体用的完整方法列表
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
