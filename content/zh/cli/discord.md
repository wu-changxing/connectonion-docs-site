---
title: "Discord CLI：读取频道、管理服务器（co discord） | ConnectOnion"
description: "实验性的 Discord CLI，使用你自己的机器人：读取频道、发送消息、管理角色和成员。改动服务器之前会先显示预览。"
heading: "Discord CLI（`co discord`）"
source: "f54074982278"
anchors: ["read-messages-already-on-this-computer","preview-a-history-import","connect-a-server","preview-apply-and-verify","inbox","bot-inbox-setup","as-your-own-account-experimental","what-a-message-looks-like","sending","when-the-connection-drops","upgrades-reach-the-listener"]
---

**实验性功能。** 管理服务器请使用机器人。关联个人账号只会改变收件箱用的身份。运行 `co discord bot` 可以检查管理身份，运行 `co discord check` 可以检查收件箱。

## 读取这台电脑上已有的消息

```bash
co discord inbox --dm --since 7d --json
co discord search "agenda" --dm -n 10
co discord read 345 --json
co discord chats
co discord inbox --chat 234 --sender Ellis
```

这些查询读取的是本机已经收到的消息，包括处理过的。它们不会动队列，也绝不会启动监听程序。请使用你自己结果里的消息 ID 和频道 ID。列表按时间从新到旧显示。本地存储里可能包含这台机器以前连接时留下的记录。

`--dm` 只包含已经确认的个人一对一私信。群组私信、服务器频道、机器人私信，以及类型不明的旧消息都会排除在外。监听一旦中断，就会留下空档。更早的消息，包括你自己发出的消息，请到 Discord 应用里查看。本地结果为空，不代表日志之外没有消息。用 `co discord check` 可以检查当前连接。

内置的 **co-discord** 技能会指导 Codex 和 Claude Code。运行 `co skills link --only co-discord` 只链接这一个技能，运行 `co skills link` 则链接全部内置技能。用 `co skills discover --no-save` 可以确认两边都能找到它。

## 预览历史记录导入

