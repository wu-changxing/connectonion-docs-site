---
title: "Slack CLI：阅读、搜索和回复消息（co slack） | ConnectOnion"
description: "实验性的 Slack CLI，通过你自己的应用阅读频道历史、搜索消息，并在消息列（thread）里回复。不需要公网地址。"
heading: "Slack CLI（`co slack`）"
source: "d7d68ccdec9c"
anchors: ["setup","by-hand","what-lands","what-a-message-looks-like","sending","reading-the-workspace","when-the-connection-drops","upgrades-reach-the-listener"]
---

> **实验性功能。** `co slack` 只用模拟环境测试过，还没有在真实的工作区里测试。编辑、删除和表情回应还没有实现，运行时会如实说明。它放进 1.8.9，是为了让大家能在自己的工作区里试用监听和回复；哪里出问题，请告诉我们。读取类命令（`channels`、`history`、`thread`、`search`）和 `co auth slack` 更新，同样没有在真实的工作区里测试过。

把你自己的 Slack 应用变成一个由文件组成的目录。机器人能看到的每条消息，都会变成日志里的一行和队列里的一个文件；任何能读文件的程序都能回复它。子命令和 [`co discord`](discord.md) 一样，只是换了平台。

```bash
co slack check                          # both tokens, listener, connection, unread count
co slack listen                         # hold the Socket Mode connection; every message → ~/.co/inbox/slack/
co slack receive                        # block for the next message, take it, print one JSON line
echo "on it" | co slack reply C0123456789:1727500000.123456   # a reply, in that message's thread
co slack send C0123456789 "deployment finished"
co slack done C0123456789:1727500000.123456   # took it, decided not to answer
co slack consume -- claude -p           # one command per message, stdout is the reply
co slack ls                             # what is waiting
co slack chats                          # which channels have spoken
co slack log -f                         # everything, as it arrives

co slack channels                       # the channels and DMs the bot is in, from Slack
co slack history ops -n 20              # what #ops said lately, oldest first
co slack thread C0123456789:1727500000.123456   # a message and its replies
co slack search "deploy failed" --in ops       # needs SLACK_USER_TOKEN
```

监听程序使用 Slack 的 **Socket Mode**：它通过 WebSocket 主动连接 Slack，所以没有公网地址，不开放端口，也不涉及 OpenOnion 凭据。

## 设置

```bash
co auth slack
```

它会打印一个链接，用已经填好的 manifest 创建应用：Socket Mode 已打开，事件已订阅，Messages 标签页已打开，收件箱和读取命令需要的 scope 也都写好了。接下来点几下，再粘贴三次：

1. 打开链接。Slack 会显示 **Create from a manifest**，manifest 已经在里面（在真实工作区上核对过）。选择你的工作区，点击 **Next**，再点击 **Create**。Slack 会显示两条警告：“This manifest was created by a 3rd party”和“Socket Mode … requires additional setup”，都是正常的；第 3 步做的就是这项设置。（如果表单打开时是空的，请选择 **From a manifest** → JSON，粘贴它打印的 manifest。）
2. **Install App** → **Install to Workspace** → **Allow**。复制 **Bot User OAuth Token**（`xoxb-…`）；要用 `co slack search`，还要复制 **User OAuth Token**（`xoxp-…`）。
3. **Basic Information** → **App-Level Tokens** → **Generate Token and Scopes**，添加 `connections:write`，然后复制 `xapp-…` 令牌。这个令牌无法通过 manifest 创建。

每个令牌都在隐藏输入的提示里填写，绝不作为参数传入（否则会留在 shell 历史里）。没有终端时，可以通过管道传入，顺序不限，靠前缀就能区分：

```bash
printf '%s\n' "$BOT" "$APP" "$USER" | co auth slack
```

写入任何内容之前，每个令牌都会先向 Slack 验证：机器人令牌和用户令牌用 `auth.test`，应用级令牌用 `apps.connections.open`。如果有令牌被 Slack 拒绝，命令会以退出码 1 退出，什么都不保存。令牌缺少的 scope（从 Slack 的 `x-oauth-scopes` 响应头读取）会列出来，并注明用哪一步补上；能用的令牌仍然会保存。它们写入所选的 env 文件（默认 `~/.co/keys.env`，除非用 `co --env-file` 指定了别的）：

```dotenv
SLACK_BOT_TOKEN=xoxb-...     # reads channels, posts replies
SLACK_APP_TOKEN=xapp-...     # opens the Socket Mode connection
SLACK_USER_TOKEN=xoxp-...    # optional: co slack search runs as you
```

在提示处按回车会保留已经设置的令牌，所以以后再运行一次来补上用户令牌，不会改动其他内容。

然后把机器人邀请到它需要监听或阅读的每个频道：在频道里输入 `/invite @YourBot`。`co slack check` 会测试两个令牌，并指出机器人令牌缺少哪些读取 scope。

令牌只由本地进程读取，绝不会发给 OpenOnion，绝不会写进收件箱，也绝不会出现在错误信息里。`co status` 和 `co keys` 会显示有没有找到它们，但会隐藏具体的值。

