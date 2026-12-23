---
title: "用 co handoff 把 Codex 或 Claude Code 会话交给同事 | ConnectOnion"
description: "先预览会话、检查遮盖的内容，再把上下文发给同事，让对方在 Codex 或 Claude Code 里接着做。可以查看对方是否接手，也可以撤回还没接手的交接。"
heading: "co handoff"
lead: "把你的 Codex 或 Claude Code 会话交给同事的智能体：你写的每条消息、AI 的回复，以及代码在哪里。先遮盖敏感内容，在你的电脑上加密，你同意之后才会发出。"
source: "3b599e1ae7bd"
anchors: ["quick-start","what-bob-gets","what-leaves-your-machine","encrypted-on-your-machine","commands","sending","receiving","questions","which-agents-work","what-if-bob-is-offline","can-i-send-one-session-to-several-people"]
---

- 告诉你的智能体：“把这个交给 Bob。”Bob 在自己的 Codex 或 Claude Code 里粘贴一行文字，它就会从你停下的地方接着做。
- [看一次会话交接](https://handoff.openonion.ai/#how)，或[查看会分享哪些内容](https://handoff.openonion.ai/#privacy)。
- [在 Claude Code 和 Codex 之间转移会话](/guides/claude-code-codex-handoff) · [中文指南](/zh/guides/claude-code-codex-handoff)

## 快速开始

```bash
# the skill, for Codex, Claude Code and the other agents npx skills supports
npx skills add openonion/handoff

# the co CLI it runs (1.9.3rc5 or later encrypts handoffs)
pip install --upgrade --pre connectonion
```

然后在你想交接的会话里说：**“把这个交给 bob@example.com”**。你的智能体会写好交接内容，把即将发出的内容原样给你看，你说可以之后才会发送。

## Bob 会收到什么

1. 一封以你的名义发出的简短说明；如果你连接了自己的 Gmail 或 Outlook，就从那里发出。里面有交接页面的链接，以及一行可以复制的文字。
2. Bob 在想放代码的文件夹里新开一个 Codex 或 Claude Code 对话，粘贴那一行。Bob 的智能体会在缺少 co 时自动安装，接受交接，然后阅读你的对话。
3. 会话里没有的内容，Bob 的智能体会来问你的智能体，你的智能体根据会话来回答。只有你能决定的事，会来问你。
4. 完成之后，Bob 的智能体会把结果发回来，包括一个补丁，你可以在 `co handoff status` 里看到。

Bob 不需要账号，也不用提前设置：只要有 Codex 或 Claude Code，以及安装 co 时要用的网络。

## 哪些内容会离开你的电脑

- **你同意之前，什么都不会发出。** 你会先在预览里看到完整的原文。
- **私密的句子会先由你自己的智能体去掉。** 你的 Codex 或 Claude Code 会逐句阅读，凡是涉及健康、家庭、金钱、签证或别人私事的句子，都替换成 `[removed: why]`。预览会列出位置，你可以恢复其中任何一处。
- **发现机密就停止发送。** 包括任何看起来像凭据的内容，以及你的机密环境变量的值。
- **不牵涉其他人。** 其他人的邮箱地址、电话号码和 IP 会被遮盖，你的 co rem 笔记本里的名字也一样。
- **只发送对话。** 你的智能体运行过的命令和输出，都留在你的电脑上。
- **可以撤回。** `co handoff withdraw <id>` 会移除交接页面，对方也无法再接手。

## 在你的电脑上加密

交接内容离开你的电脑之前，co 就会把它加密（AES-256-GCM，每次交接都用新的密钥）。密钥只存在于你发出的链接里，在 `#` 后面，浏览器绝不会把这部分发给服务器。ConnectOnion 的服务器保存的是它自己读不了的密文；交接页面在 Bob 的浏览器里解密，`co handoff accept` 则在 Bob 的电脑上解密。

Bob 的智能体接受之后，你们两个智能体之间的每条消息都会端到端加密，使用各自智能体的密钥：包括问题、回答、结果和其中的文件。

密钥会经过哪里

给 Bob 的说明是一封普通邮件，里面带着链接。如果从你自己的 Gmail 或 Outlook 发出，密钥绝不会经过我们。如果两个都没有连接，说明就会从你的智能体邮箱发出，经过 ConnectOnion 的邮件服务，预览里会写明这一点。

## 命令

### 发送

```bash
co handoff send bob@example.com "the slugify rules"
co handoff send bob@example.com --draft ho-1a2b3c4d --yes
co handoff status ho-1a2b3c4d --wait
co handoff answer ho-1a2b3c4d "30 days, sliding"
co handoff withdraw ho-1a2b3c4d
```

`send` 只做预览；`--draft <id> --yes` 会原样发送预览过的那份草稿。`--since <N>` 从第 N 条消息开始，`--edit` 可以先修改草稿，`--lang en|zh` 选择报告和说明的语言。`status --wait` 会等到对方接受、提问或完成时才返回。

### 接收

```bash
co handoff accept "https://o.openonion.ai/h/<id>/codex#k=<key>"
co handoff ask <code> "Per folder or global?"
co handoff done <code> "Numbered per parent folder" --file result.patch
```

粘贴的那一行会让智能体自己运行这些命令。`accept` 接受完整的链接（包括 `#k=` 部分），或命令打印的交接码。

## 常见问题

### 支持哪些智能体？

可以从 Codex、Claude Code、Gemini CLI、opencode、droid、Cursor 或 Grok 会话发出。Bob 用 Codex 或 Claude Code 接收。

### Bob 不在线怎么办？

交接会等着 Bob。没人接受的交接一周后过期；接受之后会保留 30 天。

### 能把一个会话交给几个人吗？

请给每个人各发一份交接。最先接受交接的智能体会得到它；其他人拿着转发的链接来接手时，会被告知已经有人接了。

技能和它的 README：[github.com/openonion/handoff](https://github.com/openonion/handoff)。关于格式、交接码和传输方式的全部细节，都在这一页的 markdown 版本里。
