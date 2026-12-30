---
title: "WhatsApp CLI：在终端收发 WhatsApp 消息（co whatsapp）| ConnectOnion"
description: "WhatsApp CLI：在终端发送、接收和回复 WhatsApp 消息，支持 JSON 输出和扫码关联。存在封号风险，请使用专用号码。"
heading: "WhatsApp CLI（`co whatsapp`）"
source: "297eff162af1"
anchors: ["stable-commands-198post1", "read-this-before-you-link-a-number", "why-not-the-official-api", "setup", "the-directory", "which-message-a-reply-answers", "photos-documents-and-voice-notes", "joining-a-group-its-earlier-messages", "groups-find-the-chat-id", "groups-when-the-bot-answers", "sending-needs-the-listener-running", "upgrades-reach-the-listener", "a-new-person-check-the-number-save-a-name-then-send", "reading-a-chat-back-your-own-side-included", "sending-photos-and-files", "answer-every-message-with-a-program", "the-protocol-snapshot", "environment", "preview-199a12", "sending-to-a-group-by-its-name", "mentioning-someone-in-a-group", "voice-notes-as-text", "large-file-downloads", "process-messages-without-replying", "frequently-asked-questions", "is-there-a-whatsapp-cli", "can-claude-code-or-codex-use-a-whatsapp-cli", "can-i-send-a-whatsapp-message-from-the-command-line-on-linux-or-mac", "is-there-a-ban-risk", "can-it-work-in-groups", "what-was-checked", "use-from-an-ai-agent"]
---

`co whatsapp` 是 ConnectOnion 用来在终端收发 WhatsApp 消息的命令。收到的每条消息都会写进日志，并在队列里存成一个文件，你可以自己查看，也可以交给脚本或 AI 智能体处理。