### 手动设置

manifest 创建的应用，和你手动搭建的完全一样：

| 在应用设置的哪里 | 设置什么 |
| --- | --- |
| Socket Mode | 打开，并配有一个带 `connections:write` 的应用级令牌 |
| OAuth & Permissions → Bot Token Scopes | `chat:write`、`app_mentions:read`、`im:history`、`channels:history`；读取命令还需要 `channels:read`、`groups:read`、`im:read`、`groups:history`、`users:read` |
| OAuth & Permissions → User Token Scopes | `search:read`（只有 `co slack search` 需要） |
| Event Subscriptions → bot events | `message.im`、`app_mention`，以及可选的 `message.channels` |
| App Home | 打开 Messages Tab，并勾选“Allow users to send … messages” |

每次更改 scope，Slack 都会要求重新安装应用。请照做，否则令牌里不会有新的 scope。

## 哪些消息会进来

- **发给机器人的私信**：一定会进来，`mentioned: true`。
- **频道里 @ 了机器人的消息**：一定会进来，`mentioned: true`。
- **机器人发起或回复过的消息列（thread）里的消息**：订阅了 `message.channels` 时会进来，`mentioned: true`，所以不用每一轮都 @ 它，对话也能继续。
- **机器人能看到的其他频道消息**（订阅了 `message.channels` 时）：写入时标为 `mentioned: false`，和 Discord 一样，所以 `log` 和 `chats` 仍然能看到频道里的情况；`co ai` 和 `consume` 只回复发给机器人的消息。
- **绝不会进来**：机器人（包括它自己）发的消息、编辑、删除、加入频道，以及其他系统类消息。

同时订阅 `message.channels` 和 `app_mention` 时，一次 @提及 Slack 会发送两遍，每种事件各一遍。两者 ID 相同，所以收件箱只保留一条。

## 一条消息长什么样

```json
{"id":"C0123456789:1727500000.123456","chat":"C0123456789","thread":"1727499000.000100",
 "sender":"U0123456789","sender_name":"","text":"<@U0BOT00000> check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2024-09-28T05:06:40Z"}
```

- **`id`** 的格式是 `<channel>:<ts>`。Slack 的 `ts` 只在同一个频道内唯一，所以 ID 里要带上频道。
- **`chat`** 是频道 ID：私信是 `D…`，频道是 `C…`，私密频道是 `G…`。
- **`thread`** 是消息列起始消息的 `ts`；消息不在消息列里时为 `null`。
- **`sender_name`** 只有在 Slack 的事件里带有个人资料时才会填写；查询名字需要额外的 scope，所以它不去查。
- **`kind`** 是 `text`；如果分享的是没有文字的文件，则是 `image` / `audio` / `video` / `document`，这时文字是 `[image]` 之类的占位。文件不会下载（下载需要 `files:read`）。

## 发送

`co slack reply <id>` 会**在消息列里**回复那条消息：消息本来就在某个消息列里，就回复到那里；如果是频道里的顶层消息，就在它下面新开一个消息列。这也是 Slack 官方的建议（回复消息列的起始消息，绝不要回复其中的某条回复）。`co slack send <channel> "text"` 会直接发到频道里；加上 `--reply-to <id>` 则发到那条消息的消息列里。

文字会原样发给 Slack：Slack 识别的是它自己的 *mrkdwn*（`*bold*`、`<https://x|link>`，以及用来提及某人的 `<@U123>`），不是 Markdown。

Slack 建议每条消息不超过 4,000 个字符，超过 40,000 时会直接截断，而不是拒绝。`co slack` 会在发送之前就拒绝超过 40,000 个字符的消息，因为悄悄被截断的回答比报错更糟；在这个范围内，长消息会显示 Slack 的“Show more”。第一次遇到限流（HTTP 429），会按 Slack 的 `Retry-After` 等待（最多 30 秒）再重试；再次遇到就直接报错。

Slack 发消息没有幂等 key（没有和 Discord 的 nonce 对应的东西）。如果 Slack 已经接受了回复，命令却超时了，再重试就会重复发送；请先去看一眼那个消息列。

保留 `co slack edit`、`delete` 和 `react`，是为了让子命令和其他平台一致；它们会先检查是否支持，再要求凭据，并以退出码 `1` 退出，显示 `co slack <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co slack send`。

## 阅读工作区

收件箱里只有监听程序运行期间到达的消息，而且只包括发给机器人的，或在它监听的地方说的话。`channels`、`history`、`thread` 和 `search` 则通过 Slack 的 Web API 直接查询，所以即使智能体当时不在场，也能回答“#ops 今天是怎么说这次部署的？”

```bash
co slack channels                        # id, #name or @person, kind, member count
co slack history ops -n 50               # latest 50, oldest first
co slack thread C0123456789:1727500000.123456
co slack search "deploy failed" --in ops --from alice -n 10
```

每条消息会打印本地时间、作者、ID 和回复数，正文缩进显示在下面：

```text
2024-09-28 15:10  Alice  C0123456789:1727500200.000200  (2 replies)
  @Bob deploy failed on staging
```

