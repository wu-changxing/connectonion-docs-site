---
title: "ConnectOnion 怎么用：安装并运行第一条 co 命令 | ConnectOnion"
description: "安装 Python 包，运行 co init，让你的 AI 智能体连接 Gmail、浏览器或聊天应用，并在终端里检查设置。"
heading: "快速开始"
lead: "先查看运行环境，连接 Outlook 和 Gmail，再用同一套 co 命令处理邮件、浏览器、文件和聊天。"
source: "af89a1b5b962"
anchors: ["install","give-your-agent-an-identity","inspect-and-choose-your-environment","send-and-read-email","connect-gmail","connect-outlook","the-aha-moment-work-across-environments","drive-a-browser","chat-apps","use-it-from-claude-code-and-codex","chat-with-your-agent","find-other-commands","next"]
---

这里的每一步都是在终端运行的 `co` 命令。先看清智能体用的是哪个环境，再连接 Outlook、Gmail、浏览器或别的服务，然后运行对应的命令。不用写 Python，也不需要 API key。文中的输出就是 CLI 实际打印的内容，只是地址做了缩短。

## 1. 安装

```bash
pip install connectonion
```

需要 Python 3.11 或更新版本。装好后就有了 `co` 命令。

## 2. 给智能体一个身份

```bash
co init
```

```text
🚀 Welcome to ConnectOnion!
✨ Setting up global configuration...
  ✓ Generated master keypair
  ✓ Your address: 0xcbef...3318
  ✓ Created ~/.co/keys.env
✓ Saved to ~/.co/keys.env
✓ Authenticated (Balance: $5.00)
✓ Global configuration: ~/.co/keys.env
```

这一条命令会给你的智能体三样东西：

- 一对密钥和一个 `0x` 地址，在任何地方都代表它的身份
- 一个 OpenOnion 账号，附带 **$5 额度**，可以用托管模型，所以一开始不需要 OpenAI、Anthropic 或 Google 的 key
- 它自己的邮箱，地址是 `0x…@mail.openonion.ai`

用 `co status` 查看全部信息：

```text
│ Agent Address:
│ 0xcbef…3318
│ Email: 0xcbef…@mail.openonion.ai
│ Balance: $5.0000
```

`co status` 还会列出它能看到的每个凭据（OpenAI、Anthropic、Gemini、Telegram、Discord……），但不会显示具体的值。

## 3. 查看并选择环境

```bash
co env                      # values hidden, with their source
co env path                 # the selected settings file
```

默认情况下，命令使用全局的 `~/.co/keys.env`，哪怕你正在某个项目目录里。`co init ./` 会把 ConnectOnion 加到当前项目，但**不会**让之后的 CLI 命令自动使用这个项目的 `.env`。要用那个文件，请在每条命令前加上 `--env-file`：

```bash
co init ./
co --env-file ./.env env
co --env-file ./.env outlook
```

选中的文件会完全取代全局文件，缺少的值不会再去全局设置里找。`co env` 默认隐藏具体的值。普通设置用 `co env set KEY VALUE`，但 Google 和 Microsoft 请用 `co auth` 连接，这样它们的令牌记录才会放在一起。不要把显示出来的值或 `co env get` 的输出放进共享日志。→ [co env](/cli/env) · [选择环境](/cli/environment)

## 4. 收发邮件

```bash
co email inbox
```

```text
Inbox: no emails
Send one: co email send <to> "<subject>" "<body>"
```

```bash
co email send you@example.com "Hello" "Sent by my agent."
```

邮箱由 OpenOnion 托管，所以不需要邮件服务商，也不用设置 DNS 记录。→ [co email](/cli/email)

## 5. 连接 Gmail

```bash
co auth google
```

```text
Opening Google consent. Credentials will be saved only on this computer.
Google connected. Actual granted scopes saved locally. Next: co status
```

授权走的是 OpenOnion 的 Google 应用，所以你不用创建 Google Cloud 项目，也不用设置授权页面。凭据用你的 CLI 生成的一次性密钥加密后传回。然后：

```bash
co gmail inbox                 # recent mail, numbered, with a listing ID
co gmail read 1 --listing <id> # one email's full body
co gmail reply 1 "Thanks, on it." --listing <id>
co gcalendar today             # today's events
co gdrive list                 # recent Drive files
```

→ [co gmail](/cli/gmail) · [co gcalendar](/cli/gcalendar) · [co gdrive](/cli/gdrive)

## 6. 连接 Outlook

