---
title: "全部 co 命令：智能体的 CLI 工具集 | ConnectOnion"
description: "全部 42 条 co 命令和子命令，由 co commands 生成：Gmail、Outlook、WhatsApp、Telegram、Discord、真实浏览器、云端硬盘、SSH 连接你的服务器、Claude Code 等。"
heading: "全部 co 命令"
source: "8fb4a8d2405b"
anchors: ["identity-amp-account","mail-amp-calendar","chat-apps","browser-amp-network","files-amp-media","coding-agents-amp-memory","build-amp-test","run-amp-ship"]
---

ConnectOnion 是智能体的 CLI 工具集：42 条顶层命令，统一以 `co` 开头。这一页根据 1.8.8 上 `co commands` 的输出生成，说明一栏译自原文。在终端运行 `co commands` 可以看到同一份清单，在任意命令后面加 `--help` 可以看它的帮助。

若要从脚本或智能体搜索网页、或把页面读成 Markdown，请用[面向 AI 智能体的网页搜索 CLI](/cli/search)。

```bash
pip install connectonion
co init          # your agent's keypair and 0x address
co auth          # sign in; $5 of model credit, no API key
co commands      # this page, in your terminal
```

## 身份与账号

| 命令 | 作用 | 子命令 |
| --- | --- | --- |
| [`co init`](/cli/init) | 初始化全局的 ~/.co/keys.env；用于项目时运行 co init ./。 | — |
| [`co setup`](/cli/setup) | 设置全局的 ~/.co/：身份、agent.json 和技能库。 | — |
| [`co auth`](/cli/auth) | 登录 OpenOnion（login、status、logout），或连接一个服务。 | login · status · logout · google · microsoft · feishu · lark |
| `co keys` | 显示智能体的密钥和凭据。 | — |
| [`co env`](/cli/env) | 查看、设置和删除所选 env 文件里的配置（没给 --env-file 时用全局的 ~/.co/keys.env）。 | show · path · get · set · rotate · unset |
| `co status` | 检查凭据来源、账号状态和部署。 | — |
| `co trust` | 管理信任名单（联系人、白名单、黑名单、管理员） | list · level · add · remove · block · unblock · admin |
| `co transfer` | 把额度转给另一个智能体地址（不可撤销，会先确认），或列出转账记录。 | — |
| `co doctor` | 诊断安装问题。 | — |
| `co commands` | 列出所有命令和子命令，每行一条，附说明。 | — |
| `co reset` | 重置账号（破坏性操作）。 | — |

## 邮件与日历

| 命令 | 作用 | 子命令 |
| --- | --- | --- |
| [`co email`](/cli/email) | 用智能体自己的地址收发邮件 | send · inbox · read · addresses · default · name · share · unshare · upgrade · sent |
| [`co gmail`](/cli/gmail) | 用你的 Gmail 账号收发邮件。 | inbox · read · reply · send · sent · search · mark · archive · star · attachments · download · unanswered · draft · label |
| [`co outlook`](/cli/outlook) | 你的 Outlook 账号：邮件、定时发送、联系人和日历。 | send · inbox · read · download · reply · scheduled · cancel · sent · search · contact · calendar |
| [`co onenote`](/cli/onenote) | 按编号列出笔记本和页面；读取或新建页面。 | ls · pages · read · create |
| [`co gcalendar`](/cli/gcalendar) | Google 日历的日程和 Meet 链接。 | list · today · read · meetings · free · create · meet · update · delete |

## 聊天应用

