---
title: "Asana CLI：任务、截止日期和评论（co asana） | ConnectOnion"
description: "用 Asana CLI 在终端读取项目和任务、修改截止日期、完成任务或发表评论。写入操作先显示预览，确认后才生效。"
heading: "Asana CLI（`co asana`）"
source: "b2e01a971d3a"
anchors: ["setup","rows-names-and-gids","read","for-co-rem-changes-and-show","write-preview-then-yes","errors","limits","testing"]
---

在终端里以你自己的身份读取 Asana 的项目、任务和讨论，调整截止日期，把任务标为完成或未完成，以及发表评论。它基于 Asana 的 REST API（`https://app.asana.com/api/1.0`），使用个人访问令牌。给智能体看的指南是 `co-asana` 技能（`connectonion/useful_skills/co-asana/SKILL.md`）。

`check`、`projects`、`tasks`、`task`、`stories`、`changes` 和 `show` 都是只读的。`update` 和 `comment` 只打印预览，加上 `--yes` 才会改动。

> 状态：下面的示例由真实命令于 2026-11-02 在 `examples/co-asana-evals` 里的合成工作区上生成（不联网）。开发期间（2026 年 10 月），读取命令、`update` 和 `comment` 也在一个真实工作区里运行过。`projects` 和 `tasks` 的行按这两条命令自 2026-11-12 起使用的列布局显示，数据没有变化。

## 设置

在终端里运行：

```bash
co auth asana
```

它会在 co 浏览器里创建令牌，用的是单独的标签页（`co-auth-asana`），不会动共用的主标签页。如果 co 浏览器里没有 Asana 的 Cookie，它会问你一次，是否把 Chrome 里 asana.com 的 Cookie 复制过来（不复制别的），或者等你在它的窗口里登录。接着它打开 Asana 的开发者控制台和新建令牌的表单，把令牌命名为 `co on <this computer> <date>`，并标出需要你来做的部分：接受 Asana 的 API 条款，然后点 **Create token**。之后它读回令牌，向 Asana 验证，再加密保存，效果和 `co env set ASANA_ACCESS_TOKEN <pat> --secret` 一样（直接用这条命令也行）。如果已有的令牌还能用，就保留它，不会新建。令牌永远不会打印出来。

不管最后结果如何，在要求你粘贴任何内容之前，控制台标签页都会被换成一行文字，令牌不会留在屏幕上；它复制过来的或你登录产生的 Asana Cookie 也会从 co 浏览器里清除。co 浏览器里原本就有的 Asana Cookie 不受影响。

