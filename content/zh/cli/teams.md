---
title: "Microsoft Teams CLI：读取和发送聊天（co teams） | ConnectOnion"
description: "适用于工作和学校账号的 Microsoft Teams CLI。读取聊天，列出团队和频道，预览之后再发送消息。"
heading: "Microsoft Teams CLI（`co teams`）"
source: "56bb0ec049a3"
anchors: ["setup","terminal-usage","row-numbers-ids-and-safety","for-agents","what-it-does-not-do","when-it-refuses"]
---

在终端里读取你的 Microsoft Teams 一对一聊天、群聊和会议聊天，先预览再发送纯文本消息，并列出你加入的团队和它们的频道。它使用 `co auth microsoft` 的同一个工作或学校登录（#1907）。智能体通过 `Teams()` 获得同样的访问能力。

`check`、`chats`、`ls`、`read`、`teams` 和 `channels` 都是只读的。`send` 默认只打印预览，加上 `--yes` 之前什么都不发送。

## 设置

连接一个**工作或学校**的 Microsoft 账号（Entra ID）：

```bash
co auth microsoft
co teams check
```

`co teams check` 查看保存的令牌，报告租户类型（`work_or_school` 或 `personal`），并显示四项 Teams 委托权限里授予了哪些（`Chat.Read`、`ChatMessage.Send`、`Team.ReadBasic.All`、`Channel.ReadBasic.All`）。如果你的组织不允许完整授权，而你是用 `co auth microsoft --core` 登录的，那么在租户允许完整登录之前，`Chat.Read` 会显示 `✗`。

## 在终端里使用

```bash
co teams                                       # recent chats, numbered 1, 2, ...
co teams chats --unread --since 7d             # unread chats active in the last 7 days
co teams ls --ids                              # alias for chats, with full chat IDs
co teams read 1                                # read chat 1 as plain text, oldest first
co teams send 1 "RC27 is green"                # preview target chat ID and message text
co teams send 1 "RC27 is green" --yes          # actually post the message
co teams teams                                 # joined Teams, numbered 1, 2, ...
co teams channels 1                            # channels in team 1
```

每条子命令都支持用 `--json` 输出结构化结果（包含 ID；`Next:` 写到 `stderr`，所以 `stdout` 仍是有效的 JSON）：

```bash
co teams check --json
co teams chats --limit 20 --json
co teams read 19:abc@thread.v2 --json
co teams send 19:abc@thread.v2 "On my way" --json
co teams teams --json
co teams channels <team-id> --json
```

## 行号、ID 与安全

- `chats`（`ls`）、`teams` 和 `channels` 把各行编号为 `1, 2, …`，除非加上 `--ids`，否则隐藏很长的 Graph ID。
- 行号在 `~/.co/teams-listings` 下保存 15 分钟（只存 ID，从不存消息文字或主题），并绑定所选的 Microsoft 账号。切换账号，或重新列出的结果为空，都会让旧的行号失效。用 `Listing:` 行里的 ID 加上 `--listing <id>`，可以在多条命令之间固定使用某一份列表；也可以直接给出完整的 Graph 聊天或团队 ID。
- `chats` 请求 `GET /me/chats?$expand=lastMessagePreview&$orderby=lastMessagePreview/createdDateTime desc`；只要 `lastMessagePreview.createdDateTime` 晚于 `viewpoint.lastMessageReadDateTime`（或聊天里有消息但还没打开过），就标记为 `[UNREAD]`。
- `read` 获取 `GET /chats/{id}/messages?$top={limit}`，去掉 HTML 标签，把 `@mentions` 和附件名称转成清晰的纯文本，并按时间顺序打印消息（最早的在前）。
- `send` 需要 `ChatMessage.Send`。不加 `--yes` 时，它打印目标聊天和消息文字并以退出码 `0` 退出，不会调用 `POST /chats/{id}/messages`。传入 `-`（或接上标准输入的管道），可以从 `stdin` 读取消息正文。
- 如果 `send --yes` 在提交请求之后遇到传输超时或上游网关超时，`co teams` 绝不会建议直接重试：消息可能已经送达，所以它会让你先运行 `co teams read` 查看。

## 给智能体用

```python
from connectonion import Agent, Teams

agent = Agent("teams-assistant", tools=[Teams()])
agent.input("Check my unread Teams chats from today and summarize them.")
```

`Teams()` 复用了 `Outlook` 的凭据记录、令牌刷新和限流重试，但不暴露 `Outlook` 的邮件方法。它的公开方法有 `check`、`list_chats`、`chat_items`、`read_chat`、`message_items`、`send_message`、`list_teams`、`team_items`、`list_channels` 和 `channel_items`。

在工具审批策略里，`Teams.send_message`（以及 `bash` 里的 `co teams send`）归类为需要人工批准（`ask`）的外部副作用，也是一个 `as_owner` 操作：不是所有者、又无人值守的聊天轮次，不能以你的身份发消息。

## 它不做什么

- **个人 Microsoft 账号（`outlook.com`、`hotmail.com`、`live.com`）**：Microsoft Graph 的 Teams 聊天和团队 API 只适用于工作或学校的 Entra ID 租户。个人账号带有消费者 MSA 租户 `9188040d-6c67-4c5b-b112-36a304b66dad`（或 MSA compact ticket），在调用 Graph 之前就会立即拒绝，而不会让你陷入不可能成功的反复登录。
- **没有租户管理员同意就读取频道消息**：`co teams channels` 通过 `Channel.ReadBasic.All` 列出团队的频道，这项权限用户自己就能授予。读取频道里的帖子和回复（`GET /teams/{id}/channels/{id}/messages`）需要 `ChannelMessage.Read.All`，Microsoft 规定只有租户管理员才能同意，所以 `co teams` 不会假装普通用户登录就能读取频道会话。
- **没有轮询式的 `co teams listen` 循环**：Microsoft 的 API 使用条款和 Graph 的 Teams 轮询政策规定，检查 Teams 资源的变化，轮询频率不得超过**每天一次**；持续轮询可能导致 API 访问被限流或暂停，而 Graph 的变更通知需要公网 webhook 端点。请在需要时使用 `co teams chats` 和 `co teams read`。

## 被拒绝时怎么办

| 消息 | 怎么办 |
| --- | --- |
| `Microsoft Teams Graph APIs require a work or school Microsoft account … (tenant 9188040d-6c67-4c5b-b112-36a304b66dad)` | 用 `co auth microsoft` 登录组织的工作或学校账号；Graph Teams API 不支持个人 `outlook.com` 账号 |
| `Missing Microsoft Chat.Read scope` / `Missing Microsoft ChatMessage.Send scope` | 运行 `co auth microsoft`，不要加 `--core`，这样才会包含 Teams 权限 |
| `No recent Teams chats list` / `Listing unavailable, expired, or for another account` | 运行 `co teams chats`（或 `co teams teams`）获取新的行号，或给出完整的 Graph ID |
| `Microsoft Teams did not confirm whether the message was sent` | 再次发送之前，先运行 `co teams read <chat>`，因为消息可能已经在聊天里 |
