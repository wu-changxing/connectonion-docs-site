---
title: "Telegram CLI：收发和回复消息（co telegram） | ConnectOnion"
description: "使用你自己的机器人的 Telegram CLI。在脚本里发消息，或让 Claude Code、Codex 接收并回复消息。不需要 webhook。"
heading: "Telegram CLI（`co telegram`）"
source: "d0be9b5c17ea"
anchors: ["setup","send-from-the-terminal","use-it-as-an-agent-tool","listen-the-bot-as-a-directory-of-files","upgrades-reach-the-listener"]
---

> **`send` 已经稳定；`listen`、`receive`、`reply`、`done` 和 `consume` 是实验功能**，只用模拟环境测试过，还没有用真实的机器人测试。编辑、删除和表情回应还没有实现，运行时会如实说明。

用你自己的机器人，在终端或智能体里发送纯文本 Telegram 消息，并把别人发给它的消息接收成一个由文件组成的目录。它直接调用 Telegram，不消耗 OpenOnion 额度，也不使用 OpenOnion 凭据。

## 设置

1. 在 Telegram 里给 [@BotFather](https://t.me/BotFather) 发消息，创建一个机器人。
2. 把机器人令牌写进全局凭据文件：

   ```dotenv
   # ~/.co/keys.env
   TELEGRAM_BOT_TOKEN=123456789:your-token
   ```
3. 和机器人开始聊天，把它加进目标群组，或让它成为目标频道的管理员。如果机器人在那里没有发言权限，Telegram 会拒绝消息。

令牌是机密信息。`co status` 和 `co keys` 会显示有没有找到它，默认隐藏具体的值。只有在确实需要完整凭据时，才在私人终端里使用它们的 `--reveal` 选项。

## 在终端里发送

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram send @my_channel "Version 1.7 is ready for review"
```

第一个参数是数字形式的聊天 ID，或频道用户名。群组和频道的 ID 以 `-` 开头（`-100123`），会被当作 ID，而不是选项。没有设置令牌时，命令以退出码 3 退出；Telegram 拒绝时以退出码 1 退出，并显示 Telegram 给出的原因和 `Next: co telegram check`，这样脚本就能判断消息有没有被接受。

## 作为智能体的工具使用

```python
from connectonion import Agent, send_telegram

agent = Agent("operator", tools=[send_telegram])
agent.input("Tell @my_channel that the deployment needs review")
```

或者直接调用：

```python
from connectonion import send_telegram

result = send_telegram("@my_channel", "Deployment complete")
if not result["success"]:
    print(result["error"])
```

消息以纯文本发送，没有启用 HTML 或 Markdown 解析模式。

## 监听：把机器人变成由文件组成的目录

同一个机器人也能接收消息。`co telegram listen` 用同一个令牌长轮询 Telegram 的 `getUpdates`，把每条消息写进 `~/.co/inbox/telegram/`：在 `received.jsonl`（日志，绝不删除）里写一行，在 `new/`（队列）里写一个文件。任何能读文件的程序都能回复。子命令和 [`co feishu`](feishu.md) 一样，上面的 `send` 则完全没变：

```bash
co telegram check                  # token, listener, connection, unread count
co telegram listen                 # hold the long poll, write the directory; Ctrl-C stops
co telegram receive                # block for the next message, take it, print one JSON line
echo "on it" | co telegram reply -100123.55   # quotes the message it answers, in its chat
co telegram done -100123.55        # took it, decided not to answer
co telegram consume -- claude -p   # one command per message, stdout is the reply
co telegram ls                     # what is waiting
co telegram chats                  # which conversations exist
co telegram log -f                 # everything, as it arrives
```

```json
{"id":"-100123.55","chat":"-100123","thread":null,"sender":"4242","sender_name":"Ellis Yew",
 "text":"@OpsBot look at the deploy","kind":"text","quoted":null,"mentioned":true,
 "at":"2026-09-02T10:31:07Z"}
```

- **ID 的格式是 `<chat>.<message_id>`。** Telegram 在每个聊天里各自给消息编号，如果只写 `55`，第二个群组里的同号消息就会被当成第一个群组的重复消息丢掉。`reply` 会把这个 ID 解析回 Telegram 需要的引用格式。
- **`thread`** 是论坛话题；群组没有话题时为 `null`。
- **`mentioned`** 在私聊里为 true；在群组里，消息 @ 了机器人的用户名、是 `/command@YourBot`，或回复了机器人自己的消息时为 true。隐私模式打开时（BotFather 的默认设置），群组本来也只会把命令、@提及和对机器人的回复传给它；如果想让它看到所有消息，请用 `/setprivacy` 关闭隐私模式，再把机器人重新加进群组。
- **`kind`** 是 `text`，或 Telegram 对收到内容的叫法：`photo`、`voice`、`document`、`sticker`……文字是附带的说明；没有说明时则是 `[photo]`。文件本身目前还不会下载。

如果没有监听程序在运行，`receive` 和 `consume` 会启动一个。令牌已撤销或写错时，监听程序会在一秒内被拒绝，这两条命令会说明原因并以退出码 3 退出，不会白等永远到不了的消息。轮询偏移量只存在内存里，这是有意的设计：Telegram 会把未确认的更新保留一天，所以停了一小时的监听程序能补上漏掉的消息，而收件箱会丢弃已经记录过的内容。如果监听程序停了超过一天，中间到达的消息就错过了，因为 Telegram 那边也已经没有了。

有两种故障会让监听程序以退出码 3 退出，而不是重试，因为重启解决不了：令牌已被撤销（Telegram 返回 401），或者另有程序在读取这个机器人的更新（409，例如用同一个令牌运行的另一个 `co telegram listen`，或机器人上设置了 webhook）。Telegram 把每条更新只交给一个读取者，所以两个监听程序各自只会随机看到一半对话。

保留 `co telegram edit`、`delete` 和 `react`，是为了让子命令和其他平台一致；它们会先检查是否支持，再要求凭据，并以退出码 `1` 退出，显示 `co telegram <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co telegram send`。

## 升级后监听程序会跟上

正在运行的监听程序一直使用启动时的代码，所以升级之后，它会等没有消息正在发送时原地重启；两个版本不一致期间，`check` 会同时列出它们。在有版本记录功能之前启动的监听程序做不到这一点，请用一条命令替换它：

```bash
co telegram listen --restart     # stop the running listener, start a background one on the installed code
```

所有平台的细节都一样，见 [WhatsApp：升级后监听程序会跟上](whatsapp.md#upgrades-reach-the-listener)。

想让你自己的智能体来回复，就在 `~/.co/host.yaml` 的 `listen:` 下以 `telegram` 列出这个渠道，再运行 `co ai`，和飞书的做法完全一样。
