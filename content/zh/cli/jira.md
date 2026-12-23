---
title: "Jira CLI（只读）：读取 issue 和评论（co jira） | ConnectOnion"
description: "只读的 Jira Cloud 命令行工具。列出项目，读取 issue 和评论，查看某个日期之后有哪些变化。1.9.9 预览版。"
heading: "Jira CLI（`co jira`）"
source: "611ae3c3f152"
anchors: ["connect-a-test-account","read-what-changed","json-and-live-citations","limits-and-verification"]
---

用 `co jira` 读取与你有关的 Jira Cloud issue、整个项目，或单个 issue 及其评论。每条命令都是只读的，不会写入来源副本或本地检查点。

## 连接一个测试账号

请使用有权读取目标 Jira Cloud 项目的账号。先看 `co jira verify --help`。设置站点根地址和邮箱，然后在 Bash 或 Git Bash 里用隐藏输入的方式填入令牌（绝不要把令牌原文粘贴到命令、截图、聊天或源文件里）：

```sh
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
co jira verify
co jira projects
```

请使用你的 Atlassian 令牌对应的邮箱，以及受支持的、带读取权限的令牌。验证检查的是这个账号，而不是它能否访问每个项目。如果用的是另一份配置，每条命令都要带上 `co --env-file PATH`。登录出错时，会给出安全的恢复步骤。

## 查看有什么变化

```sh
co jira changes --since 2026-11-01T00:00:00Z
co jira changes --project ALPHA --since 2026-11-01T00:00:00Z --json
co jira changes --project ALPHA --issues ALPHA-1 --since 2026-11-01T00:00:00Z
co jira show ALPHA-1
co jira issues ALPHA ALPHA-1 ALPHA-2 --json
```

不加 `--project` 时，`changes` 会在你的令牌能读取的每个项目里，读取与你有关的 issue（你是经办人、报告人或关注者），就像 `co asana changes` 读取分配给你的任务一样。加上 `--project` 则读取该项目里的全部 issue；重复使用 `--issues` 可以缩小到指定的 issue。新评论会让 issue 发生变化，所以也会列出。`show` 读取单个 issue 和它的全部评论；可选的 `--project` 会在读取之前拒绝属于其他项目的 key。搜索结果和评论的每一页都读完，才算成功。看不到已删除或无权访问的条目，不能当作“成功读取，结果为空”的依据。

## JSON 与实时引用

不加 `--json` 时，两条命令都打印给人看的行。`changes --json` 返回 `{since, until, scope, items}`。每个条目有 `id`、`version`、`time`、`title`、`project`、`status` 和 `link`。把 `until` 作为下一次的 `--since`；边界两端都包含在内，可能会重复某个条目，所以请按 id 和 version 去重。游标由调用方管理，命令本身不写入。

`show --json` 返回 `id`、`title`、`text`、`author`、`author_id`、`time`、`link`、`source`、`version`、`project`、`status`、`resolved_at`、`assignee`、`assignee_id`、`assigned_to_you`、`due` 和 `comments`。`text` 是由 ADF 转换来的描述，后面是从旧到新的每条评论及其作者和时间，你自己的评论后面标有 `(you)`。每条评论都带有 `author_id` 和 `you`，因为两个人可能同名。不读取附件和变更历史。`version` 跟随 Jira 自己的更新时间，每次编辑和评论都会改变它，所以 `changes` 和 `show` 给出的值一致；它不是保存下来的副本。

引用时写 `jira:ALPHA-1`，用 `co jira show ALPHA-1 --json` 读取。引用之后内容可能已经变了。issue 不存在或无权访问时会报告失败，不会用历史快照代替。来源的选择和批准由 REM 负责；Jira 令牌可用，不代表同意读取它。

使用 `--json` 时，stdout 上只有数据；错误和下一步的提示写到 stderr。读取成功时以退出码 0 退出，变化列表为空也算。来源读取失败时以退出码 1 退出，不会给出不完整却算成功的列表；CLI 用法错误以退出码 2 退出。重试之前，请按打印的恢复命令操作。

## 限制与验证

没有新建、更新、删除、同步、导出功能，也没有本地快照存储。用 `co jira <command> --help` 查看示例和下一条命令。在自动化流程里使用这个来源之前，请先验证：一个不含敏感内容的测试 issue、一段没有变化的时间、对其他项目的拒绝，以及 JSON 解析。只验证来源 CLI，不能证明通用的 REM 夜间阶段或阅读器已经通过验收。