`--json` 打印同样的内容，每行一个对象，字段名和收件箱一致：

```json
{"id":"C0123456789:1727500200.000200","chat":"C0123456789","thread":null,"at":"2024-09-28T05:10:00Z",
 "sender":"U0ALICE001","sender_name":"Alice","text":"@Bob deploy failed on staging","replies":2}
```

- **显示名字，不显示 ID。** 作者和 `<@U…>` 提及都显示为显示名称，每次运行时对每个人用机器人令牌查询一次（`users.info`，这就是机器人 scope 里要有 `users:read` 的原因）。搜索也用同样的方式查名字，所以除了用户令牌，还需要机器人令牌。
- **以机密方式保存的令牌也有效。** 每个令牌的读取方式都和 `co env get` 一样：先看进程，再看 env 文件，最后看 `co env set NAME value --secret` 写入的存储。
- **下一步写在最后。** 每条读取命令都以一行 `Next:` 结尾，里面是刚才打印内容里的一个真实 ID（可以打开的消息列，或用来在其中回复的 `send --reply-to`）。使用 `--json` 时，这一行输出到 stderr，所以 stdout 始终是每行一个 JSON 对象。
- **频道可以用名称。** `history` 和 `thread` 接受 ID 或名称：写 `ops`，或带引号的 `'#ops'`，因为在 bash 里不加引号的 `#` 会被当成注释开头。
- **回复你读到的消息。** 这些 ID 就是收件箱使用的 `<channel>:<ts>`。`co slack send <channel> "text" --reply-to <id>` 会在那条消息的消息列里回复。`co slack reply` 用于收件箱收到的消息，因为它会在收件箱里把消息标为已回复。
- **消息列。** 给 `thread` 一条回复的 ID，它会从起始消息开始读取整个消息列。`history` 显示消息列的第一条消息和回复数；回复本身要用 `thread` 查看。
- **搜索以你的身份进行。** Slack 的 `search.messages` 不接受机器人令牌，所以 `search` 只在这一个调用里使用 `SLACK_USER_TOKEN`（`xoxp-`，scope `search:read`），看到的是你能看到的内容，而不只是机器人所在的频道。没有这个令牌时，它会以退出码 1 退出，并说明怎么添加。`--in` 和 `--from` 会转成 Slack 自己的 `in:#ops` 和 `from:@alice`；其他修饰符（`before:`、`has:link`）可以直接写在搜索文字里。

[co-slack 技能](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-slack/SKILL.md)会一步步教智能体完成两类常见请求：“#ops 今天说了什么”和“找到关于 X 的那条消息，在它的消息列里回复”。

这里的一切都是只读的。Slack 拒绝时，错误信息会说明原因和接下来该运行什么，命令以退出码 1 退出：

| Slack 返回 | 含义 | 下一步 |
| --- | --- | --- |
| `missing_scope` | 令牌缺少 Slack 指出的 scope | 在 OAuth & Permissions 里添加，点击 Reinstall to Workspace，再运行 `co slack check` |
| `not_in_channel` | 机器人从未被邀请进来 | 在那个频道里输入 `/invite @YourBot` |
| `channel_not_found` | 这个令牌看不到这样的频道 | `co slack channels` |
| `invalid_auth`、`token_revoked` | 令牌已经失效 | `co auth slack` |

第一次遇到限流（HTTP 429），会按 Slack 的 `Retry-After` 等待，最多 30 秒；再次遇到就直接报错。

## 连接断开时

Slack 发来的每个事件，都是在写入收件箱**之后**，才用信封 ID 确认收到。如果写入失败（例如磁盘满了），就不会告诉 Slack 已收到，于是它会再发一次；收件箱里已有的消息会在日志里记为重复，不会再次进入队列。

Slack 每隔几小时会刷新一次 Socket Mode 连接：它发来一条 `disconnect` 消息，监听程序就请求一个新网址并重新连接。网络断开时也是这样，重试间隔逐步延长，最长 30 秒。监听程序完全重启后，除了 Slack 自己会重试的内容，不会补发任何消息。

有些故障靠重连解决不了，这时 `listen` 会以退出码 3 退出，并告诉你该做什么：Slack 拒绝了令牌（`invalid_auth`、`token_revoked`）、在该用 `xapp-` 令牌的地方用了 `xoxb-` 令牌（`not_allowed_token_type`），以及应用设置里关闭了 Socket Mode（`link_disabled`）。

## 升级后监听程序会跟上

正在运行的监听程序一直使用启动时的代码，所以升级之后，它会等没有消息正在发送时原地重启；两个版本不一致期间，`check` 会同时列出它们。在有版本记录功能之前启动的监听程序做不到这一点，请用一条命令替换它：

```bash
co slack listen --restart     # stop the running listener, start a background one on the installed code
```

所有平台的细节都一样，见 [WhatsApp：升级后监听程序会跟上](whatsapp.md#upgrades-reach-the-listener)。

想让你自己的智能体来回复，就在 `~/.co/host.yaml` 的 `listen:` 下以 `slack` 列出这个渠道，再运行 `co ai`，和飞书的做法完全一样。
