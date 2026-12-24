---
title: "MCP CLI：在终端里调用 MCP 服务器的工具（co mcp） | ConnectOnion"
description: "实验性的 MCP CLI。在任意 shell 里列出并调用你在 Codex 里已有的 MCP 服务器，不用再登录一次，也不消耗模型调用。"
heading: "MCP CLI（`co mcp`）"
source: "d15c5c5c90b9"
anchors: ["reading-and-acting","what-it-needs","measured","errors"]
---

> 实验性功能。它基于 Codex 的 app-server 协议，而 Codex 自己也把这个协议标为实验性。

在终端里调用你在 Codex 里已有的 MCP 服务器和账号连接器（Gmail、Google 日历、GitHub、Vercel，以及你自己的服务器），不用再登录一次，也不消耗模型调用。所有凭据都由 Codex 保管；co 会启动 `codex app-server`，打开一个用完就丢、绝不会进入 Codex 历史的会话，让它运行一个工具。

```bash
co mcp ls                                   # servers, tool counts, auth state
co mcp tools codex_apps                     # one line per tool; read-only ones are marked
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

`codex_apps` 是你在 Codex 或 ChatGPT 里启用的连接器背后的服务器。用 `codex mcp add` 添加的服务器，会以它自己的名称出现。

## 读取与操作

每个工具都会说明自己是不是只读（`readOnlyHint`）。只读工具会立即运行，把它自己的数据以 JSON 原样打印。其他工具，例如发送邮件、新建 issue、删除消息，会先打印它将要做什么，加上 `--yes` 才会运行：

```bash
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}' --yes
```

## 需要什么

- PATH 里有 `codex`，并且已经登录（`codex login`）。连接器在 Codex 或 ChatGPT 里启用；co 不会添加连接器，也不会替你登录。
- 不需要 Claude Code 的任何东西。它的 claude.ai 连接器（Gmail、云端硬盘、日历）只能通过一轮 Claude 对话来访问（`claude -p --allowedTools mcp__claude_ai_Gmail__search_threads …`），这会消耗一次模型调用；co mcp 不会调用它们。

## 实测数据

2026-10-11 在一台 Mac 上测试（codex-cli 0.162.1）：`codex_apps` 列出了 537 个工具，`gmail.get_profile` 用 3.2 秒返回，`gmail.search_emails` 用 1.3 秒返回，结果里带有消息 ID 和会话 ID。同样的 Gmail 搜索，通过 `claude -p` 使用 Haiku 4.5，用了 12.2 秒，花费 $0.044。

## 错误

| 你看到的 | 怎么做 |
| --- | --- |
| `Codex is not installed` | `npm install -g @openai/codex && codex login` |
| `Codex has no MCP server named X` | `co mcp ls` |
| `X has no tool named Y` | `co mcp tools X` |
| 服务器显示 `notLoggedIn` | `codex mcp login <server>` |