```bash
co auth microsoft                  # once, opens Microsoft consent
co outlook                         # recent inbox, numbered with a listing ID
co outlook read 1 --listing <id>   # use the ID printed by your own inbox
co outlook calendar today          # today's calendar
```

阅读邮件不会把它标成已读，除非加上 `--mark-read`。Outlook 也有单独的发送、回复和联系人命令。如果某个项目要用另一个账号，授权和之后的每次操作都要加上同样的选择参数：

```bash
co --env-file ./.env auth microsoft
co --env-file ./.env outlook
```

→ [co outlook](/cli/outlook)

## 真正的亮点：跨环境完成一件事

连好需要的服务之后，想象一下你对编程智能体说：“从我的 Telegram 机器人读一下背景，查官方文档，让同事的智能体跑一项允许的检查，然后把总结发邮件给我。”你看到的命令会是 `co telegram receive`、`co search` 和 `co fetch`、`co call`，最后是写明收件人的 `co email send`。 搜索这一步见[面向 AI 智能体的网页搜索 CLI](/cli/search)。

![经过验证的 co search 预览，用 GitHub 和官网资料回答 ConnectOnion 是什么](https://www.connectonion.com/aha-search.gif)

这个 GIF **只展示一次经过验证的、只读的 `co search ConnectOnion` 回答**，不是完整流程。你配置的搜索引擎可能会消耗账号额度；`co search` 在 **1.8.9 预览版**里。Telegram 的 `receive` 还是实验功能，只能读到发给你自己机器人的消息。远程智能体必须能连上，并且允许你请求的命令；要用那个智能体的 Codex，还需要对方装好 Codex、完成登录并给予许可。发邮件是单独的操作，需要另外授权。录制这个 GIF 时，没有用到任何 Telegram 消息、远程智能体或邮件。

## 7. 操作浏览器

```bash
co browser go_to https://example.com
co browser get_text
co browser "find the pricing page and summarise the plans"
```

`co browser` 会让一个真实的浏览器一直开着，所以你手动登录一次（包括 2FA），之后的每条命令都能沿用。`co browser help` 会列出全部功能。→ [co browser](/cli/browser-command)

## 8. 聊天应用

```bash
co whatsapp listen             # scan the QR once; every message becomes a file
co whatsapp receive            # the next message, as one JSON line
co telegram send <chat> "Deploy finished."
```

飞书、Lark 和 Discord 用的是同一套子命令（`listen`、`receive`、`send`、`reply`）。短信用 `co sms pair`。→ [co whatsapp](/cli/whatsapp) · [co telegram](/cli/telegram) · [co discord](/cli/discord) · [co feishu](/cli/feishu) · [co sms](/cli/sms)

## 9. 在 Claude Code 和 Codex 里使用

```bash
co skills link
```

```text
            Linking 30 bundled skill(s)
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━┓
┃ Skill                          ┃ claude ┃ codex  ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━┩
│ agent-identity                 │ linked │ linked │
│ co-browser                     │ linked │ linked │
│ co-google                      │ linked │ linked │
│ co-inbox                       │ linked │ linked │
│ …                              │        │        │
Next: What is linked now:  co skills list
```

上面全是 shell 命令，所以编程智能体只需要自己的 shell 和这些技能。对 Claude Code 或 Codex 说“看一下我的 Gmail”，它就能自己运行 `co gmail inbox`。→ [co skills](/cli/skills)

## 10. 和你的智能体对话

```bash
co ai
```

`co ai` 会启动 ConnectOnion 的 AI 编程智能体，并打印一个 `chat.openonion.ai` 链接。在浏览器里打开，或者发给别人，对方什么都不用装。`co ai "summarise my unread mail"` 运行一条提示词后就退出。→ [co ai](/cli/ai)

## 11. 查找其他命令

```bash
co commands                    # every command and subcommand, one per line
co <command> --help            # the reference for any of them
co doctor                      # if something is off
```

你会看到记忆（`co wiki`）、自己的服务器（`co deploy --to`、`co server ssh`）、定时任务（`co schedule`）、远程智能体（`co call`）等等。→ [全部 co 命令](/cli)

## 接下来

- **换一个模型**：用 `co env set` 把你自己的 OpenAI、Anthropic 或 Google key 写进 `~/.co/keys.env`；托管的 `co/` 模型仍然可以用。
- **用 Python 写自己的智能体**：同样的能力也有 Python 工具版：先运行 `co create my-agent`，再看 [Python SDK](/agent)。
