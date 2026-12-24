---
title: "Canny CLI：用户反馈、投票和更新日志（co canny） | ConnectOnion"
description: "用 Canny CLI 找出票数最多的需求、阅读评论、修改状态、回复用户、撰写更新日志。写入操作先显示预览。"
heading: "Canny CLI（`co canny`）"
source: "e7023aa5cfe3"
anchors: ["set-up","commands","the-five-most-voted-open-requests","mark-a-request-planned-and-tell-its-voters","changelog","a-post-you-can-open-but-no-listing-shows","free-plan","rate-limits","errors","not-built"]
---

读取你的 Canny 看板，找出票数最多的需求，阅读某条需求的评论，把它改为 planned 并通知投票者，回复用户，以及撰写更新日志。`co canny` 直接调用 Canny 的 REST API：没有 MCP 服务器，不用 `npx`，除了 `connectonion` 什么都不用装。

读取不会改动任何内容。`status`、`comment` 和 `changelog create` 只打印预览，加上 `--yes` 才会改动。

## 设置

1. 从 Canny 复制你的私密 API key：**Settings → API**。
2. 加密保存到每个项目都能读到的地方：

   ```bash
   co env set CANNY_API_KEY <key> --secret
   ```
3. 修改状态或发表评论还需要一项设置。Canny 会记录是哪位管理员做的改动，而 API key 说明不了你是谁，所以要把你自己的 Canny 用户 ID 告诉它一次：

   ```bash
   co canny check --email you@example.com     # prints your id and whether you are an admin
   co env set CANNY_USER_ID <id>
   ```

   只有 Canny 管理员能修改状态。读取不需要这项设置。
4. 检查一下：

   ```bash
   co canny check
   ```

   它会打印 key 的来源、工作区（从看板的 URL 读出，因为 API 没有查询公司的端点）、这个 key 能看到的看板，以及以哪位用户的身份操作。

查找 key 的顺序是：你的 shell，所选的 env 文件（`~/.co/keys.env`，或用 `co --env-file` 指定的文件），最后是 `co env set --secret` 写入的加密存储。每条 `co` 命令都用这套查找方式（`connectonion.environment.setting`）。`CANNY_USER_ID` 也这样查找。

## 命令

| 命令 | 作用 | 是否改动 Canny |
| --- | --- | --- |
| `co canny check [--email <address>]` | key、工作区、看板、操作身份；`--email` 查询某位用户的 ID | 否 |
| `co canny boards [--json]` | 每个看板的 ID、帖子数、公开还是私有 | 否 |
| `co canny posts [--board <id or name>] [--status <status>] [--sort newest\|oldest\|score\|statusChanged\|trending] [-n 20] [--json]` | 帖子：ID、票数、状态、看板、创建时间、标题 | 否 |
| `co canny search "<words>" [--board ...] [-n 20] [--json]` | 匹配这些词的帖子，最相关的排在前面 | 否 |
| `co canny post <id> [--json]` | 单个帖子：详情、票数、状态、负责人、预计时间、最新的 20 条评论 | 否 |
| `co canny status <id> <status> [--comment "..."] [--notify] [--yes]` | 修改状态；`--notify` 让 Canny 给不是管理员的投票者发邮件 | 加 `--yes` 时 |
| `co canny comment <id> "<text>" [--internal] [--yes]` | 以你的管理员身份评论；`--internal` 只让团队内部看到（Canny 的 Free 套餐不支持） | 加 `--yes` 时 |
| `co canny changelog [-n 10] [--json]` | 更新日志条目，未发布的排在前面 | 否 |
| `co canny changelog create "<title>" --details <text or -> [--publish] [--yes]` | 新条目；不加 `--publish` 就是草稿；`-` 从 stdin 读取文字 | 加 `--yes` 时 |

`--status` 接受 Canny 的内置状态（`open`、`"under review"`、`planned`、`"in progress"`、`complete`、`closed`）或你团队创建的任何自定义状态，多个状态用逗号分隔。`--sort score` 按票数从多到少排列。票数就是 Canny 的 `score`。

`--json` 打印和文本列表相同的字段，在 stdout 上输出为一个 JSON 对象，并把 `Next:` 行移到 stderr，这样输出仍然可以解析。

## 票数最多的五个未完成需求

```bash
co canny posts --status open --sort score -n 5
```

```
5 posts; more match, raise -n to see them
6a2889c586d7b8843bf4cf05    72 votes  open          Feature Requests  2026-09-30  Dark mode
...
Next: co canny post 6a2889c586d7b8843bf4cf05
```

每一行开头是帖子 ID，`post`、`status` 和 `comment` 都用它。

