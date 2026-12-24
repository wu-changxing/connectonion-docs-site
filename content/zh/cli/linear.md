---
title: "Linear CLI：列出、新建和更新 issue（co linear） | ConnectOnion"
description: "给终端和 AI 智能体用的 Linear CLI。搜索、阅读、新建、更新和评论 issue。写操作在加上 --yes 之前只显示预览。"
heading: "Linear CLI（`co linear`）"
source: "357412b79284"
anchors: ["setup","names-not-ids","commands","read","write-preview-then-yes","errors","limits","testing"]
---

在终端里以你本人的身份列出、阅读、搜索、新建、更新和评论 Linear issue。基于 Linear 的 GraphQL API（`https://api.linear.app/graphql`），使用个人 API key（#2049）。

所有读取命令都是只读的。`create`、`update` 和 `comment` 会打印预览，加上 `--yes` 之前什么都不会改。

> 状态：2026-10-01 已在真实工作区上运行过（所有读取命令、不存在的 issue 和状态，以及通过 real_api 测试完成的新建 → 评论 → 更新），单元测试则使用模拟的 Linear；见[测试](#testing)。

## 设置

1. 在 Linear 里打开 **Settings → Security & access → Personal API keys**，创建一个 key。它以 `lin_api_` 开头。
2. 加密保存：

   ```bash
   co env set LINEAR_API_KEY lin_api_... --secret
   ```

   不加 `--secret` 时，它会以明文写进 `~/.co/keys.env`，同样能用。如果 shell 里导出了 `LINEAR_API_KEY`，它的优先级高于这两者。
3. 检查：

   ```bash
   co linear check
   # ✓ Linear workspace Acme linear.app/acme
   #   Acting as Ellis <ellis@example.com>
   # Next: co linear issues --mine
   ```

这个 key 拥有和你一样的权限。它创建的 issue 和评论都算你的。

## 用名称，不用 ID

issue 用大家平时说的编号来指定，例如 `ENG-123`。其他内容都用 Linear 里显示的名称，由命令去查 ID：

| 你写的 | 含义 | 用什么列出 |
| --- | --- | --- |
| `--team ENG` | 团队代号（或完整的团队名称） | `co linear teams` |
| `--state "In Progress"` | 工作流状态；用于 `update` 时，指 issue 所在团队的状态 | `co linear states --team ENG` |
| `--project "Q4 Launch"` | 项目名称 | `co linear projects` |
| `--label bug` | 该团队或整个工作区的标签 | `co linear labels --team ENG` |
| `--assignee me` / `--assignee bo@example.com` | 你自己，或某个成员的邮箱 | `co linear users` |
| `--priority 2` / `--priority high` | 0 无，1 紧急，2 高，3 中，4 低 |  |

名称匹配不区分大小写。名称不存在时，会以退出码 1 退出，列出有效的名称，并告诉你用哪条命令查看：

```text
✗ No label in ENG 'bgu'. Valid: Bug, auth
Next: co linear labels --team ENG
```

## 命令

### 读取

```bash
co linear issues --mine                         # your open issues, newest update first
co linear issues --team ENG --state "In Progress" -n 50
co linear issues --project "Q4 Launch" --json
co linear issue ENG-123                         # details, labels, link, description, comments
co linear search "login redirect"               # Linear's full-text search, open or closed
co linear teams | projects | states | labels | users
co linear check
```

`issues` 默认不列出已完成和已取消的 issue，除非用 `--state` 指定（`--state Done` 会列出已完成的）。列表里每个 issue 占一行：

```text
2 open issues assigned to you
ENG-2  In Progress  High         Ellis  2026-09-30  Login redirect loops
ENG-1  Todo         No priority  -      2026-09-01  Old crash
Next: co linear issue ENG-2
```

`--json` 会在 stdout 以 JSON 数组输出同样的字段（`id`、`title`、`state`、`assignee`、`priority`、`updated`）；`Next:` 那一行输出到 stderr，这样 stdout 可以直接解析。`co linear issue ENG-123 --json` 还会加上 `url`、`team`、`project`、`labels`、`created`、`description` 和 `comments`。

### 写入：先预览，再加 `--yes`

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority 2 --assignee me
co linear update ENG-123 --state Done --assignee me --priority 1
co linear comment ENG-123 "Fixed in #42"
```

每条命令都会打印它将要做什么，其中的名称已经核对好，并给出加了 `--yes` 的完整命令：

```text
Preview — would change ENG-2 Login redirect loops. Nothing changed in Linear.
  state:       In Progress → Done
Next: co linear update ENG-2 --state Done --yes
```

较长的描述或评论可以用 `-` 从标准输入读取：

```bash
cat report.md | co linear create "Crash on login" --team ENG --description - --yes
echo "Fixed in #42" | co linear comment ENG-123 - --yes
```

`create` 会把 issue 放在团队的默认状态。`update` 只改你写明的字段。有更新和评论时，Linear 会通知 issue 的订阅者。

## 错误

所有失败都以退出码 1 退出，并在 stderr 打印原因和一条 `Next:` 命令。

| 原因 | 打印的内容 | 下一步 |
| --- | --- | --- |
| 没有 key | `LINEAR_API_KEY is not set in ~/.co/keys.env. Create a personal API key in Linear Settings → Security & access → Personal API keys, then save it` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| key 已撤销或有误 | `Linear rejected LINEAR_API_KEY: You need to authenticate to access this operation. …` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| issue 不存在 | `No issue ENG-999 in this workspace` | `co linear search "<words from its title>"` |
| 名称不存在 | `No team 'XYZ'. Valid: ENG, OPS` | 对应的列出命令 |
| 其他 GraphQL 错误 | `Linear: <Linear's message>` | `co linear check` |

`update` 没有任何要改的内容时，会以退出码 2 退出，并提示 `co linear update --help`。

## 限制

- 列出团队、状态、标签、项目和成员时，只读取一页，最多 250 条记录。更大的工作区目前还不支持翻页。
- 负责人只能写 `me` 或邮箱，不能用显示名称匹配。
- 这个版本不支持删除、归档、编辑标签、周期（cycle）和 OAuth。

## 测试

```bash
pytest tests/unit/test_linear_commands.py                 # fake Linear, no network
pytest -m real_api tests/e2e/real_api/test_real_co_linear.py -s
```

真实测试查找 key 的方式和命令一样（先 shell，再 `~/.co/keys.env`，最后 `--secret` 存储），哪里都没设置时会跳过。

真实测试会读取每一种列表，然后在第一个团队（或 `LINEAR_TEST_TEAM`）里新建一个标题为 `[co linear real_api test] safe to close …` 的 issue，给它加评论，再把它移到已完成状态。这个已关闭的 issue 会留在工作区里。
