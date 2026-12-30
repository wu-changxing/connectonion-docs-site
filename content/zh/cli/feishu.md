---
title: "飞书 CLI 与 Lark CLI：机器人收发消息 | ConnectOnion"
description: "飞书和 Lark 的命令行工具：扫二维码创建机器人，以 JSON 接收消息，在终端里回复。可配合 Claude Code 和 Codex 使用（co feishu、co lark）。"
heading: "飞书 CLI 与 Lark CLI（`co feishu`、`co lark`）"
source: "7b02e36352f7"
anchors: ["setup","the-directory","the-verbs","sending-to-a-person-or-a-group-by-name","changing-a-message-after-it-has-gone-out","markdown-not-plain-text","your-own-agent-no-flags","any-other-agent-two-lines","what-the-tool-does-for-you","the-free-edition39s-api-quota","lark","keeping-it-running","upgrades-reach-the-listener","what-it-does-not-do","integration-acceptance","recovering-a-disconnected-listener"]
---

把一个飞书机器人变成一个装满文件的目录。别人发给机器人的每条消息，都会成为日志里的一行和队列里的一个文件；任何能读文件的程序都能回答它。`co lark` 是同一个工具，用于 Lark（中国以外的飞书），凭据是单独的一套。

它通过官方 SDK 的长连接直接调用飞书。连接由本机主动发起，所以在 NAT 后面的笔记本上也能运行，不需要公网地址，不需要 OpenOnion 凭据，也不产生任何费用。

## 设置

```bash
co auth feishu
```

飞书 SDK（`lark-oapi`）随 connectonion 一起安装，所以不用再装别的。

`co auth feishu` 会打印一个二维码和一个链接。用飞书或 Lark 扫码并同意，应用就创建好了：它在你自己的租户里，归你所有，凭据写入 `~/.co/keys.env`。

**已经有机器人了？** `co auth feishu --app-id cli_…` 会授权现有的那个，而不是新建一个，所以它原来加入的群和已经获得的权限都会保留。这通常才是你想要的，因为新应用不在任何群里。如果装了 `lark-cli`，`co auth feishu` 会列出它配置过的应用 ID，方便你复制。它只读取 ID：旁边的密钥是钥匙串引用，把它复制到明文文件里反而降低了安全性（#1497）。不用去开发者后台，也没有什么要复制的。它先从飞书开始，如果你的租户在 Lark，会自动切换过去，所以也不用事先选择。

然后把机器人加进一个群并 @ 它，或者直接给它发私聊消息。

```bash
co feishu check                  # says what is missing, if anything
```

如果缺少什么，`check` 会以退出码 3 退出，并指出缺的是哪一项。

<details> <summary>使用你已有的应用</summary>

`co auth feishu` 总是新建应用，因为飞书没有 API 能列出你拥有的应用。要用现有的应用，请手动配置：