Discord [禁止自动化操作个人账号](https://support.discord.com/hc/en-us/articles/115002192352-Automated-User-Accounts-Self-Bots)，并且可能封停这样的账号。想补看空档又不冒这个风险，请直接用 Discord 应用。下面的命令是离线预览。

```bash
co discord backfill --limit 20
co discord backfill --chat 234 --before 345 --limit 20
```

加上 `--yes` 之后，命令会用关联的个人账号连接 Discord，并把纯文本保存在这台机器上。默认扫描最近一个一对一私信里最新的 50 条记录。可以用 `--chats` 选择最多十个会话，或用 `--chat` 指定一个私信频道 ID。每次扫描最多覆盖 `--limit` 条记录（1–1000），双方的消息和没有可读文字的记录都算在内。要继续往前翻，请使用返回的 chat ID 和 before ID。一页是满的，也可能就是最后一页。遇到拒绝或限流，导入会停止，不会自动重试。

```bash
co discord inbox --dm --include-sent
co discord search "agenda" --dm --include-sent --json
```

存档会保留消息文字和附件占位符，跳过机器人、webhook 和空事件。它不会下载附件，消息后来被编辑时也不会更新旧文字。重复导入会跳过 ID 相同的记录，不动队列里的实时消息，也不发送已读回执。取消关联之后，历史记录仍然留在磁盘上。监听程序仍然只处理实时消息。

## 连接服务器

1. 在 [Discord Developer Portal](https://discord.com/developers/applications) 创建一个机器人。
2. 运行 `co discord setup` 查看会写到哪里，再运行 `co discord setup --yes`，把机器人令牌粘贴到隐藏输入的提示里。验证通过后，它会替换所选 env 文件（通常是 `~/.co/keys.env`）里的 `DISCORD_BOT_TOKEN`。如果 shell 里设置了同名变量，要先取消。
3. 打开 setup 或 `co discord bot` 给出的安装链接，选择服务器，然后在服务器设置里授予你需要的权限。链接本身不请求任何额外权限。要修改角色，请把机器人的角色放在它要管理的角色之上。列出成员需要 Server Members Intent。
4. 运行 `co discord server list`。把下面示例里的 ID 换成你自己结果里的 ID。服务器命令不需要收件箱的监听程序。

| 目的 | 从这里开始 |
| --- | --- |
| 查看服务器、审核日志、活动、活跃的子区或表情 | `co discord server --help` |
| 管理频道和分类、读取历史、置顶或发送消息 | `co discord channel --help` |
| 创建、编辑或删除角色 | `co discord role --help` |
| 分配角色、设置昵称和禁言、踢出、封禁或解封 | `co discord member --help` |
| 列出、创建或撤销邀请 | `co discord invite --help` |

## 预览、执行、核对

机器人的每一项管理改动，不加 `--yes` 都只做离线预览。预览只检查本地参数，真正执行时才由 Discord 检查权限。确认之前请核对目标 ID。**收件箱的 `send` 和 `reply` 会立即发送。**

```bash
co discord server list
co discord channel list 123
co discord channel create 123 notes --reason "Weekly meeting notes"
co discord channel create 123 notes --reason "Weekly meeting notes" --yes
co discord channel list 123 --json
```

```bash
co discord member list 123 --limit 50
co discord role list 123
co discord member grant 123 345 456
co discord member show 123 345
co discord member timeout 123 345 10
co discord member timeout 123 345 0
co discord invite create 234 --uses 1 --hours 24
```

编辑角色时加上 `--permissions`，会替换整个十进制权限位字段。grant 和 revoke 每次只改动一个成员的角色归属。禁言时长设为零分钟就是解除禁言。封禁用户会保留历史消息。邀请码请当作私密信息。

```bash
co discord channel history 234 --limit 20
co discord channel send 234 "New release"
co discord edit 345 "Updated release" --channel 234
co discord react 345 "👍" --channel 234
co discord react 345 "👍" --channel 234 --remove
co discord channel pin 234 345
co discord delete 345 --channel 234
```

使用实时历史里的消息 ID 时，请加上 `--channel`。不加的话，CLI 会到本地收件箱日志里查找频道。只有作者本人能编辑消息。删除别人的消息需要 Manage Messages 权限。频道历史和服务器列表每次只返回一页，翻页用的游标见各命令的帮助。

所有管理命令都支持 `--json`：stdout 输出一个结果，说明文字输出到 stderr。退出码 0 也包括预览，1 表示请求或保存失败，2 表示输入无效，3 表示缺少机器人令牌。遇到超时，请先查看服务器再重复写操作。遇到 HTTP 429，请按提示的时间等待。CLI 绝不会自动重试管理类写操作。

## 收件箱

把你自己的 Discord 机器人，或者（实验性，且违反 Discord 条款）你自己的账号，变成一个由文件组成的目录。机器人能看到的每条消息，都会变成日志里的一行和队列里的一个文件；任何能读文件的程序都能回复它。子命令和 [`co feishu`](feishu.md) 一样，只是换了平台。

```bash
co discord check                        # token, listener, connection, unread count
co discord listen                       # hold the Gateway connection; every message → ~/.co/inbox/discord/
co discord receive                      # block for the next message, take it, print one JSON line
echo "on it" | co discord reply 123456789012345678   # a reply to that message, in its channel
co discord send 234567890123456789 "deployment finished"
co discord done 123456789012345678      # took it, decided not to answer
co discord consume -- claude -p         # one command per message, stdout is the reply
co discord ls                           # what is waiting
co discord chats                        # which channels have spoken
co discord log -f                        # everything, as it arrives
```

监听程序主动连接 Discord 的 Gateway，所以不用开放公网入口，也不涉及任何 OpenOnion 凭据。

### 设置机器人收件箱

1. 在 [https://discord.com/developers/applications](https://discord.com/developers/applications) 创建一个应用，然后在 **Bot** 页面给它添加一个机器人。
2. 在同一页的 **Privileged Gateway Intents** 下打开 **Message Content Intent**。不打开的话，Discord 会以代码 4014 关闭连接，`co discord listen` 会停下并说明原因。
3. 把机器人邀请到你的服务器（OAuth2 → URL Generator，scope 选 `bot`），并授予 View Channels、Read Message History 和 Send Messages 权限。
4. 把令牌写进全局凭据文件：

   ```dotenv
   # ~/.co/keys.env
   DISCORD_BOT_TOKEN=...
   ```

令牌只由本地进程读取，绝不会发给 OpenOnion，绝不会写进收件箱，也绝不会出现在错误信息里。`co status` 和 `co keys` 会显示有没有找到它，但会隐藏具体的值。

## 用你自己的账号（实验性）

> **警告：** 这是在自动化操作一个普通用户账号（即 self-bot）。Discord 的条款禁止这样做（[支持文章 115002192352](https://support.discord.com/hc/articles/115002192352)），Discord 可能因此限制或封停账号。**请先关联一个小号**，用上一两周，再考虑关联你在意的那个账号。

```bash
co discord link --yes                 # shows a QR; scan it with the Discord phone app
co discord link --token --yes         # or paste a token (hidden input, or piped on stdin)
co discord check                      # says "acting as your own Discord account @you"
co discord listen                     # DMs and group DMs → ~/.co/inbox/discord/
co discord reply 123456789012345678 "yes, after lunch"
```

`link` 会打印上面的警告，并要求加上 `--yes`，或在提示时输入 `y`。二维码就是 Discord 自己的“Log in with QR code”：手机会显示即将登录哪个账号，你在手机上确认，co 就会得到一个新会话的令牌，这个会话只有 co 使用。如果 Discord 要求验证码，co 会如实说明，不会关联任何账号；这时请改用 `--token`。也可以把 `DISCORD_USER_TOKEN=...` 写进 `~/.co/keys.env`。请使用没有其他客户端在用的令牌：两个客户端共用一个会话，正是账号被标记的原因。

令牌保存在 `~/.co/inbox/discord/user-session.json`，只有你能读取（权限 0600）。它能完全控制这个账号。删除这个文件就等于取消关联。只要它还在，收件箱操作就使用关联的账号。服务器管理，以及 `channel send`、`edit`、`delete` 和 `react`，始终使用机器人。

它会做什么，不会做什么：

- **接收**私信和群组私信。服务器里的消息会被忽略，除非频道 ID 写在 `~/.co/keys.env` 的 `DISCORD_USER_CHANNELS=<id>,<id>` 里。账号自己发的消息绝不会进入队列。
- **回复和发送**只限于账号已有的私信和群组私信（由监听程序识别），以及允许名单里的频道。每条消息发送前会显示“正在输入…”，并稍等片刻，消息越长等得越久。
- **限制**发送频率：每个频道每分钟 3 条，合计每分钟 10 条。超出上限的发送会被拒绝，不会排队。
- **拒绝**新开私信、发送好友申请、加入服务器，或在其他任何频道发言。账号被封停，都是因为这些操作。
- **彻底停止**：只要 Discord 提出异议就停，包括 401、“account disabled”或“verify your account”的回应、验证码，以及 Gateway 以 4004 关闭。co 会停掉监听程序，把原因写进 `user-stopped.json`，并且不会自己重新登录。请先在官方应用里处理好账号，再运行 `co discord link --yes`。
- 向 Gateway 表明的身份是网页客户端（Chrome，隐身状态）。它报告的客户端版本号是 `connectonion/inbox/discord_user.py` 里的一个常量，Discord 发布新版本后就会过时。

## 一条消息长什么样

```json
{"id":"123456789012345678","chat":"234567890123456789","thread":null,
 "sender":"456789012345678901","sender_name":"Ellis","text":"@OpsBot check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-05T05:00:00.000000+00:00"}
```

- **`id`** 是 Discord 的消息 ID，在整个平台上唯一。
- **`chat`** 是频道 ID。子区在 Discord 里就是一个独立的频道，所以子区里的消息，`chat` 就是那个子区的 ID，在那里回复就会发到子区里。
- **`mentioned`** 在私信里为 true；在服务器里，消息提到了机器人，或回复了机器人的消息时为 true。提到角色和 `@everyone` 不算。
- **`kind`** 是 `text`；如果是没有文字的附件，则是 `image` / `audio` / `video` / `document`，这时文字是 `[image]` 之类的占位。文件目前还不会下载。
- 机器人（包括它自己）和 webhook 的消息绝不会写入。

## 发送

回复会引用它回答的那条消息，但不会提醒任何人：不管文字里写了什么，都不会提醒被回复的人、角色或 `@everyone`。Discord 限制每条消息最多 2000 个字符，更长的消息在发送之前就会被拒绝。第一次遇到限流（HTTP 429）会等待并重试，再次遇到就直接报错。

每条回复都带有一个由原消息和文字算出的 nonce，所以回复超时后再重试，返回的是 Discord 已经发出的那条消息，不会重复发送。`co discord reply --again` 是有意再发一次，会使用新的 nonce。

## 连接断开时

监听程序按 Discord 要求的间隔发送心跳。如果心跳没有得到确认，它会主动关闭 socket，不会守着一条已经不再传消息的连接；随后重新连接并**恢复**会话，由 Discord 补发漏掉的内容。补发的消息如果收件箱里已经有了，会在日志里记为重复，不会再次进入队列。会话状态只存在内存里，所以监听程序完全重启后会重新登录：没有程序运行期间到达的消息，不会补发。

有些断开靠重连解决不了，这时 `listen` 会以退出码 3 退出，并告诉你该做什么：4004（令牌被拒绝）、4014（没有打开 Message Content intent），以及分片和 intent 方面的错误 4010–4013。

## 升级后监听程序会跟上

正在运行的监听程序一直使用启动时的代码，所以升级之后，它会等没有消息正在发送时原地重启；两个版本不一致期间，`check` 会同时列出它们。在有版本记录功能之前启动的监听程序做不到这一点，请用一条命令替换它：

```bash
co discord listen --restart     # stop the running listener, start a background one on the installed code
```

所有平台的细节都一样，见 [WhatsApp：升级后监听程序会跟上](whatsapp.md#upgrades-reach-the-listener)。

想让你自己的智能体来回复，就在 `~/.co/host.yaml` 的 `listen:` 下以 `discord` 列出这个渠道，再运行 `co ai`，和飞书的做法完全一样。