遇到下面几种情况，它会改用粘贴的方式：co 浏览器不可用；它说不清自己存了哪些 Cookie；里面有 Asana 的 Cookie 但没有登录（这时再登录，就没法区分并清除新的 Cookie）；或者没能走到拿到令牌那一步（没有登录，或五分钟内没有点 Create）。粘贴时，它会在你的默认浏览器里打开 [https://app.asana.com/0/my-apps](https://app.asana.com/0/my-apps)，然后让你输入令牌，输入内容不显示。`co auth asana --paste` 会直接走这一步，完全不用 co 浏览器。没有终端时，它从标准输入读取一行（`co auth asana --paste < token.txt`），30 秒内没有内容就停止。

在 shell 里导出的 `ASANA_ACCESS_TOKEN` 优先于保存的令牌。检查一下：

```text
$ co asana check
✓ Asana: acting as Alex Chen <alex@atlas.example>
  Workspace: Atlas Studio  1209000000000010
Next: co asana projects
```

单独运行 `co asana` 会打印同样的内容；`co asana --help` 显示全部命令。

令牌拥有和你一样的权限；用它发表的评论算你发的，Asana 会通知任务的关注者。

## 行号、名称和 gid

| 你给出的 | 从哪里来 |
| --- | --- |
| 给 `tasks` 的行号 | 最近一次 `co asana projects` 列表 |
| 给 `task`、`stories` 的行号 | 最近一次 `co asana tasks` 列表 |
| 给 `tasks` 的项目名称 | 完整准确的名称，有空格时加引号 |
| `--workspace` | `co asana check` 里的名称或 gid；有多个工作区时才需要 |
| `--assignee` | `me`、邮箱或用户 gid |
| gid | `--ids`、`--json`，或 `co asana task` 的第一行 |

行号保留 15 分钟，并且只属于列出它们的账号。每份列表都会打印 `Listing: <id>`；用 `--listing <id>` 可以指定较早的某份列表。`update` 和 `comment` 接受任务 gid；要用行号，必须同时给出它的 `--listing`。使用 `--json` 时不保存行号，脚本请用 gid。

## 读取

```text
$ co asana projects
4 projects in Atlas Studio
1.  2026-11-02  Studio  Atlas Website
2.  2026-10-28  Studio  Marketing
3.  2026-10-25  Studio  Events
4.  2026-10-20  Studio  Archive 2025
Listing: 271aa0b04b894c3db8d4a01ff2db881f (15 min; optional --listing ID pins these rows)
Next: co asana tasks 1

$ co asana tasks 1 --assignee me --due-to 2026-11-09
2 open tasks in Atlas Website
1.  open  due 2026-11-07  Alex Chen  Launch checklist
2.  open  due 2026-11-09  Alex Chen  Renew domain
Listing: 4bfe020dd5fa4e1b8460806551f537b1 (15 min; optional --listing ID pins these rows)
Next: co asana task 1
```

每行按列对齐，名称放在最后：项目显示修改日期，然后是团队、`archived` 和 gid（有的话）；任务显示状态、截止日期、负责人，加上 `--ids` 时还有 gid。负责人或团队名超过 16 个终端字符宽度时以 `…` 结尾，这样名称在 80 列的一行里仍然放得下。每行开头还是编号（`1.`、`10.`），也就是 `task 1` 和 `tasks 1` 用的数字。文本布局是给人看的；脚本应该读取 `--json`，它的结构没有变化。

在彩色终端里，`tasks` 会把未完成且逾期的任务的截止日期标成红色，今天到期的标成黄色，已完成或没有截止日期的显示为暗色；你自己的名字（令牌所属的用户）加粗，未分配的 `-` 显示为暗色。没有颜色时（`NO_COLOR`），文字表达的意思是一样的。

`tasks` 默认列出未完成的任务，除非用 `--status done` 或 `all`；最多 20 个（`-n` 最大 250），最近修改的排在前面。只要给了 `--due-from` 或 `--due-to`，没有截止日期的任务就不会列出。截止时间精确到几点的任务，会按那个时间对应的本地日期列出。

`co asana task <ref>` 显示状态、负责人、截止日期、关注者、项目、自定义字段、链接、描述和评论。`co asana stories <ref>` 按从旧到新的顺序显示 Asana 记录的全部内容以及操作人：既有评论，也有分配任务这类 Asana 自己记录的活动。

```text
$ co asana stories 1
3 stories on Launch checklist
  2026-11-02 09:00 Priya Nair  assigned: Priya Nair assigned to Alex Chen
  2026-11-02 09:01 Priya Nair  comment_added: Alex, can you own this? The site goes live on the 10th.
  2026-11-02 20:00 Alex Chen  comment_added: Yes, I'll finish it by 7 Nov.
Next: co asana task 1
```

`--json` 把 Asana 的原始记录打印到 stdout，`Next:` 行则打印到 stderr。

## 供 co rem 使用：`changes` 和 `show`

REM 的来源就是对应的 `co` 命令（设计决策 081，#3249）：REM 用 `co asana changes` 问有什么变化，用 `co asana show` 查看单个任务，两者的内容都不留副本。这两条命令都是只读的，你也可以自己运行。

`co asana changes --since <time>` 列出那个时间之后有变化的任务，最早的变化排在前面。时间必须带时区（`2026-11-01T09:00+11:00` 或 `...Z`）；不带时区时，它在发出任何请求之前就以退出码 2 退出。默认读取账号里每个工作区中分配给你的任务（每个工作区一次请求；`--workspace` 只读一个）。改用 `--project <row, ID or exact name>` 时，会读取这些项目里的全部任务，这个参数可以重复；有多个工作区时，用项目名称还需要加 `--workspace`。已完成的任务也会列出，因为完成任务本身就是一种变化；有新评论的任务也一样。已删除的任务不会列出；从你名下改派给别人的任务也不会列出，除非 `--project` 指定了它所在的项目。`--since` 晚于当前时间时，退出码为 2。

```text
$ co asana changes --since 2026-11-01T00:00+11:00
2 tasks assigned to you changed since 2026-11-01 00:00
  2026-11-02 20:30  1209000000000300  Launch checklist
  2026-11-03 20:55  1209000000000330  Book venue
Next: co asana show 1209000000000300
```

加上 `--json`：

```json
{
  "since": "2026-11-01T00:00:00+11:00",
  "until": "2026-11-21T07:15:56+00:00",
  "items": [
    {"id": "1209000000000300", "time": "2026-11-02T09:30:00.000Z", "title": "Launch checklist",
     "project": "Atlas Website", "link": "https://app.asana.com/0/1209000000000200/1209000000000300"}
  ]
}
```

`until` 是读取开始的时间：把它作为下一次的 `--since`，中间的变化就不会漏掉。读取过程中发生变化的任务可能在两份列表里都出现，所以同一个 `id` 加 `time` 只保留一条。`time` 就是 Asana 的 `modified_at`；Asana 没有给出时为 `null`，这类任务排在最后。

`co asana show <ref>` 打印的内容和 `co asana task` 一样。加上 `--json` 时，输出是一个条目，结构和 REM 从其他来源读到的一致：

```json
{
  "id": "1209000000000300",
  "title": "Launch checklist",
  "text": "Final checks before the Atlas site goes live.\n\nComments (oldest first):\n- 2026-11-02T09:01:00.000Z Priya Nair: Alex, can you own this? ...\n- 2026-11-02T09:30:00.000Z Alex Chen (you): Yes, I'll finish it by 7 Nov.\n\n(1 activity record(s) by Asana, such as assignment or completion, not quoted)",
  "author": "Priya Nair", "author_id": "1209000000000101",
  "time": "2026-11-02T09:30:00.000Z",
  "link": "https://app.asana.com/0/1209000000000200/1209000000000300",
  "status": "open", "completed_at": null,
  "assignee": "Alex Chen", "assignee_id": "1209000000000100", "assigned_to_you": true,
  "due": "2026-11-07",
  "projects": ["Atlas Website"],
  "comments": [
    {"author": "Priya Nair", "author_id": "1209000000000101", "you": false,
     "time": "2026-11-02T09:01:00.000Z", "text": "Alex, can you own this? ..."},
    {"author": "Alex Chen", "author_id": "1209000000000100", "you": true,
     "time": "2026-11-02T09:30:00.000Z", "text": "Yes, I'll finish it by 7 Nov."}
  ]
}
```

`text` 是描述，后面跟着从旧到新的全部评论，令牌所有者自己的评论后面标有 `(you)`；Asana 自己记录的活动只计数，不引用内容。`you` 和 `assigned_to_you` 比较的是 Asana 用户 ID，而不是名字，所以重名的人不会被当成你（为此 `--json` 会读取令牌代表的是谁）。`author` 是创建任务的人。`completed_at` 是任务完成的时间（未完成时为 `null`）；完成之后再有评论，会让 `time` 变晚，但不影响 `completed_at`。引用 `asana:<id>` 通过 `show` 打开，所以看到的是任务现在的样子；把 `time` 和引用时的时间对比，就能知道它有没有变化。任务已删除或不再可见时，退出码为 1。

## 写入：先预览，再加 `--yes`

```text
$ co asana update 1209000000001001 --due-on 2026-11-14
Preview — would change Launch checklist. Nothing changed in Asana.
  task:        Launch checklist  1209000000001001
  due:         2026-11-07 → 2026-11-14
Next: co asana update 1209000000001001 --due-on 2026-11-14 --yes

$ co asana update 1209000000001001 --due-on 2026-11-14 --yes
✓ Updated Launch checklist  1209000000001001: due 2026-11-14
Next: co asana task 1209000000001001

$ co asana comment 1209000000001003 "Thanks Bob, Wednesday works"
Preview — would comment on Send logo files. Nothing changed in Asana.
  task:        Send logo files  1209000000001003
  comment:     Thanks Bob, Wednesday works
Next: co asana comment 1209000000001003 'Thanks Bob, Wednesday works' --yes
```

- `update` 只修改你给出的内容：`--due-on YYYY-MM-DD`、`--done` 或 `--open`。截止时间精确到几点的任务，它会拒绝修改（退出码 2），因为 `--due-on` 会丢掉具体时间；这种任务请在 Asana 里改。
- `comment <gid> -` 从标准输入读取文字。文字会原样发送，包括末尾的换行。
- 如果写入的结果不明（请求发出后 Asana 超时或返回 5xx），命令会以退出码 1 退出，提示 "the change may have been saved. Check before running it again."，并给出读取该任务的 `Next:`。它绝不会自动重发。

## 错误

每次失败都会在 stderr 打印 `✗ <cause>` 和一条 `Next:` 命令。

| 退出码 | 原因 | 打印内容（示例） | 下一步 |
| --- | --- | --- | --- |
| 1 | 没有令牌 | `ASANA_ACCESS_TOKEN is not set in ~/.co/keys.env. Create a personal access token at https://app.asana.com/0/my-apps; co auth asana saves it (or co env set ASANA_ACCESS_TOKEN <pat> --secret)` | `co auth asana` |
| 1 | 令牌被拒绝 | `Asana rejected ASANA_ACCESS_TOKEN: Not Authorized. Make a new token at https://app.asana.com/0/my-apps and save it with co auth asana` | `co auth asana` |
| 1 | 保存的令牌打不开 | `ASANA_ACCESS_TOKEN is saved encrypted but cannot be opened: no agent key at ~/.co/keys/agent.key. …` | `co init`（没有智能体密钥时），否则重新保存令牌 |
| 1 | 任务不存在或看不到 | `No Asana task 1209000000009999, or this token cannot see it (… HTTP 404)` | `co asana tasks "<project>"` |
| 1 | 重试后仍被限流 | `Read 0 tasks, incomplete; nothing was listed: Asana asked to wait 30 s before the next request (HTTP 429). Try again later` | `co asana check` |
| 1 | 列表中途停止 | `Read 1 task, incomplete; nothing was listed: Asana: Server Error (HTTP 500)` | `co asana check`；可以放心重新列出 |
| 1 | 写入结果不明 | `Asana: Server Error (HTTP 500); the change may have been saved. Check before running it again.` | `co asana task <gid>` / `co asana stories <gid>` |
| 2 | 列表过期或不存在 | `No recent Asana projects list to take row 1 from` | `co asana projects` |
| 2 | 写入时用了行号但没有 `--listing` | `Row 1 needs the --listing it came from before anything is changed; or give the task gid` | `co asana tasks "<project>"` |
| 2 | 项目或工作区名称不存在 | `No project named 'Website' in Atlas Studio` | `co asana projects` |
| 2 | 日期有误，或同时用了 `--done` 和 `--open` | `--due-on takes a date like 2026-10-16, not '14/11/2026'` | `co asana update --help` |
| 2 | 任务的截止时间精确到几点 | `Task … is due at a time (…); --due-on would drop the time. Change it in Asana` | `co asana task <gid>` |

## 限制

- 不能新建、删除、分配或重命名任务，不能清除截止日期，也不能调整截止时间精确到几点的任务。
- `tasks` 会读取每一页，再在本地筛选；非常大的项目有多少页（每页 100 个），就要发多少次请求。
- `changes` 不加 `--project` 时，只能看到现在分配给你的任务：改派给别人的任务会直接消失，不会列为变化。
- `changes` 依据的是 `modified_at`。Asana 的文档说明，新增或删除评论会更新它，但编辑评论可能不会，所以这类任务可能不会列出。
- 只支持个人访问令牌，不支持 OAuth。

## 测试

```bash
pytest tests/unit/test_asana.py tests/unit/test_asana_commands.py   # fake Asana, no network
cd examples/co-asana-evals
co benchmark check co-asana
co eval run co-asana --agent agent.py --skill co-asana --invoke explicit --runs 1 --max-iterations 15
```

这套评测会用真实命令操作合成工作区，从不连接 Asana。见 [examples/co-asana-evals/README.md](https://github.com/openonion/connectonion/blob/main/examples/co-asana-evals/README.md)。