1. 在 [https://open.feishu.cn/app](https://open.feishu.cn/app)（Lark：[https://open.larksuite.com/app](https://open.larksuite.com/app)）启用**机器人**能力。
2. 在*权限*里添加 `im:message.group_at_msg:readonly`（群里 @ 机器人的消息）、`im:message:send_as_bot`（回复）和 **`im:message.group_msg`**。最后这个权限让监听程序在断线后能补读中间漏掉的消息，没有它就完全无法恢复。它属于敏感权限：应用可以读取所在群的每一条消息。如果会有人直接私聊机器人，再加上 `im:message.p2p_msg:readonly`。
3. 在*事件*里选择**长连接**，并订阅 `im.message.receive_v1`。不需要请求网址。它带来的每种消息类型都会成为收件箱里的一条记录，各有自己的 `kind`：文本、富文本、图片、文件、音频、视频、表情包等；文件和图片的资源 key 保存在 `attachments` 里。你还可以订阅 WhatsApp 监听程序也会记录的那些会话事件，它们会以同样的方式送达：
   | Lark 事件 | 收件箱 `kind` | 是否发给机器人 |
   | --- | --- | --- |
   | `im.message.reaction.created_v1` | `reaction`（针对这个收件箱里已有的消息） | 否 |
   | `im.message.recalled_v1` | `recall` | 否 |
   | `im.chat.member.bot.added_v1` | `joined` | 是 |
   | `im.chat.member.bot.deleted_v1`、`im.chat.member.user.added_v1` / `deleted_v1` / `withdrawn_v1`、`im.chat.updated_v1`、`im.chat.disbanded_v1` | `group-info` | 否 |
   `im.message.reaction.deleted_v1` 和 `im.message.message_read_v1` 会被确认，然后丢弃。其他事件会在日志里留下 SDK 的 `processor not found`，而且飞书会不断重试；请取消订阅。Lark 没有给机器人的消息编辑事件，所以收不到编辑。
4. 把应用发布到你的租户，然后把凭据写入 `~/.co/keys.env`。`co env set` 默认拒绝这两个名称，因为手动输入的应用密钥来自它无法核实的地方，所以要说明它们从哪里来：

   ```bash
   co env set FEISHU_APP_ID cli_xxx --from-console
   co env set FEISHU_APP_SECRET xxx --from-console --secret
   ```

   `--secret` 会加密这个值，而不是明文留在文件里。也可以用编辑器写入：

   ```dotenv
   FEISHU_APP_ID=cli_xxx
   FEISHU_APP_SECRET=xxx
   # Lark uses its own pair
   LARK_APP_ID=cli_yyy
   LARK_APP_SECRET=yyy
   ```

</details>

## 目录结构

```text
~/.co/inbox/feishu/
├── received.jsonl   every message received, one JSON line, appended, never deleted
├── sent.jsonl       every message sent, and every send that failed
├── done.jsonl       durable completion IDs, including messages handled without replying
├── queue.lock       short kernel lock for queue mutations (never delete lock files)
├── new/             messages nobody has taken yet, one file each
│   └── 1756808267-om_9f8e
├── cur/             taken but not yet replied; back to new/ after an hour
├── bad/             files that were in new/ but are not messages (a zero-byte file from a full disk); one log line each
├── log              the tool's own log: connected, reconnecting, send failed
├── listen.lock      held by the running listener (a kernel lock)
└── listen.pid       the running listener's pid, for you
```

内置的接收、完成和过期恢复都通过同一把短时内核锁来协调。清理程序无法插在领取时间戳和重命名之间。完成状态会先落盘到 `done.jsonl`，再从队列里移除，所以如果消费者有意选择不回复，平台重新投递也不会让这条消息再次出现。这样记录了完成，又不会假装发过回复。锁文件会一直留在原处；进程退出时由内核释放所有权。

只有名为 `<arrival>-<id>` 的文件才属于这个工具。落在 `new/` 里的其他东西（`.DS_Store`、编辑器的交换文件、一张便条）都不会去动：不会领取，不会清理，也不会删除。

`new/` 里的文件和 `received.jsonl` 里对应的那一行，字节完全相同：

```json
{"id":"om_9f8e","chat":"oc_a1b2","thread":null,"sender":"on_7c6d",
 "sender_name":"Eric Fu","text":"@OpsAgent look at today's failed deploys",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-02T10:31:07Z"}
```

`sender_name` 是这个 ID 对应的名字，平台没有名字时为空。真正的标识仍然是 `sender`：名字可能重复，也可能改变。

`quoted` 是这条回复所针对的那条消息（`{"id", "sender", "text", "kind", "from_me"}`），没有时为 `null`。`from_me` 用来区分回复的是机器人，还是同一个群里的其他人，这是两种不同的事件；`mentioned` 读取的也是这个值。

下面关于消息类型、附件和带类型的发送者的行为，需要主动选用 **1.9.3rc15** 预览版。发布后，用 `python -m pip install --upgrade 'connectonion==1.9.3rc15'` 安装。

`kind` 说明收到的是什么：能当文字读的都是 `text`，其他情况用平台自己的叫法，`image`、`sticker`、`audio` 等都会带着真实类型传过来。飞书可能会保留 `[file]` 之类的文字占位符；请根据 `kind` 而不是占位符来决定怎么处理。带有文件或图片的富文本消息是 `kind: post`；只有文字的则是 `text`。

平台提供时，飞书和 Lark 的消息还会带有可选的 `attachments` 和 `sender_ids`。它们会经过队列、`receive` 和 `consume` 一路保留，不需要 `listen --raw`：

```json
{
  "kind": "file",
  "attachments": [
    {
      "type": "file",
      "key": "file_v3_example",
      "name": "receipts.zip"
    }
  ],
  "sender_ids": {
    "union_id": "on_example",
    "open_id": "ou_example"
  }
}
```

`attachments` 包含原始的资源引用，富文本里单独的文件列表和内嵌图片也在内。每一项都有 `type` 和 `key`，有名称时还有 `name`。类型有 `file`、`image`、`audio`、`media` 和 `folder`；文件夹引用不是可以下载的文件。同一条消息里重复引用相同的类型和 key，只出现一次。只暴露这些元数据字段，不包括平台返回的其他无关内容。监听程序把 ZIP 记录为一个文件；它不会下载、解压、上传或执行其中的内容。这些步骤以及相应的校验由消费消息的程序负责。

对于非文本消息或带附件的消息，Host 内置的收件箱消费者还会把规范化后的 JSON 记录传给智能体。纯文本消息仍然按平常的文本输入处理。这样在智能体接收输入的最后一步，仍能拿到原始的附件 key，同时不会暴露 `raw`，也不改变发送者的权限。

`chat` 是消息来自哪里；回复到那里，答案就会出现在问题旁边。`sender` 仍然优先使用 `union_id`，没有时才用 `open_id`；历史接口可能只提供其中一个。`sender_ids` 会标明实际提供了哪些标识，所以使用应用级绑定的程序可以检查 `sender_ids.open_id`，不用改动已有的键。来自另一个应用的 ID，不能当作同一个应用的绑定。`mentioned` 表示有没有 @ 机器人（私聊消息里始终为 true）。除非用 `listen --raw` 启动，否则不会保留飞书的其他任何内容，所以群名称和名片不会意外进入提示词。

历史恢复只查询这个监听程序已经记录过的会话，也包括首次写入日志中断之前刚记下的会话。它保留原始的消息 ID、时间戳、类型和附件引用，并使用同一套收件箱去重。全新的收件箱不会自动发现或导入旧聊天；迁移时必须明确确定已知的会话和恢复的起点。

消费这个目录并不需要下面的命令：

```bash
ls ~/.co/inbox/feishu/new/                # how many are waiting
tail -f ~/.co/inbox/feishu/received.jsonl # watch live
grep on_7c6d ~/.co/inbox/feishu/received.jsonl | jq -r .text
co feishu receive --no-start -t 0       # claim with a fresh visibility timestamp
co feishu done MESSAGE_ID              # finish durably without sending a reply
```

默认目录跟随 `$AGENT_CONFIG_PATH`，通常是 `~/.co`。第二组应用要用自己的根目录：`CO_INBOX_HOME=~/.co/inbox-ops co feishu listen`。这个变量移动的是整个根目录，而不是某一个渠道，因为只移动一个、留下其他的，结果总是一台只配置了一半的机器。

## 子命令

```bash
co feishu listen                 # hold the connection, write the directory; Ctrl-C stops
co feishu receive                # block until a message arrives, take it, print it as one JSON line
co feishu receive -t 300         # give up after 5 minutes (exit 124, like timeout(1)); -t 0 looks once
co feishu send oc_a1b2 "all green"
echo "all green" | co feishu send oc_a1b2          # text from stdin, like mail
co feishu reply om_9f8e "fixed"                     # back to the chat and thread that message came from
co feishu done om_9f8e           # took it, decided not to answer; do not bring it back
co whatsapp edit om_9f8e "the corrected text"   # replace a message this account sent
co whatsapp delete om_9f8e       # delete a message for everyone
co feishu check                  # credentials, connectivity, listener, unread; exit 3 on a problem
co feishu ls                     # unread: id, chat, sender, text
co feishu log -f                 # the tool's log, following
co feishu listen --raw           # also keep Feishu's own payload on each received.jsonl line
co feishu receive --no-start     # wait for a message but never start a listener (a cron job, a test)
co feishu consume -- ./answer.sh   # the loop: receive, run the command, reply with its stdout
```

`receive` 会取出已经在队列里的消息，不需要监听程序；队列为空时，如果没有监听程序在运行，它会在后台启动一个 `listen`，所以不用惦记什么守护进程。如果监听程序立刻退出（没有 SDK，或平台拒绝了凭据），`receive` 和 `consume` 会打印日志里的原因，并以监听程序自己的退出码退出：需要人来处理时是 3，其他情况是 1。如果监听程序在 `receive` 等待期间才退出，一秒内就会发现，而不是等到超时。在前台运行 `listen`，是为了看着它工作，或交给服务管理器；每个目录只能有一个监听程序。对同一个目录再运行一个 `listen`，会显示 `already listening (pid N)` 并以退出码 1 退出。

退出码在每个子命令上都一样：

| 退出码 | 含义 | 怎么办 |
| --- | --- | --- |
| 0 | 完成 |  |
| 1 | 平台或监听程序拒绝了；它的原话在 stderr 上 | 看一看；`log` 里有同样的一行 |
| 2 | 用法错误：未知参数，或没有要发送的内容 | `co feishu <verb> --help` |
| 3 | 没有配置好：缺少凭据、SDK 或机器人能力 | `check` 会指出是哪一项 |
| 124 | `receive -t N` 在 N 秒内没有收到任何消息 | 和 `timeout(1)` 相同 |

`listen` 从不打印 traceback。飞书拒绝凭据时，它写一行（`Feishu refused the credentials: 10003 invalid param`），提示查看 `log`，释放锁并以退出码 1 退出，不再去建立长连接：飞书刚刚拒绝的一对凭据不可能连上，否则 SDK 自己的重试会每两分钟打印一行 `connect failed`，把真正的拒绝原因盖住。

`reply ID` 只需要 ID：会话和话题从 `received.jsonl` 读取。除非加上 `--again`，它拒绝对同一条消息回复两次，所以循环重跑也不会重复发送。已经领取但既没有回复也没有标记 `done` 的消息，一小时后会回到 `new/`，因为这时认为它的消费者已经退出；消费者用 `done` 表示自己选择不回复。对这个收件箱从未收到过的 ID，`done` 会拒绝（退出码 1，`Next: co feishu ls`）：否则这个 ID 会被记为已完成，等真正带着这个 ID 的消息到来时就会被丢掉。`send` 和 `reply` 会打印飞书给新消息的 ID；如果被拒绝，就以退出码 1 退出并给出飞书自己的原因。

### 按名称发给个人或群

`send` 接受你要联系的任何对象，不限于会话 ID（#3000）：

```bash
co feishu send alex@example.com "Hello"        # an email
co feishu send +61412345678 "Hello"            # a phone; +country code outside mainland China
co feishu send "Ops Room" "Deploy done"        # a group the bot is in, by its exact name (any case)
co feishu send on_7c6d "Hello"                 # a person's id, the `sender` of a received message
co feishu send ou_4f2a "Hello"                 # an open id, as other tools print it
co feishu send oc_a1b2 "Hello"                 # a chat id, as before
co feishu send Alex "Hello"                    # a saved contact (below)
```

它按这个顺序尝试：ID 或邮箱直接使用；然后是保存过的联系人；接着，看起来像手机号的会去查询；其他内容都当作群名称。如果名称没有匹配，或有两个同名的群，它会拒绝并列出可选的 ID，什么都不会发送。`sent.jsonl` 会记录名称最终对应的 ID。

只查找人和群，不发送：

```bash
co feishu lookup alex@example.com     # → on_… (the id send takes); exit 1 if the bot cannot see them
co feishu groups                      # every group the bot is in: chat id, name, "external" for a shared group
co feishu contacts add Alex alex@example.com
co feishu contacts add "Sam Lee" +61412345678   # the number is looked up once, now
co feishu contacts add Ops oc_a1b2
co feishu contacts ls
co feishu contacts rm Alex
```

`groups` 会向飞书查询，所以还没有人发过言的群也会列出；`chats` 只列出这个收件箱收到过消息的会话。联系人是 `~/.co/inbox/feishu/contacts.json` 里的本地名称；飞书上不会有任何改动，`co lark` 也有自己的一份。

除了 `co auth` 授予的权限，每种操作还需要：

| 要做的事 | 权限 | 没有时 |
| --- | --- | --- |
| 发给邮箱或 ID | 无 |  |
| 查询手机号或发给手机号，把手机号保存为联系人 | `contact:user.id:readonly` | 拒绝，并给出所需权限和一个可以授权的链接 |
| `groups`，按名称发给群 | `im:chat:readonly` | 同上 |

这个链接和 `check` 为历史恢复打印的一键授权页面是同一个：同意之后再运行一次命令。如果飞书说某人存在但机器人看不到，说明这个人不在应用的通讯录范围内（开发者后台 > 权限管理）；如果机器人无法给某人发消息（错误 230013），说明这个人不在应用的可用范围内（应用发布 > 版本管理），拒绝信息里会写明。

### 修改已经发出的消息

`edit` 替换这个账号发出的消息的文字；`delete` 为所有人撤掉一条消息。两者都使用 `send` 或 `reply` 打印的 ID。

```bash
ID=$(co whatsapp send 61400000000@s.whatsapp.net "deploy finished at **14:02**")
co whatsapp edit "$ID" "deploy finished at **14:20**"
co whatsapp delete "$ID"
```

WhatsApp 会给编辑标上是你做的，并进行核对，所以**只能编辑你自己的消息**。要求编辑收到的消息时，它会直接这样告诉你，而不是报告 ID 有误。如果这个账号是群管理员，`delete` 也能删除别人的消息；这由 WhatsApp 决定，拒绝时会给出它自己的原因。

**目前只支持 WhatsApp。** `co feishu edit`、`delete` 和 `react`（以及 `co lark` 上相同的子命令）会先检查平台是否支持，再要求凭据，然后以退出码 `1` 退出，提示 `co feishu <verb> is not implemented. WhatsApp is the only provider with it so far; Feishu and Lark have the endpoint for it (...) and nobody has wired it up. Next: co feishu send`，这样缺少的功能就不会被误读成 ID 有误或缺少凭据。

### 使用 Markdown，不是纯文本

`send`、`reply` 和 `edit` 把文字当作 Markdown 读取，再转换成 WhatsApp 自己的标记，因为写这些文字的通常是模型，而模型写的是 Markdown。不转换的话，`**ready**` 送达时还会带着星号。

| 你写的 | 送达后的样子 |
| --- | --- |
| `**ready**` | *ready*，加粗 |
| `*maybe*` | *maybe*，斜体 |
| `~~dropped~~` | dropped，带删除线 |
| `# Deploy failed` | *Deploy failed*，加粗 |
| `- one` | one |
| `[the run](https://…)` | the run: https://… |

代码块或 `` `backticks` `` 里面的内容不会转换。`--plain` 会按输入的字符原样发送。

飞书和 Lark 自己会渲染 Markdown，所以那边不做转换：`send` 和 `reply` 发出的是带有一个 `md` 元素的 `post` 消息，加粗、斜体、列表、链接和代码块送达时都带有格式。飞书的 `md` 元素不支持表格；`| a | b |` 这样的表格会按原来的各行文字送达。`--plain` 发送 `text` 消息，字符和输入的完全一样。

## 你自己的智能体，不用加参数

在 `~/.co/host.yaml` 里写明智能体回复哪些渠道，它的名称和信任级别本来就保存在那里：

```yaml
name: oo
trust: open
listen:
  feishu:
    chats: [oc_a1b2]      # absent or empty = every group the bot is in
    mention_only: true    # a group needs an @; a direct message is already one
  lark: {}
```

然后照平常的方式启动：

```bash
co ai                     # answers the channels in the file
co server                 # so does a deployed Host
```

命令行是用来在某一次运行中覆盖这个文件的，不是用来做配置的：`co ai --listen lark` 这次只回复 Lark，`co ai --no-listen` 什么都不回复。命令行里指定的渠道，选项仍然从文件里读取。如果渠道名称不认识，或 `host.yaml` 解析不了，启动就会停止并说明是哪一个，否则一个谁都联系不上的智能体看起来和正常的没有两样。

每个会话都有自己的上下文，所以追问时它记得前面的问题，同一个群里的两个话题也不会串到一起。一个会话看不到另一个会话的消息：新会话从系统提示词开始，而不是从上一个说话的会话开始。在 Host 上，这一轮会和交互式的会话一起记录在 `.co/session_results.jsonl`，带有 `via: feishu` 和发送者。

在 1.8.5 里，任何能给机器人发消息的人都能指挥它。自建应用只限于你的租户和机器人受邀加入的群，所以范围是你的公司，而不是整个互联网。发送者白名单会在 1.9 加入。

两者都会像 `receive` 那样看护自己依赖的监听程序。监听程序退出后会重新启动。如果以退出码 3 退出（缺少 SDK，或平台拒绝了令牌），会报告一次并附上原因（`feishu: the listener exited 3: …`），这个渠道在你修好并重启之前不再回复；网页界面、其他渠道和 Host 本身照常运行。如果以其他方式退出且无法重启，会报告一次，之后每分钟重试；在此期间，已经排队的消息仍然会得到回复。

## 其他任何智能体，两行就够

```bash
m=$(co feishu receive)                       # {"id":"om_9f8e","chat":"oc_a1b2","text":"...",...}
echo "done, all green" | co feishu reply om_9f8e
```

或者让这个工具替你跑循环：

```bash
co feishu consume -- claude -p                 # one claude per message; its stdout is the reply
co feishu consume -- codex exec -
co feishu consume -- ./answer.sh
```

`consume` 运行你的命令，通过 stdin 传入消息 JSON，并提供这些变量：`CO_PROVIDER`、`CO_CHAT`、`CO_THREAD`、`CO_SENDER`、`CO_MSG_ID` 和 `CO_CHAT_DIR`（每个会话一个目录，命令可以在里面保存自己的状态）。stdout 不为空时，内容会作为回复发出，消息随即完成。stdout 为空且退出码为 0，表示命令选择不回复：同样算完成，并记在 `log` 里。如果退出码不为零，或飞书拒绝了回复，就什么都不发送，在 stderr 上报告消息 ID，循环继续，消息保持已领取状态：一小时后它会回到 `new/`，和消费者中途退出时一样，所以临时故障会重试，问题不会悄无声息地被吃掉。如果命令根本无法运行（例如 `./answer.sh` 没有执行权限），会在领取任何消息之前以退出码 2 拒绝。

`consume` 在 1.8.5b1 里叫 `serve`，旧名称已经去掉，没有保留别名：这个项目不发布隐藏的命令，而 `serve` 只在一个需要主动选用的测试版里公开过几个小时。改名是因为它并没有提供什么“服务”：它从队列里取出消息，逐条交给一条命令，这个设计里一直把这种角色叫作消费者，`lark-cli event consume` 也是这么叫的。另一个智能体猜得到的命令名，比需要别人告诉它的更有价值。

`consume` 一次只运行一条命令，因为为它编写的命令一直都是单独运行的，有些同时运行两次并不安全。`--workers N` 可以同时回复 N 个会话；无论 N 是多少，同一个会话里的消息都保持顺序。

命令运行期间，`consume` 会不断报告它还在运行，所以那一小时是从最后一次活动迹象算起，而不是从领取消息的时候算起。运行九十分钟的命令不会被打断；进程已经退出的，则和以前一样交给下一个消费者。如果一条消息已经发放四次都没有完成，就会以日志里的一行 `gave up` 结束：这条消息里有什么东西会让领取它的程序出错，再发一次只会让下一个消费者也出错，每小时一次，没完没了。

## 这个工具替你做的事

- 在飞书三秒的时限内确认收到：处理函数里只写两个文件，不做别的；智能体在别处运行。
- 先写日志行和队列文件，再确认，所以确认之后崩溃也不会丢失任何内容。
- 按 ID 对照日志丢弃重复投递的消息，所以重启之后也能去重。
- 已领取但一小时没有回复的消息会回到 `new/`，所以消费者中途退出不会让消息消失。
- 自动重连，每次尝试都写入 `log`。
- 发送被限流时，以逐渐拉长的间隔重试三次。飞书允许每个群每秒五条消息，由群里所有机器人共用。
- 飞书表示缓存的租户令牌失效时，会获取新的，所以在后台更换应用密钥后，不会让 `consume` 的每次回复都失败，直到旧令牌的两小时用完。
- 用内核持有的锁保证每个目录只有一个监听程序：监听程序被 SIGKILL 杀掉或机器重启后，不会留下占用，所以下一次 `receive` 会启动新的，而不是等一个已经不存在的 pid。
- 把重新投递当作它本来的作用，也就是恢复。如果日志行写了但队列文件没写（崩溃发生在两者之间），重新投递的消息会进入队列，而不会被当成重复丢掉；只有已经排队、已领取或已回复的消息才算重复。
- 让 `reply --again` 真正再发一次。飞书规定同一个回复 key 每小时只能发一次；重试同样的文字会沿用这个 key，所以会被丢弃，而 `--again` 使用新的 key，能够送达。

## 免费版的 API 额度

自 2024 年 11 月起，飞书基础免费版规定**一个租户里所有自建应用合计每月 10,000 次计费 API 调用**，用完后当月剩余时间会拒绝计费调用（错误 `99991403`）。付费版没有这个限制。飞书在 2026 年 6 月把免费上限提高到 1,000,000 次，这是限时调整；管理后台（管理后台 > 费用中心 > 权益数据）会显示你目前适用的数字。

根据飞书自己列出的计费范围，这个工具的消耗如下：

| 调用 | 是否计费 | 什么时候 |
| --- | --- | --- |
| 通过长连接接收消息 | 否（事件订阅） | 每条消息 |
| `tenant_access_token` | 否（身份验证） | 每个进程最多一次 |
| `bot/v3/info` | 是 | 每次启动 `listen` 一次，每次 `check` 一次 |
| `messages/{id}/reply`、`messages`（发送） | 是 | 每次 `reply` 或 `send` 一次 |
| `contact/v3/users/batch_get_id` | 是 | 每次 `lookup`、每次向手机号 `send`、每次用手机号 `contacts add` 各一次 |
| `im/v1/chats` | 是 | 每 100 个群一次，发生在每次 `groups` 和每次按群名称 `send` 时 |

所以每月 10,000 次就是 10,000 条回复，监听不花任何次数。不要用定时器轮询 `check`：有人让机器人每分钟检查一次自己，结果一周就用完了整个月的额度。

## Lark

`co lark` 是同一个工具，只有三处不同：域名是 `open.larksuite.com`，凭据是 `LARK_APP_ID` 和 `LARK_APP_SECRET`，目录是 `~/.co/inbox/lark/`。上面的每个子命令、参数、文件和退出码都完全相同。飞书上的租户和 Lark 上的租户是两个应用、两个目录，互不共享。错误信息会写明你正在使用的平台，所以 `co lark` 的用户不会被引导到飞书的后台。

## 让它一直运行

`receive`、`consume`、`co ai` 和 Host 都会重启已经退出的监听程序，所以大多数情况下有一个消费循环就够了。如果希望不管有没有程序在消费都保持连接，就用你已有的服务管理器运行 `listen`。在 macOS 上：

```xml
<!-- ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist -->
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>ai.openonion.co-feishu-listen</string>
  <key>ProgramArguments</key><array><string>/usr/local/bin/co</string><string>feishu</string><string>listen</string></array>
  <key>KeepAlive</key><true/>
  <key>StandardErrorPath</key><string>/tmp/co-feishu-listen.err</string>
</dict></plist>
```

```bash
launchctl load ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist
```

在 Linux 上，对应的做法是使用带 `Restart=always` 的 `systemd --user` 单元。两种方式下，进程都会自己读取 `~/.co/keys.env`，所以单元文件里不含任何密钥。监听程序不向 stdout 写任何内容，它的运行情况都在 `log` 里。

## 升级后监听程序会跟上

正在运行的监听程序用的是启动时的代码，所以升级之后，等没有正在发送的消息时，它会原地重启自己；在两个版本不同期间，`check` 会把两个都写出来。在加入版本跟踪之前启动的监听程序做不到这一点；用一条命令替换它：

```bash
co feishu listen --restart     # stop the running listener, start a background one on the installed code
```

各个平台的细节都一样，见 [WhatsApp：升级后监听程序会跟上](whatsapp.md#upgrades-reach-the-listener)。

## 它不做什么

它不决定谁可以指挥智能体。飞书的 `group_at_msg` 权限已经把机器人能收到的内容限制为 @ 它的消息；更细的控制，例如发送者白名单，应该由消费这个目录的程序负责。它不传输图片、文件或卡片（非文本消息送达时是方括号里的类型，如 `[image]`），也不会流式发送未完成的回复。

消息以纯文本保存在磁盘上，所在目录只有你能读取。日志会不断变大；和其他日志一样，用 `logrotate` 轮转。

## 1.8.5 集成验收

这个实现正在稳定版 1.8.4 的基础上集成。合成测试覆盖了：选择不回复后持久记录完成、部分写入后的重新投递、JSONL 末尾残缺、不安全的 ID 冲突，以及过期清理与领取时间戳的竞争。未读的格式错误文件，会被 receive 和 ls 隔离；有效的消息仍然可用。队列和日志的写入会先落盘，投递才返回。

真实渠道的投递，以及网络中断期间平台的行为，仍然是单独的验收项。本地并发测试不能证明飞书会在任意长的断线期间保留事件。不应仅仅为了运行合成测试，就停掉现有的监听程序或轮询自动化。

## 恢复断线的监听程序

候选版在启动时和 SDK 重连之后核对历史记录。它只使用这个收件箱已经记录过的会话，不会发现或导入机器人能访问的所有聊天。第一次运行时，新的历史起点就是监听程序的启动时间。重启时请把 `recovery.json` 和收件箱一起保留：删除它就丢掉了那个恢复起点。

每一页历史记录都会经过和 WebSocket 事件相同的消息 ID 去重和持久完成记录。成功跑完一遍会推进检查点；某一页失败、权限被拒绝或存储失败时，检查点保持不变，等下一次重连或重启再试。它从不按定时器重试，因为每一页历史记录都是一次计入租户额度的 API 调用。一次运行最多 40 次调用，最新的会话优先，每个会话最多 2 页（100 条消息）。Lark 拒绝的会话（230001 容器无效，230002 机器人不在会话中）只记录一次并跳过，其他会话照常恢复。只有真正的话题 ID（`omt_…`）才会按话题读取。`co lark check` 会报告尚未解决的恢复失败。

**同一个应用上的另一个客户端**：Lark 对每个 app_id 只把每个事件投递给一个长连接。如果有第二个进程（另一台机器、一个旧脚本）以同一个机器人的身份连接，它会悄悄分走一部分消息。如果恢复时发现，某条发给机器人的消息是在这个监听程序连接期间发出的，就会记录 `WARNING message <id> reached the bot but not this listener — another client may be connected with this app_id`，`co lark check` 也会显示出来。消息本身会通过恢复送达；解决办法是停掉另一个客户端。这项工作在 WebSocket 回调之外进行，所以获取历史记录不会耽误对实时事件的确认。

恢复需要机器人权限 **`im:message.group_msg`**，以及对每个已知会话的访问权。没有这个权限时，每一遍都会以 `230027 … need scope: im:message.group_msg` 失败，检查点停在原处，不会推进；`co <provider> check` 会打印一个授权链接，点一下就行，不用去开发者后台。用 `co auth` 创建的应用一开始就会申请这个权限。

群聊恢复只接收提到这个机器人的消息，不会把无关的群讨论变成智能体的任务。已知的私聊保持私聊的处理方式。已知的话题和在历史记录里发现的话题会分别翻页读取。收件箱从未见过的会话里的消息、已删除的消息，以及平台不再提供的历史记录，都不能保证恢复。这些限制同样适用于 `co feishu`。

2026 年 9 月 15 日在一个真实的 Lark 租户上实测：杀掉监听程序，在 90 秒的空档里发出一条消息，再重启监听程序。结果显示 `history recovery complete: 1 new message(s)`，这条消息只入队一次，而且没有对应的 WebSocket `received` 行，说明是恢复把它送达的，而不是平台重新投递。促成这项检查的 9 月 8 日丢消息事件，原因就是上面所说的权限缺失，当时没有任何一种设置方式会授予它。见[这次运行的记录](https://github.com/openonion/connectonion/blob/main/docs/acceptance/1.8.5/lark-live-2026-09-15.md)。

没有声称的部分：那次运行重现的是监听程序被杀掉和被冻结的情况，而不是传输中断且重连被拒绝的情况。它说明的是，平台不重新投递时，恢复会送达。
