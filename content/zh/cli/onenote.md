---
title: "OneNote CLI：读取和新建页面（co onenote） | ConnectOnion"
description: "在终端里列出 OneNote 笔记本、把页面读成文本、新建页面，你自己和 AI 智能体都能用。"
heading: "OneNote CLI（`co onenote`）"
source: "ae8acce21f79"
anchors: ["rem-source-commands","for-agents","when-it-refuses"]
---

在终端里使用你的 OneNote 笔记本；智能体可以通过 `OneNote()` 获得同样的访问能力（#1887）。它需要 `Notes.ReadWrite` 权限，`co auth microsoft` 从 1.8.9b20 起会申请；工作或学校账号也可以是 `Notes.ReadWrite.All`。个人 Microsoft 账号（outlook.com）只接受 `Notes.ReadWrite`：1.8.9b19 的登录只申请了 `.All`，可能会被 OneNote 拒绝。如果一直失败，请重新登录（#1910）。

```bash
co onenote ls                                  # notebooks; sections numbered 1, 2, ...
co onenote pages 2                             # pages in section 2, numbered 1, 2, ...
co onenote read 1                              # read page 1 from that list
co onenote create 2 "Week 5" "Results went here."  # confirm the target section, then create
co onenote                                     # recent pages across all notebooks
co onenote pages                               # same, with --limit 20 by default
co onenote ls --ids                            # also print section IDs for scripts
co onenote pages 2 --ids                       # also print page IDs for scripts
```

- `ls` 给各个笔记本里的分区编号；`pages` 给页面编号。很长的 Graph ID 默认隐藏，加 `--ids` 可以显示。编号对应最近一次同类列表，保存 15 分钟，并绑定所选的 Microsoft 账号。空列表会取代旧的编号。每份列表还会打印一个 `Listing:` ID：之后又显示过别的列表时，用 `--listing <id>` 可以固定使用原来的那些行。页面和分区的 ID 仍然可以直接使用。
- 分区也可以用完全一致的名称或 ID 查找。名称重复时会拒绝，并列出所有匹配项；请用 `ls` 里的编号或分区 ID。
- 页面也可以用完全一致的标题或 ID 读取。标题重复时会拒绝，并列出所有匹配的 ID；用 `pages` 里的编号就不会有歧义。
- 只用分区编号新建页面时，会显示所在的笔记本和分区并要求确认，默认是 No。在非交互的脚本里，请用分区 ID，或把编号和 `--listing <id>` 一起用。
- `read` 把页面的 HTML 转成文本。图片和附件只写出名称，不会下载。
- `create` 把文字按段落写入。它从不改动已有的页面。
- Graph 可能很慢。每次调用最多等 60 秒；超时会打印一行恢复提示，而不是 Python traceback。如果 `create` 超时，请先查看分区再重试，因为页面可能已经建好了。
- 使用工作或学校账号并有 `.All` 权限时，课堂笔记本和别人共享给你的笔记本也包括在内。个人账号使用 `Notes.ReadWrite`。

需要时仍然可以用名称：

```bash
co onenote pages "Lab notes"
co onenote read "Week 5"
co onenote create "Lab notes" "Week 6" "From a script"
```

## REM 来源命令

`co onenote changes` 和 `co onenote show` 是 REM 来源要提供的两条 JSON 命令（DD-081）。范围通过命令行传入；它们不读取 REM 的状态，也不写入任何内容，所以在普通的 shell 里运行也一样：

```bash
co onenote ls --ids                                                  # find the section ID
co onenote changes --since 2026-11-20T00:00:00Z --section 1-example --json
co onenote show 0-example --section 1-example --json
```

- `changes --json` 打印 `{"since", "until", "items": [{"id", "version", "time", "title", "link"}]}`，最早的变化排在前面。它只读页面元数据，从不读取页面内容。`until` 在读取开始之前确定；把它作为下一次的 `--since`。`version` 和 `time` 是 Graph 的 `lastModifiedDateTime`，这是 OneNote 提供的唯一一个页面版本标记。
- `show --json` 打印 `{"id", "version", "time", "created", "title", "text", "author": null, "link", "section_id", "notebook_id"}`。它接受 `<id>` 或 `onenote:<id>`。加上 `--section` 时，放在其他分区的页面会在读取内容之前就被拒绝。Graph 不提供页面作者，所以 `author` 是 `null`。
- 分区必须在已登录账号自己的笔记本列表里（`co onenote ls`）。看起来像凭据的文字或标题会替换成 `[withheld: possible credential]`；链接如果不是 Microsoft 主机上的 https 地址，或带有令牌，就返回 `null`。
- 退出码 0 表示完整读取，`items` 为空也算。退出码 1 表示登录、权限、Graph 或翻页失败；变化的页面超过 1000 个时会拒绝，而不是截断。退出码 2 表示参数无效，例如 `--since` 没有时区。失败信息写到 stderr，带一行 `Next:`；stdout 上从不出现不完整的结果。

## 给智能体用

```python
from connectonion import Agent, OneNote

agent = Agent("notes", tools=[OneNote()])
agent.input("What did I write about the week 5 results?")
```

`OneNote()` 提供 `list_notebooks`、`list_sections`、`list_pages`、`list_recent_pages`、`read_page`、`read_page_by_title` 和 `create_page`；终端里的行号不影响这些智能体方法。它使用和 `Outlook()` 相同的凭据、令牌刷新和限流重试。

## 被拒绝时怎么办

| 消息 | 怎么办 |
| --- | --- |
| `Missing Microsoft Notes.ReadWrite scope` | `co auth microsoft`（重新登录；1.8.9 之前的登录没有申请 OneNote） |
| `OneNote refused this sign-in (HTTP 401)` | 运行 `co auth microsoft`，为个人账号获取 `Notes.ReadWrite`。 |
| `No section named …` | 用 `co onenote ls` 查看准确的名称和 ID |
| `Several sections are named …` | 改用分区 ID |