| 命令 | 作用 | 子命令 |
| --- | --- | --- |
| [`co whatsapp`](/cli/whatsapp) | 把 WhatsApp 当收件箱用：监听、接收、发送、回复。 | listen · receive · send · reply · edit · delete · react · done · check · ls · chats · log · consume · group |
| [`co telegram`](/cli/telegram) | Telegram 机器人：发送，另有实验性的监听、接收和回复。 | send · listen · receive · reply · done · check · ls · chats · log · consume |
| [`co discord`](/cli/discord) | 实验性：把 Discord 机器人当收件箱用：监听、接收、发送、回复。 | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co feishu`](/cli/feishu) | 把飞书机器人当收件箱用：监听、接收、发送、回复。 | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co lark`](/cli/feishu) | 把 Lark（国际版飞书）机器人当收件箱用：监听、接收、发送、回复。 | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co sms`](/cli/sms) | 配对一部手机，读取智能体的加密短信收件箱 | pair · inbox · devices |

## 浏览器与网络

| 命令 | 作用 | 子命令 |
| --- | --- | --- |
| [`co browser`](/cli/browser-command) | 操作一个持续运行的浏览器。 | do · tab · network · cookies · status · close · config · help |
| `co remote-browser` | 通过 OIP 管理远程智能体上与所有者绑定的浏览器会话。 | config · start · status · sessions · stop · diagnose |
| [`co proxy`](/cli/proxy) | 把这台电脑的网络连接共享给获得授权的智能体。 | share · status · stop · diagnose |
| [`co call`](/cli/call) | 在远程智能体上运行一条命令并打印结果（不经过 LLM）。 | — |

## 文件与媒体

| 命令 | 作用 | 子命令 |
| --- | --- | --- |
| [`co gdrive`](/cli/gdrive) | 列出、搜索、下载和上传 Google 云端硬盘文件。 | list · search · info · get · put · rm |
| [`co syno`](/cli/synology) | 连接群晖 NAS，查看状态，管理日常文件。 | login · logout · status · ls · info · search · download · upload · mkdir · copy · move · get · put · shares · nas · network · storage · service · share |
| [`co youtube`](/cli/youtube) | 用你保存的 Google 登录调用 YouTube Data API。 | channel · list · video · put · update |
| [`co tiktok`](/cli/tiktok) | 实验性：TikTok 发布计划和只读的就绪检查。不会上传任何内容。 | post · inspect |

## 编程智能体与记忆

| 命令 | 作用 | 子命令 |
| --- | --- | --- |
| `co claude` | 实验性：通过 ConnectOnion 会话连接器运行 Claude Code。 | run |
| [`co skills`](/cli/skills) | 发现、复制、列出和链接现有的 SKILL.md 文件；不负责编写或测评。 | discover · copy · manifest · list · link |
| [`co sub`](/cli/sub) | 关注公开的技能：co sub sync <0xaddress> 同步一次；co sub 刷新所有已保存的发布者 | sync · list · remove |
| `co announce` | 把 ~/.co/agent.json 和 SKILL.md 正文（publish:true）发布到中继。 | — |
| [`co rem`](/cli/rem) | 实验功能：智能体的记忆，来自你批准的邮件和编程会话。 | init · investigate · open · list · show · search · start · stop · status · sync · logs · doctor · advanced · scan · map-skills · stub · reflect · reflections · propose · review · abstract · capture · sources · config |

## 构建与测试

| 命令 | 作用 | 子命令 |
| --- | --- | --- |
| [`co ai`](/cli/ai) | 启动 AI 编程智能体，或运行一次性提示词。 | — |
| [`co create`](/cli/create) | 新建项目。 | — |
| [`co copy`](/cli/copy) | 复制内置的工具或插件来改造。 | — |
| [`co audit`](/cli/audit) | 一个 CLI 适合给智能体用吗？运行它的 --help 页面并打分：用法、示例、参数是否写进文档、每条子命令能否找到。 | — |
| [`co benchmark`](/cli/benchmark) | 修改技能之前，先写好评测标准。 | list · check |
| [`co eval`](/cli/benchmark) | 用真正的 Agent 跑评测，查看打分报告。 | run · report · legacy |

## 运行与上线

| 命令 | 作用 | 子命令 |
| --- | --- | --- |
| [`co deploy`](/deploy) | 用 --to 部署到你自己的服务器。ConnectOnion Cloud 已停用。 | — |
| [`co server`](/cli/server) | 登记、列出和预检可以部署的服务器 | add · ls · check · new · ssh · fix-key · forget · destroy |
| [`co schedule`](/cli/schedule) | 这个智能体自己的定时工作，来自 .co/schedule.yaml：查看、检查、立即运行某一项、暂停或恢复。 | list · check · run · pause · resume |

没有链接的命令暂时还没有指南，请以它们的 `--help` 为准。