关联号码前请先阅读[封号风险](#read-this-before-you-link-a-number)：`co whatsapp` 是非官方客户端，只应使用专用号码。下面的命令适用于稳定版 1.9.8.post1。

```bash
pip install 'connectonion[whatsapp]'
co whatsapp listen    # 安装 libmagic 后运行，扫描二维码
co whatsapp send +61412345678 "The backup finished"    # 这一行和下一行在另一个终端运行
co whatsapp receive -t 60
```

`send` 和 `reply` 会立即发送消息，不会再次确认。发送图片和文件的方法见[从命令行发送 WhatsApp 消息](/zh/guides/send-whatsapp-message-command-line)；如果想让 Claude Code 读取并回复消息，见 [Claude Code 与 WhatsApp](/guides/claude-code-whatsapp)（英文）。

## 稳定版命令（1.9.8.post1）

| 命令 | 作用 |
|---|---|
| `co whatsapp listen` | 通过二维码或 `--phone` 配对码关联号码，并保持连接。 |
| `co whatsapp check` | 检查已关联设备、连接和监听程序的状态。 |
| `co whatsapp ls` | 列出未读消息，消息仍保留在队列中。 |
| `co whatsapp receive` | 从队列中取出下一条消息，输出一行 JSON。 |
| `co whatsapp send` | [发送文字、图片或文件](/zh/guides/send-whatsapp-message-command-line)。 |
| `co whatsapp reply` | 在原聊天中回复一条收到的消息。 |
| `co whatsapp edit` | 修改本账号已发送消息的文字。 |
| `co whatsapp delete` | 为聊天中的所有人删除一条消息。 |
| `co whatsapp react` | 给消息添加表情回应。 |
| `co whatsapp done` | 把已取出的消息标为已处理，不回复。 |
| `co whatsapp chats` | 列出这个收件箱见过的聊天及其 ID。 |
| `co whatsapp log` | 以 JSON 输出收到的消息；用 `--chat` 查看某个聊天。 |
| `co whatsapp lookup` | 查询号码是否注册了 WhatsApp，对方不会收到通知。 |
| `co whatsapp download` | 下载收到的图片、视频、语音或文件。 |
| `co whatsapp group create`, `group add` | 创建群组，或向本账号管理的群组添加成员。 |
| `co whatsapp contacts add`, `ls`, `rm` | 在本地保存、列出或删除号码对应的联系人名称。 |
| `co whatsapp consume` | 每收到一条消息就运行你的程序，并把程序输出作为回复发送。 |

运行 `co whatsapp <command> --help` 可查看具体选项。只在预览版中提供的功能集中在[预览版（1.9.9a12）](#preview-199a12)。

## 关联号码之前请先读这一段

**封号风险：** `co whatsapp` 是基于 neonize 和 whatsmeow 的非官方客户端。对普通 WhatsApp 账号做自动化操作，Meta 会封禁号码。请只使用专用号码。

这里关联的是一个**配套设备**，和 WhatsApp Web 的机制相同：手机仍然是账号本体，这里会成为手机之外允许关联的四台设备之一。扫码之前，有两个后果值得先了解。

**请使用专门为此准备的号码**。绝不要用个人号码，也绝不要用员工的主号码。关联的设备能看到这个号码所在的每个聊天，所以如果关联个人号码，那个人的私人对话就会经过你的队列；如果你又接上了智能体，还会经过模型。请买一张 SIM 卡，或用一部闲置手机。

**WhatsApp 的条款不允许这样做**。对消费者客户端做自动化操作，违反 Business Messaging Policy，Meta 会因此封号。任何号码都有可能被封禁。这是为了得到官方 API 做不到的那一件事而付出的代价，也正因如此，它是需要你主动选择的附加组件，而不是默认安装的内容。

## 为什么不用官方 API

WhatsApp Cloud API 是官方支持的途径，也确实更好，直到你需要用群。它无法加入真人创建的群，根本没有加群的接口。它只能自己建群，每个群最多 8 人，而且建群的前提是有 Official Business Account，这个资格要经过审核才会授予，还要通过解决方案提供商申请。如果你的用途是“让机器人待在我们已经建好的客户群里，@ 它就回答”，Cloud API 没有任何办法做到。这里可以。

只要能用 Cloud API，就请用它：一对一的客户沟通、通知，以及任何要交付给你自己用户的功能。

## 设置

```bash
pip install 'connectonion[whatsapp]'

# …and libmagic, which the extra cannot install for you:
brew install libmagic        # macOS
apt install libmagic1        # Debian/Ubuntu
dnf install file-libs        # Fedora/RHEL
pip install python-magic-bin # Windows (this one does bundle the library)

co whatsapp listen
```

这个附加组件会安装 neonize，它会导入 `python-magic`，而后者只是系统库 `libmagic` 的*绑定*。pip 安装的是绑定，它所绑定的库来自操作系统。所以 `pip install 'connectonion[whatsapp]'` 会成功，但第一次运行 `co whatsapp listen` 仍然会停下，指出缺少 libmagic，并给出适合你平台的安装命令。装一次就好，之后不会再遇到。

终端会显示一个二维码。在手机上打开 **Settings → Linked devices → Link a device** 并扫码。配对信息保存在 `~/.co/inbox/whatsapp/session.db`（或 `WHATSAPP_SESSION` 指向的位置），这个文件*就是*那台关联设备：复制这个文件会复制关联设备，删除这个文件会取消关联。它和收件箱的其他内容一起，以 0700 权限创建。

**人不在那块屏幕前？** 二维码大约每 20 秒变一次，必须亲眼看到才能扫。这时可以改用配对码，并写上要用来关联的那部手机的号码：

```bash
co whatsapp listen --phone +61412345678
```

```text
Pairing code: H7J4-6CTZ
On the phone with +61412345678: WhatsApp > Settings > Linked devices > Link a device > Link with phone number instead, then type the code. It lasts a few minutes.
```

配对码可以用普通文字发给拿着手机的人。如果 WhatsApp 拒绝给出配对码，例如这个号码没有账号，`listen` 会以退出码 3 退出，并显示 WhatsApp 给出的原因。`--phone` 不能和 `--restart` 一起使用，因为配对码是在前台显示的。

```bash
co whatsapp check                # says what is missing, if anything
```

缺少东西时，`check` 会以退出码 3 退出并指出缺什么：附加组件没装、设备没关联，或内置的协议实现太旧，已经可能开始出错。

## 目录

```
~/.co/inbox/whatsapp/
├── received.jsonl      every message ever received
├── sent.jsonl          every reply
├── own.jsonl           what the account owner typed on their phone (a record, never queued)
├── new/                unread, one file each
├── cur/                taken by a consumer
├── outbox/             replies waiting for the listener (see below)
├── media/              photos, documents and voice notes, as they arrived
├── session.db          the linked device
├── contacts.json       names you saved with `contacts add`
└── log
```

目录结构与其他平台相同。共同子命令的详细说明见 [Feishu CLI 参考](/cli/feishu)。

`chat` 在群消息里是群的 JID（`1203630000000@g.us`），在私聊消息里是对方的 JID（`447700900123@s.whatsapp.net`），所以不管哪种情况，`reply` 都会回到提问的地方。

### 一条回复是在回答哪条消息

收到的回复会带有 `quoted`（id、发送者、文字、类型、`from_me`），并且紧跟在它的 `text` 之后，有一行 `reply_to`：

```json
{"text":"Yes please","reply_to":"↩ replying to you: \"Cover for the launch video, v2\" (id 3EB0COVER)", …}
```

表情回应会显示 `↩ reacting to …`，后面是被回应的那条消息的文字，取自你自己的日志。对于在这项功能出现之前保存的回复，`co whatsapp log` 会补上这一行。遇到很短的回复，请把 `text` 和 `reply_to` 放在一起看，再采取行动。

## 图片、文档和语音消息

媒体消息到达时，`kind` 就是它的类型：`image`、`video`、`audio`、`document`、`sticker`。文件内容会在到达时下载到 `media/`，记录里写有文件名：

```json
{"id":"3EB0…","chat":"447700900123@s.whatsapp.net","kind":"image","text":"",
 "media":{"path":"/Users/you/.co/inbox/whatsapp/media/3EB0….jpg",
          "mime":"image/jpeg","size":184320}}
```

这样，收到消息的程序就能打开文件；看不懂图片的程序，至少也能说出自己没读的是哪个文件。

文档会保留自己的扩展名（`3EB0….pdf`，而不是 `.bin`），记录里的 `media.name` 是它发送时的文件名（#2853）。

**到达时下载，之后还能再取**。文件会在消息到达时下载，因为过一段时间，WhatsApp 会从自己的服务器上删除媒体。记录里还会保留以后下载所需的信息（`attachments`：文件在 WhatsApp 服务器上的路径、密钥和哈希），所以监听程序漏掉的文件，之后仍然可以取回：

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6             # → ~/.co/inbox/whatsapp/media/3EB0….pdf
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./files
```

这不需要监听程序：只是向 WhatsApp 的媒体服务器发一次 HTTPS 请求，再在本地解密，每个哈希都会核对。如果 WhatsApp 那边已经没有这个文件，它会以退出码 4 退出；如果消息没有媒体，或是在 co 开始保存密钥之前收到的，则以退出码 1 退出，并各有不同的说明（#2853）。密钥在 `received.jsonl` 里，它和收件箱的其他内容一样是 0700 权限；能读到它的人，就能打开那个文件。

**失败时会如实说明**。文件过期或无法访问时，记录里会留下 `{"media":{"error":"…"}}`，`log` 里也会有一行，但不会写入文件。写一个零字节的文档比报错更糟，因为处理它的程序会以为那就是一份空文档。

在稳定版 1.9.8.post1 中，超过 64 MB 的文件也会以同样方式被拒绝。要下载更大的文件，见[预览版（1.9.9a12）](#preview-199a12)。

**`kind` 的含义**。它说明一个人发的是什么：`text`、`image`、`audio` 等等。WhatsApp 还会给消息附上投递用的元数据（几乎每条群消息都有 `messageContextInfo`，有人第一次在群里发言时还有 `senderKeyDistributionMessage`）。这些元数据绝不会用来决定类型。在 #1858 之前会，结果某位用户的群消息里有 46% 以 `kind: "messagecontextinfo"` 到达，只回复 `text` 的程序就把它们跳过了。只含这种元数据的数据帧不是消息，不会记录。在 #1837 之前会记录，而因为发送者真正的第一条消息和它 ID 相同，那条真正的消息反而被当成重复丢掉了。

稳定版会把语音消息保存为音频文件（`kind: "audio"`）。收到时自动转成文字是[预览版](#preview-199a12)的功能。

## 加入群组：之前的消息

有人把这个号码拉进群时，如果打开了 WhatsApp 的“分享最近消息”开关，对方的手机会在大约一秒后发来一个加密包，里面是那些消息。监听程序会下载并打开它，把每条消息写进 `received.jsonl`，保留各自的发送者、时间和类型，并标上 `"history": true`。它们都不会进入队列，所以不会有程序去回答这个账号加入之前提出的问题；用 `co whatsapp log --chat <id>` 可以看到它们。其中的图片和文档会保留 `download` 所需的信息。这个包本身也会记录（`kind: "history"`），写明里面有多少条消息，或为什么无法读取。只接受属于那个群的条目（#2853）。

neonize（以及 whatsmeow）打不开这种包，所以由 co 自己来处理。密钥推导方式（“Group History”）和 zlib 压缩的内容格式，来自一个实现了发送端的开源客户端；目前还没有用真实手机发来的包核对过。如果密钥不对，MAC 校验会失败，那个包的记录里会写明：不会做任何猜测。

## 群组：查找聊天 ID

运行 `co whatsapp chats`，查看这个收件箱记录过的聊天。群组 ID 以 `@g.us` 结尾，稳定版需要把这个 ID 传给 `send`。关联的号码必须是该群成员。

```bash
co whatsapp chats
co whatsapp send 1203630000000@g.us "Files attached below"
```

## 群组：机器人什么时候回答

在群里，如果消息 @ 了关联的号码、回复了它说过的话，或在文字里写了它的号码，`mentioned` 就为 true。在私聊里则始终为 true。给渠道设置 `mention_only`，智能体就只回答这些消息；不设置，它会回答群里的所有消息。

连接建立之前还不知道号码是什么，所以群里的任何消息都不算是对它说的。设置了 `mention_only` 的渠道，这时会保持安静，而不是回答群里的每个人。

## 发送需要监听程序在运行

WhatsApp 对每台关联设备只允许一个连接。没有可以调用的 REST 接口，每个字节都走 `co whatsapp listen` 占用的那个 socket；如果第二个进程打开同一个会话，就会表现为同一台设备，把连接从监听程序那里抢走。

所以 `co whatsapp send` 和 `co whatsapp reply` 不会自己去连接。它们把文字写进 `outbox/`，监听程序取走并发送，结果再以同样的方式传回来。如果没有监听程序在运行，它们会先在后台启动一个，和 `receive` 的做法一样（#1860）。在此之前，某位用户 7 次发送失败中有 5 次，都是花了 30 秒去等一个没人启动的监听程序。如果监听程序无法启动，或启动后一直没有响应，`send` 会如实说明：

```
No listener answered in 30s, so nothing was sent. WhatsApp allows one connection
per linked device, so sending goes through the listener rather than opening a
second one. Next: co whatsapp listen
```

“Nothing was sent”是一个承诺，而且说到做到。打印失败之前，会先用一个原子步骤把请求从 `outbox/` 撤回；监听程序领取请求用的是同类步骤，所以请求只会归其中一方。如果监听程序先拿到，`send` 会等它的结果，而不是报告失败。如果发送方已经不在了，例如进程被杀掉，或早已被告知失败，下一个监听程序会丢弃这个请求，并在 `log` 里留下一行，绝不会迟到发送。

所以，只要有监听程序在运行，没装附加组件也能使用 `send` 和 `reply`。如果既没有监听程序，也没装附加组件，那就怎么都发不出去，所以它们会立即以退出码 3 退出，并打印 pip 命令，和 `check` 一样。

## 升级后监听程序会跟上

监听程序是长期运行的进程，升级 `co` 不会改变已经在运行的进程所加载的代码。某位用户的监听程序从 9 月 21 日起一直运行，跨过了六个版本。22 日加入的媒体下载功能，在那个进程里从未生效，所以别人发来的每张图片都没有文件，而 `check` 却说一切正常（#1859）。这一节适用于所有平台的 `listen`，不只是 WhatsApp。

- 监听程序会把自己启动时的版本记在 `listener.json` 里。
- 它每分钟和已安装的版本比较一次。升级之后，它会等没有消息正在发送时原地重启（同一个 pid，同一个会话文件，不用重新配对）。日志会显示 `installed 1.8.9b15, running 1.8.9b13: restarting`。WhatsApp 会为离线的设备保留消息，重新连接后再投递，所以这段空档里不会丢消息。
- 两个版本不一致期间，`check` 会同时列出它们。
- 重启或自动启动的监听程序，会沿用上一次启动时的参数（`--raw`），这些参数记录在 `listener.json` 里（#1882）。以前，替换上来的监听程序不带任何参数，原始存档和真实姓名就悄悄停掉了。
- 监听程序每次退出都会在 `log` 里留下一行：`stopped by SIGTERM`、`stopped by listen --restart (pid N)`，或异常信息。`--restart` 会停掉在前台运行的监听程序（例如 tmux 窗格里的），再在后台启动新的，并会说明这一点。
- 后台监听程序会在收件箱目录里启动，所以不管你在哪个目录运行命令，它都绝不会加载那里的 connectonion 源码副本（#1878）。每个已安装的版本只会尝试重启一次：如果重启后版本仍然不同，日志会写明，并且不再重试。
- 在这项功能出现之前启动的监听程序，不能自己重启。`check` 会显示 `listener started before version tracking`，用一条命令就能替换它：

```bash
co whatsapp listen --restart     # stop the running listener, start a background one
```

新的监听程序使用你输入的那个 `co` 所在的 Python，不管旧的是从哪个安装运行的（单独的 venv 会原样保留，只是不再使用）。所以那个 `co` 必须装有 whatsapp 附加组件。如果没装，`--restart` 会以退出码 3 退出并给出安装命令，旧的监听程序继续运行，而不是把它停掉却什么都没启动（#3001）。

## 新联系人：先查号码，存名字，再发送

拿到一位新客户的手机号后，智能体可以先查它有没有 WhatsApp、属于谁，并存下一个名字，在此期间不会有任何东西发到对方那里（#2964）。

```bash
co whatsapp lookup +61412345678                     # or: 0412345678 --country AU
{"phone": "+61412345678", "on_whatsapp": true, "jid": "61412345678@s.whatsapp.net",
 "name": "Alex E.", "business": "", "about": "Building things", "has_photo": true, "saved_as": ""}

co whatsapp contacts add 61412345678@s.whatsapp.net --name "Alex Example" --note "Acme, new client"
co whatsapp send "Alex Example" "Hi Alex, it's the Acme team"
```

**`lookup PHONE...`** 会为每个号码打印一行 JSON。它向 WhatsApp 的服务器查询，用的是手机同步联系人时的同一种查询，不会给对方发送任何内容，所以可以放心在无人值守时运行。它和 `send` 一样通过监听程序工作，没有监听程序在运行时会启动一个。

- `on_whatsapp: false` 是一个答案，不是错误：那一行会写明；只要有任何号码没有账号，命令就以 **4** 退出。退出码 2 表示号码不是有效的号码，1 表示监听程序没有响应。
- `name` 来自这台设备同步过的联系人：如果对方从未给这个号码发过消息，就是空的。`business` 是经过验证的商家名称，`about` 是个人资料里的 About 文字，`has_photo` 表示这个账号能不能看到对方的头像（因隐私设置而隐藏的头像显示为 false）。
- 号码要带国家/地区代码（`+61412345678`、`0061…`）。以 0 开头的号码会被拒绝，除非用 `--country AU` 说明该怎么解读，因为原样发送 `0412345678`，指向的可能是别人的账号，或根本没有账号，而这看起来和“没有 WhatsApp”一模一样。`--country` 遵循那个国家自己的拨号规则（意大利会保留 0）。只有这一部分需要 `whatsapp` 附加组件；没装时，`--country` 会说明怎么安装，而带国家/地区代码的号码可以照常使用。

**`contacts add WHO --name NAME [--note TEXT]`** 会在本地保存一个名字，存进 `~/.co/inbox/whatsapp/contacts.json`。WHO 是 `lookup` 打印的 `jid`，或一个电话号码。`contacts ls` 会列出它们（jid、名字、备注），`contacts rm NAME|JID|NUMBER` 会删除一个。一个名字只对应一个人，所以已经用过的名字会被拒绝。

保存的名字会用在 `chats`、`ls` 和 `log` 里显示那个人，监听程序也会把它写进新消息的 `sender_name`。即使对方在用 LID 标识成员的群里发言，也同样有效；LID 和电话号码没有任何相同的数字，靠的是会话里的 LID 对照表把两者对应起来。`log --sender "Alex Example"` 可以按这个名字找到对方。

**`send` 可以接受已保存的名字或电话号码**，也可以接受聊天 ID。如果写的是电话号码，或者联系人是按号码而不是按 jid 保存的，会先核对：监听程序向 WhatsApp 查询账号，再发送到 WhatsApp 给出的 jid；查不到时就拒绝，显示 `+61498765432 is not on WhatsApp, so nothing was sent`，并以退出码 1 退出。`sent.jsonl` 里记录的是 jid。

## 回看聊天，包括你自己说的话

`co whatsapp log --chat <id> --since 2d` 会打印那个聊天最近两天的消息，从旧到新，其中也包括这个账号说过的话：`co` 发出的回复（来自 `sent.jsonl`）和账号主人在手机上输入的消息（来自 `own.jsonl`），每条都标有 `"from_me": true`，只列一次。发送失败的不会列出。`--sender` 会把范围缩小到别人的消息，所以不包括我们自己的（#3001）。

## 发送图片和文件

```bash
co whatsapp send 447700900123@s.whatsapp.net --image ./shortlist.png "Tonight's three options"
co whatsapp send 447700900123@s.whatsapp.net --file ./itinerary.pdf
co whatsapp send 120363…@g.us --image ./map.png --reply-to 3EB0C127D8F1A2B4E5F6
co whatsapp reply 3EB0C127D8F1A2B4E5F6 --image ./map.png "Here it is"
```

评分卡片、地图截图或排好版的行程，以前会被压成一大段文字，而在群聊里，大家最容易跳过的正是满是数据的文字（#1856）。

- `--image PATH` 发送图片：JPEG、PNG 或 WebP，最大 16 MB，直接显示在聊天里。其他格式或更大的图片，请用 `--file` 发送。
- `--file PATH` 以文档形式发送任意文件，最大 100 MB，并带上文件名和类型，这样手机就能提示打开它。
- 文字会成为附带的说明。它是可选的，并且和其他发送一样按 Markdown 解析，除非加上 `--plain`。使用 `--image` 或 `--file` 时，不写说明就是没有说明：不会去读 stdin，所以脚本不会卡在那里等。
- `reply MESSAGE_ID --image PATH` / `--file PATH` 用附件回复收到的消息，发到它所在的聊天并引用它，和智能体用文字回复的方式一样。
- `--reply-to` 会引用一条消息，和文字一样。`react` 和 `delete` 可以用在它打印的 ID 上。`edit` 只能改文字，所以不适用。
- 它和文字走同一个 `outbox/`，没有监听程序在运行时也会启动一个。请求里带的是文件的绝对路径，由监听程序从那里读取；在打印出 ID 之前，文件不要移动就行。
- 负责发送的监听程序，可能来自比你输入的 `co` 更旧的安装（有自己的 venv，几周前就启动了）。在支持图片之前的监听程序，会把请求当成文字来读，只回一句 `'text'`（#3001）。现在 `send` 会先检查正在运行的监听程序版本，如果太旧，就以退出码 1 退出，写明版本并给出 `co whatsapp listen --restart`。不会有任何内容进入队列。
- 进入队列之前就会检查：文件缺失或为空、两个选项同时使用、WhatsApp 无法直接显示的图片，或超过大小限制的文件，都会以退出码 1 退出，并用一句话说明怎么解决。不会发送任何内容。
- `sent.jsonl` 会把说明记为 `text`，把附件记为 `media: {kind, path, size}`，所以 `log` 能显示发出了什么。

`co feishu send`、`co lark send`、`co discord send` 和 `co slack send` 也接受这两个选项，但会拒绝执行，什么都不发送；目前只有 WhatsApp 实现了它们。

## 用程序回复每条消息

```bash
echo "on it" | co whatsapp reply 3EB0A1
co whatsapp consume -- claude -p
```

确定允许自动回复后，再让 `consume` 持续运行。程序写到标准输出的所有内容都会发给对方。

在带有 `.co/host.yaml` 的项目里，`consume` 只回复 `trust:` 允许的发送者。添加发送者用 `co trust add whatsapp:+<phone>`，更多设置见 `co trust --help`。

## 协议快照

这个附加组件把 `neonize` 固定在一个确切的版本，而不是写成 `>=`。它的 wheel 里带有 whatsmeow 的 WhatsApp 协议实现，是一份编译好的快照，所以升级版本就意味着协议变化，应该是经过考虑的决定。

另一方面，这份快照会过时，而 WhatsApp 在旧快照之下改了什么时，出的错并不会说明真正的原因。`check` 会从共享库里读出快照的日期，超过六个月就会提醒。

兼容性也可能很快失效，2026 年 11 月 WhatsApp 开始在连接时拒绝 neonize 0.4.3，提示 `Client outdated (405)`，所以现在固定在 0.10.0。因此被拒绝的监听程序会停下，显示 `WhatsApp rejected this client as outdated (405)` 和升级命令，以退出码 3 退出，而不是反复重试一个不可能成功的连接。如果已安装的 neonize 比固定的版本旧，`check` 会指出来；co 升级之后，在自己 venv 里运行的监听程序就会是这种情况。会话文件可以沿用：0.10.0 的监听程序能打开在 0.4.3 下关联的会话，不用重新扫码。

## 环境变量

| 变量 | 默认值 | 作用 |
| --- | --- | --- |
| `WHATSAPP_SESSION` | `~/.co/inbox/whatsapp/session.db` | 关联设备的保存位置 |
| `CO_INBOX_HOME` | `~/.co/inbox` | 移动整个收件箱根目录，包括其中的所有平台 |

## 预览版（1.9.9a12）

以下功能只在预览版中提供（已核对 1.9.9a12），稳定版 1.9.8.post1 没有这些功能。请把预览版安装在单独的 Python 环境中。

```bash
pip install --pre 'connectonion[whatsapp]'
co --version
```

### 按群名发送

`co whatsapp group ls` 会通过监听程序询问 WhatsApp，这个账号在哪些群里，并打印每个群的聊天 ID、成员数和名称。没有列出的群，就是账号不在的群，也就不能往那里发：账号是以关联设备的身份发送的，所以必须是群成员。

```bash
co whatsapp group ls --search acme
co whatsapp group ls --json
co whatsapp send "Acme onboarding" "Files attached below"
```

`send` 会先按已保存的联系人、聊天 ID 和电话号码来找，然后才按群名。名称完全一致（不区分大小写）的优先；否则，就用唯一一个名称里包含这段文字的群。如果有多个群匹配，就什么都不发，并列出候选，因为发错群的消息收不回来。这时请使用聊天 ID。

### 在群里 @ 某人

`--mention` 会让 WhatsApp 通知某个人，和在手机上输入 `@` 后点选名字一样。可以写带国家/地区代码的电话号码、聊天 ID 或已保存的联系人名称，每个人写一次：

```bash
co whatsapp send "Acme onboarding" "Can you check the invoice?" --mention 61411111111
co whatsapp reply 3EB0C4A1 "Done" --mention Priya --mention 61422222222
```

WhatsApp 只会通知消息提及列表里的人。如果在文字里把电话号码写成 `@61411111111`，会替你加进列表，但直接写的联系人名称或 LID 不会；`--mention` 三种都会加进去。如果文字里还没有出现某个人，会在开头加上 `@<number>`，这样群里的其他人就能看出消息是给谁的。提及目前只能和文字一起用，还不能和图片或文件一起用；同一条消息里也不能同时提及一个号码和一个 LID。其他收件箱会拒绝 `--mention`，什么都不发送。监听程序必须是 1.9.9a1 或更新版本；更旧的会在发送任何内容之前被拒绝。

### 语音消息转文字

语音消息以 `kind: "audio"` 到达，没有文字，所以智能体无从回答。启动监听程序时加上 `--transcribe`，每条语音消息到达时都会转成文字：转写结果放在 `text` 里，并带有 `transcribed: true`，然后消息才进入队列，这样处理程序就能像读打字的消息一样读它。这个功能默认关闭，因为每条语音消息都要调用模型，会消耗额度。转写失败时，记录保持原样，并加上 `media.transcript_error`，`.ogg` 文件也仍然在那里。经过 `listen --restart` 和自动升级，这个参数都会保留。

```bash
co whatsapp listen --transcribe
```

### 下载大文件

**大文件**。监听程序不会在到达时下载超过 64 MB 的文件，免得收件箱把所在的磁盘占满。这样的记录会写明 `{"media":{"skipped":"too large to fetch on arrival","size":…,"next":"co whatsapp download <id>"}}`，并保留它的密钥。`co whatsapp download` 会直接写入磁盘，不会把整个文件放进内存，所以最大到 WhatsApp 上限 2 GB 的文档（大家就是这样发送未压缩视频的）也能取回；`--max-size 500M` 可以设一个更低的上限。超过 100 MB 的文件，每 100 MB 打印一次进度；如果有任何检查没通过，不会留下不完整的文件（#3079）。

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./video --max-size 2G
```

### 处理消息但不回复

加上 `--no-reply` 后，程序输出只显示在终端里。不加这个选项，或者使用稳定版时，输出会直接作为 WhatsApp 回复发出。

```bash
co whatsapp consume --once --no-reply -- cat
```

## 常见问题

### WhatsApp 有命令行工具吗？

有。安装 `connectonion[whatsapp]` 后，可以用 `co whatsapp` 在终端发送、接收和回复消息。如果需要通过官方支持的渠道给客户发消息，请使用 Meta 的 WhatsApp Cloud API。

### Claude Code 或 Codex 能用这个命令行工具吗？

能，两者都可以在终端运行 `co whatsapp`。参见 [Claude Code 与 WhatsApp](/guides/claude-code-whatsapp)（英文）、[Codex 与 WhatsApp](/zh/guides/codex-whatsapp) 和[将 AI 智能体连接到 WhatsApp](/zh/guides/ai-agent-whatsapp)。这不需要 MCP 服务器，两者的区别见 [CLI 与 MCP 对比](/zh/guides/cli-vs-mcp)。

### 可以在 Linux 或 Mac 命令行发送 WhatsApp 消息吗？

可以。安装 WhatsApp 附加组件和 libmagic，关联一次号码，然后运行 `co whatsapp send +61412345678 "The backup finished"`，号码要带国家或地区代码。详见[发送指南](/zh/guides/send-whatsapp-message-command-line)。

### 会不会被封号？

会。WhatsApp 的条款不涵盖这个非官方客户端，Meta 会封禁自动化使用普通账号的号码。请只使用专用号码。

### 支持群组吗？

支持。把关联的号码拉进群，用 `co whatsapp chats` 找到以 `@g.us` 结尾的群组 ID，再向这个 ID 发送。[预览版（1.9.9a12）](#preview-199a12)还支持按群名发送。

## 核对情况

本文命令已在 Linux 上对照稳定版 1.9.8.post1 和预览版 1.9.9a12 的 `--help` 核对。此次修订没有关联 WhatsApp 账号，也没有发送消息。

## 让 AI 智能体处理消息

先让智能体拟一条回复，核对聊天对象和内容后再让它发送。

- [AI × WhatsApp](/zh/guides/ai-agent-whatsapp)
- [Codex × WhatsApp](/zh/guides/codex-whatsapp)
- [Hermes Agent × WhatsApp](/zh/guides/hermes-agent-whatsapp)
- [OpenCode × WhatsApp](/zh/guides/opencode-whatsapp)