## 把需求标为 planned 并通知投票者

```bash
co canny status 6a2889c586d7b8843bf4cf05 planned --comment "On the roadmap for October" --notify
```

```
Change "Dark mode" (6a2889c586d7b8843bf4cf05): open -> planned.
Comment: On the roadmap for October
Votes: 72; this emails its non-admin voters
Recorded as Canny user 6a2889c586d7b8843bf4cf07 (CANNY_USER_ID)
Nothing changed: this was a preview.
Next: co canny status 6a2889c586d7b8843bf4cf05 planned --comment 'On the roadmap for October' --notify --yes
```

运行 `Next:` 那一行才会真正改动。如果设置的状态和帖子现有的状态相同，Canny 会接受，但什么都不记录，也不给任何人发邮件；预览会说明这一点。单独的 `co canny comment` 不会给任何人发邮件；要通知投票者，请用 `--notify` 修改状态。

## 更新日志

```bash
co canny changelog -n 5
cat notes.md | co canny changelog create "Dark mode" --details - --yes
```

不加 `--publish`，条目就是草稿。通过这里的 API 创建的条目，Canny 不会发邮件通知订阅者；要发邮件，请在 Canny 的更新日志编辑器里操作。Canny 的 API 没有办法删除条目，所以请仔细看预览。

## 能打开但列表里看不到的帖子

列表（`posts`、`search`）和看板的帖子数来自 Canny 自己的列表，而 Canny 可能会把某个帖子排除在外，但用 ID 仍然能打开它。2026-10-01 在测试账号上见过这种情况：用 `posts/create` 创建了一个文字像测试内容的帖子（"[co canny test] ..."、"Safe to delete."），用 `co canny post <id>` 能打开，也能修改状态和评论，但一小时后仍然没有出现在 `posts/list`、`search` 和看板的帖子数里。用同样方式创建的另一个帖子，文字是普通内容，立刻就列出并计数了。在 Canny 的 API 里，差别体现在 `posts/retrieve`：列出来的帖子有 `idea`（`source: api`）和作者自己的一票（`score: 1`）；被隐藏的那个是 `idea: null` 和 `score: 0`，`ideas/list` 里也没有它。这是 Canny 的行为，不是请求的问题：`co canny` 用的是文档里写明的 `posts/list` 调用。最可能的原因是 Canny 的垃圾内容审核（Autopilot），它会扣下判断为疑似垃圾内容的帖子，等管理员批准；我们还没有在 Canny 后台证实这一点。如果少了你预期会有的帖子，请用 ID 打开它，并到 Canny 后台的收件箱里找一找。

## Free 套餐

Canny 的 Free 套餐没有内部评论。`co canny comment --internal --yes` 会被拒绝，提示 `plan does not support internal comments`；`Next:` 行给出的是去掉 `--internal` 的同一条评论，并且只是预览，因为那样的评论是公开的。

## 请求频率限制

根据套餐不同，Canny 允许每秒 5 到 20 次、每分钟 100 到 600 次、每小时 1,000 到 15,000 次请求，超过后返回带 `Retry-After` 头的 HTTP 429。`co canny` 会等待一次不超过 60 秒的 `Retry-After`，然后再试一次。如果要等更久（按小时计的限制），或再次收到 429，就以退出码 1 退出，并写明秒数和之后要重新运行的命令；任何等待都不超过一分钟，所以智能体不会被卡住一小时。

## 错误

每次失败都以退出码 1 退出，在 stderr 打印原因，并以一行 `Next:` 结尾。

| 退出码 | 打印内容 | 下一步 |
| --- | --- | --- |
| 1 | `CANNY_API_KEY is not set in ~/.co/keys.env` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny rejected the API key (HTTP <code>: ...)` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny records which admin changed a status ...`（没有 `CANNY_USER_ID`） | `co canny check --email you@example.com` |
| 1 | `No Canny board is named "..."` | `co canny boards` |
| 1 | `Canny refused v1/posts/retrieve (HTTP 400): invalid post id` | `co canny posts` |
| 1 | `Canny refused v1/comments/create (HTTP 400): plan does not support internal comments` | 去掉 `--internal` 的同一条评论（公开） |
| 1 | `Canny's rate limit is reached (HTTP 429) ...` | 等待之后运行同一条命令 |
| 2 | 用法错误（未知参数、`-n 0`） | `co canny <command> --help` |

## 没有做的功能

创建帖子、代用户投票、合并帖子、标签、分类，以及删除帖子或评论。Canny 的 API 支持这些；只是目前还没有用到它们的需要。
