---
title: "Mac 微信 CLI：读取和搜索聊天记录（co wechat） | ConnectOnion"
description: "只读的 Mac 微信命令行工具。在终端里列出最近的聊天、读取某个聊天、搜索消息、查找联系人。它不能发送消息。"
heading: "微信 CLI（`co wechat`）"
source: "c4084c054d56"
anchors: ["quick-start","commands","before-you-capture-keys","privacy","missing-messages"]
---

在终端里读取你自己 Mac 微信的聊天：列出最近的聊天，读取其中一个，跨聊天搜索，以及查找联系人。它是只读的，不能发送、回复或删除，而且只能在 macOS 上使用。

第一次使用，想看配合 Claude Code 或 Codex 的完整步骤，见[用 Claude Code 或 Codex 读取和总结微信聊天记录](/guides/claude-code-wechat)（[中文](/zh/guides/claude-code-wechat)）。

## 快速开始

```bash
co wechat doctor           # what is missing: macOS, folder access, saved keys
co wechat key capture      # once, and again when WeChat adds databases
co wechat                  # recent chats, numbered
co wechat read 1 --limit 50
co wechat search invoice
```

列表里的编号 15 分钟内有效。也可以直接用聊天的名称。

## 命令

| 命令 | 作用 |
| --- | --- |
| `co wechat [--limit N]` | 列出最近的聊天，默认 20 个 |
| `co wechat read WHO [--limit N]` | 显示某个聊天最近的消息，最早的在前 |
| `co wechat search WORDS [--limit N]` | 跨聊天查找文字消息，最新的在前 |
| `co wechat contacts [--friends] [--search TEXT] [--json]` | 统计和查找联系人 |
| `co wechat doctor` | 检查能否读取聊天，并指出缺少哪一步 |
| `co wechat key` | 显示保存了多少个数据库密钥 |
| `co wechat key capture` | 保存每个数据库的密钥；会退出并重新打开微信 |
| `co wechat tables [--json]` | 列出每个数据库、它的表和行数 |
| `co wechat export --db FILE --table NAME [--format json\|md] [--out FILE]` | 把一张表导出为 JSON 或 Markdown |
| `co wechat decrypt [--out DIR]` | 写出每个数据库的明文副本 |

## 取密钥之前

微信给每个数据库都单独加了密。`co wechat key capture` 会先征求你同意，然后退出微信，在苹果自带的调试器里打开一个重新签名的临时副本。你用手机登录这个副本。密钥保存到 `~/.co/wechat/keys.json`，只有你能读取，副本随后删除。

腾讯不支持这样做，它的条款也可能不允许。请自行决定，是否愿意让你的账号承担这个风险。

## 隐私

- 微信自己的文件从不改动。
- `decrypt` 会把你的全部聊天记录以未加密的形式写出来。用完请删除这些副本。
- 当 AI 智能体运行这些命令时，它读到的文字会发送给那个智能体所用的模型。

## 消息不全

聊天列表的最后一行会写明一共有多少个数据库、其中多少个有密钥能打开。没有密钥的数据库会在那里列出名称。从手机迁移聊天记录会产生新的数据库，所以迁移之后请再运行一次 `co wechat key capture`。
