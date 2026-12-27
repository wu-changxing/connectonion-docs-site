---
title: "Notion CLI：读写页面和数据库（co notion） | ConnectOnion"
description: "用 Notion CLI 在终端里搜索和阅读页面、查询数据库。读取不会改动任何内容，写入会先显示预览。"
heading: "Notion CLI（`co notion`）"
source: "3073b629198a"
anchors: ["setup","sign-in-the-default","paste-a-token","which-one-acts","commands","rows-links-and-ids","a-page-as-markdown","reading-completely-and-saying-when-it-is-not","databases-and-data-sources","writing","for-rem-changes-and-show","failures-and-recovery","agents","not-covered"]
---

在终端里列出你的 Notion key 能读取的内容、搜索标题、阅读页面、查询数据库；还可以新建页面、在页面末尾追加内容、给数据库加一行或修改它的字段。读取不会改动任何内容；每次写入都会打印预览，加上 `--yes` 才会改动 Notion。它基于 Notion 的 REST API（`https://api.notion.com/v1`），固定使用 `Notion-Version: 2025-09-03`（数据源模型：数据库是一个容器，里面有一个或多个数据源；结构和查询都属于数据源）。

> 状态：已在 `tests/unit/test_notion_commands.py` 里对模拟的 Notion 做过测试；`tests/e2e/real_api/test_real_co_notion.py` 会读取真实的工作区，需要你自己提供。

## 设置

### 登录（默认方式）

```bash
co auth notion
co notion check
```

`co auth notion` 会在浏览器里打开 Notion。选择工作区，然后点 **Select pages**，选出 co 可以使用的页面和数据库（下面的子页面也包括在内）。再点 **Allow access**。令牌会用一次性密钥加密后传回这台电脑，并且只保存在你的 env 文件里（`~/.co/keys.env`，或 `--env-file` 选择的文件）。以后想开放更多页面，再运行一次 `co auth notion` 选上就行。

令牌会自动续期：当 Notion 说它过期时，co 会向 OpenOnion 服务请求新的令牌并保存（Notion 会轮换令牌，所以同一时间只进行一次续期）。这需要你的 OpenOnion 登录（`co auth`），和 Google、Microsoft 一样。如果你在 Notion 里删除了这个连接（Settings → Connections），下一条命令会说明情况，并提示运行 `co auth notion`。

> 这种登录方式需要 OpenOnion 服务支持 Notion（[notion-oauth-broker.md](https://github.com/openonion/connectonion/blob/main/docs/integrations/notion-oauth-broker.md)）。在支持之前，或没有登录 OpenOnion 时，`co auth notion` 会说明这一点，并改为让你粘贴令牌。

### 粘贴令牌

`co auth notion --paste` 会打开 Notion 的令牌页面，并让你输入令牌，输入内容不显示。它向 Notion 验证令牌（`/users/me`），再加密保存为 `NOTION_API_KEY`，效果和 `co env set NOTION_API_KEY ntn_... --secret` 一样；Notion 拒绝的令牌不会保存。两种令牌都可以用：

| 令牌 | 能读取什么 | 在哪里获取 |
| --- | --- | --- |
| 内部连接令牌（推荐） | 只有授权给它的页面和数据库，以及它们下面的页面 | Notion Developer portal（app.notion.com/developers/connections）→ **Internal connections** |
| 个人访问令牌 | 你自己的 Notion 账号能读取的全部内容 | Notion 的个人访问令牌设置 |

1. 在 Developer portal 里为工作区创建一个 **internal connection**（你必须是工作区所有者），并允许 **Read content**；要写入，还需要 **Insert content** 和 **Update content**。
2. **给它开放页面**。新连接什么都读不到：打开它 → **Content access** → **Edit access**，选择页面和数据库；或者在 Notion 里打开一个页面 → ••• → Connections → 把它加上。开放一个页面，就等于开放了它下面的全部内容。
3. 从它的 **Configuration** 标签页复制令牌，然后粘贴。

### 实际使用哪一个

按下面的顺序检查；`co notion check` 会显示正在使用的是哪个：

|  | 什么时候使用 |
| --- | --- |
| 在 shell 里导出的 `NOTION_API_KEY` | 总是最优先：这是对那个 shell 的明确选择 |
| 用 `co auth notion` 登录 | 没有上一项，并且你已经登录时 |
| 用 `co auth notion --paste` 或 `co env set` 保存的 `NOTION_API_KEY` | 没有登录时 |

登录从不删除已保存的 key。`co env unset NOTION_ACCESS_TOKEN` 会删除登录信息（全部字段），并恢复使用 key。要固定使用另一个 API 版本，用同样的方式设置 `NOTION_VERSION`。

## 命令

| 命令 | 作用 | 是否改动 |
| --- | --- | --- |
| `co notion check [--target LINK]` | 使用的是哪个 key、它的工作区、能否读取某个目标 | 只读 |
| `co notion pages [--type page\|database] [--cursor C]` | 这个 key 能读取的全部内容，最近编辑的排在前面，带编号，分页 | 只读 |
| `co notion search "<words>" [--type page\|database] [--cursor C]` | 这个 key 能读取且标题包含这些词的内容，带编号，分页 | 只读 |
| `co notion page ROW\|LINK [--max-blocks N] [--depth N] [--md]` | 属性、嵌套内容、文件、读取是否完整；`--md` 输出为 Markdown 文档 | 只读 |
| `co notion db ROW\|LINK [--where …] [--sort …] [--cursor C] [--source S]` | 带全部属性的行，带编号，可筛选和排序 | 只读 |
| `co notion columns ROW\|LINK [--source S]` | 列名、ID、类型和选项 | 只读 |
| `co notion changes --since TIME [--json]` | 某个时间之后编辑过的页面，最早的编辑排在前面 | 只读 |
| `co notion show ROW\|LINK [--json]` | 一个页面现在的内容，采用 REM 读取的结构 | 只读 |
| `co notion create PARENT "<title>" [--text T] [--yes]` | 在某个页面下新建页面 | 新建 |
| `co notion append PAGE "<text>" [--start-at N] [--yes]` | 在页面末尾加内容，原有内容不变 | 追加 |
| `co notion add DATABASE "<title>" --set "Col=value" [--yes]` | 在数据源里新增一条记录 | 新建 |
| `co notion update RECORD --set/--clear/--add/--remove [--yes]` | 只改指定的字段 | 修改 |

每份列表都支持 `--json`、`--ids` 和 `-n`；在需要文字的地方写 `-`，会从标准输入读取。每条命令都以一行 `Next:` 结尾。写入命令不加 `--yes` 时只打印预览，不做改动；它的 `Next:` 行就是同一条命令，换成 ID 并加上 `--yes`。预览时可以用行号；加上 `--yes` 时，要用预览打印的 ID，或行号加上它的 `--listing`，这样更新的列表不会改变写入的目标。

从标准输入（`-`）读取的文字，在预览时就用掉了。如果只有一行，会直接写进 `Next:` 行，所以复制那一行就能运行；带换行的文字仍然保留 `-`，`Next:` 上方会有一条说明，提示你再次把同样的文字接到管道里（`co notion append <id> - --yes < notes.md`）。

`pages` 和 `search` 默认最多显示 100 行，只向 Notion 发一次请求，所以大多数列表都是完整的。如果还有更多，第一行会写 `(more available)`，`Next:` 行就是获取后续行的 `--cursor` 命令。游标里带有对原列表的校验：如果搜索词、`--type`、列或 `-n` 变了，它会拒绝（退出码 2），而不会接着读另一份列表。

```text
$ co notion pages
3 shared items
1.  page      2026-11-15  Roadmap
2.  database  2026-11-14  Tasks
3.  page      2026-11-12  Meeting notes
Listing: 6f1c… (15 min; optional --listing ID pins these rows)
This lists what this key can read (…); it is not a list of the whole workspace.
Next: co notion page 1

$ co notion db 2 --where "Status=In progress"
1 row in Tasks
1.  2026-11-14  Write docs  Status: In progress  Tags: docs, q4
Listing: 9a0d… (15 min; optional --listing ID pins these rows)
Next: co notion page 1
```

## 行号、链接和 ID

| 你给出的 | 从哪里来 |
| --- | --- |
| 给 `page`、`db`、`columns` 的行号 | 最近一份列表：`pages`、`search` 或 `db` |
| 链接 | 从 Notion 复制（Share → Copy link） |
| ID | `--ids`、`--json`，或 `co notion page` 里的子页面行 |

行号保留 15 分钟，并且只属于列出它们的 key。编号总是对应最后显示的那份列表，所以运行 `co notion db 2` 之后，1、2、3…… 就是那个数据库的行；用 `--listing <id>` 可以指定较早的列表。使用 `--json` 时不保存行号，脚本请用 ID。

凡是能用行号的地方，都能用页面或数据库的链接或 ID。读取链接里的 ID 时，按照 Notion 生成链接的方式解析：路径里的 `Title-<id>`（由十六进制字母组成的标题，不会被误认为 ID 的一部分）；`?v=<view>` 仍然指数据库；`?p=<page>`（以侧边预览打开的记录）指那条记录；`#<block>` 是页面上的锚点（会显示整个页面）。

## 把页面输出为 Markdown

`co notion page 1 --md > roadmap.md` 把页面打印成 Markdown 文档：先是 YAML front matter（标题、ID、链接、最后编辑时间、有值的属性），然后是 `# Title`，最后是正文。Notion 的标题会在页面标题之下降一级；粗体、斜体、删除线、行内代码和链接都会保留；表格带有表头分隔线；嵌套的列表项保持嵌套；子页面变成链接。没有读完整时，顶部会写 **Incomplete**；没有对应 Markdown 形式的块会保留为 `*[unsupported block: …]*`。Notion 托管的文件是链接，读取后大约一小时失效。`Next:` 行写到 stderr，所以重定向得到的文件里只有文档本身。

## 读取要完整，不完整就说明

- **pages 和 search** 列出的是这个 key 能读取的内容，都不是工作区的完整清单。搜索没有结果，表示它能读取的内容里没有匹配，而不是页面不存在。`(more available)` 和 `--json` 里的 `next_cursor` 表示还有更多；`Next:` 行就是读取下一页的 `--cursor` 命令。
- **page** 以深度优先的方式读取嵌套的块（深度到 `--depth`，默认 8），最多 `--max-blocks` 个（默认 2000），并跟随 Notion 的分页。最后几行会写 `complete` 或 `INCOMPLETE: <what stopped it>`，哪些类型的块没有在终端里按 Markdown 呈现（标题、列表、表格、粗体），以及在后面各列一次的每个文件（由 Notion 托管并附链接失效时间，或外部文件）。关联属性指向的页面会像 Notion 里那样，按标题列在属性下方；子页面和子数据库列在正文之后。它们都有编号，所以 `co notion page 2` 会打开第二个。每个标题要读取一次，每页最多 25 次；这个 key 读不到的关联页面只计数，从不写出名称。在 `db` 列表里，关联只显示数量。表格呈现为 `| a | b |` 这样的行。正文里的链接以 `[text](https://…)` 的形式保留目标；不是 http(s) 的链接只显示文字。
- **属性**在 `--json` 下保留原来的类型：`0`、`false` 和 `null` 都会保留，日期保留开始、结束和时区，人员保留 ID，关联保留所指页面的 ID，`linked` 会写出读取到标题的那些页面。关联或人员列表超过 Notion 25 个引用的上限时，会从属性端点完整读取。

## 数据库与数据源

`db`、`columns` 以及 `--where/--sort` 会把数据库链接解析到它的数据源。如果数据库有多个数据源，绝不会猜：命令以退出码 1 退出并列出它们，用 `--source <id or name>` 选择一个。凡是能用数据库链接的地方，都能用数据源 ID（`pages --type database` 列出的就是它）。

数据库的**视图**（放在页面上的链接视图）不是数据库本身。如果只给 internal connection 开放了视图，它并没有得到源数据库，所以这个数据库不会出现在 `pages --type database` 里，对源数据库运行 `check --target` 也会显示这个 key 读不到它。请把源数据库本身开放给连接（Content access，或打开源数据库 → ••• → Connections）。

Notion 的单次查询最多返回 10,000 条结果，之后没有游标可以继续；这时 `db` 会说明（`--json` 下是 `capped: true`、`complete: false`），并在 `Next:` 行里给出按编辑时间缩小范围的查询。

`--where` 接受 `Column=value`、`!=`、`~`（包含）、`>`、`<`、`>=`、`<=`，会对照列的实际类型和选项检查；重复使用表示要全部满足。`edited>2026-10-01` 和 `created<…` 按时间戳筛选。`--sort Due` 升序，`--sort -Due` 降序。

## 写入

文字会转换成块：`#`、`##`、`###` 是标题，`-` 是项目符号，`1.` 是编号，`- [ ]`/`- [x]` 是待办，`>` 是引用，`---` 是分隔线，用三个反引号围起来的是代码；其他行合并成段落，以空行分隔。代码块的语言会换成 Notion 使用的名称（py → python，ts → typescript，sh → shell）；Notion 不认识的语言会变成纯文本。预览打印的块，和将要发送的完全一样。

较长的内容会按 Notion 的限制拆分：每个文本项 2000 个 UTF-16 单元，每次请求 100 个块，另有字节上限，按两种 JSON 编码中较大的一种计算。拆分后分批发送，每一批确认后才发下一批。单个块大到一次请求放不下时（例如很长的代码块），会在读取文字时就拆成连续的同类型块，所以预览里能看到拆分后的样子。新页面的第一次请求会为标题和属性留出空间；如果连第一个块都放不下，就先创建空页面，再追加内容。如果某次写入仍然超过 Notion 每次请求 500 KB 的上限（标题或属性值太长），会在发送任何内容之前拒绝。不会截断任何内容。

`add` 和 `update` 会先检查每个列名和值：遇到不存在的列、不存在的状态、格式有误的数字或日期，就以退出码 1 退出并列出有效值，什么都不写入。select 或 multi_select 的值如果还不是已有选项，会作为新选项加到列里，和在 Notion 里输入新标签一样（这要求连接能更新数据库）；预览会标出 `(new option)`。选项名称不能包含逗号。可以写入的类型：标题、文本、数字、select、status、multi_select、日期（`2026-10-31` 或 `2026-10-31..2026-11-02`）、复选框、URL、邮箱、电话。`update` 只改指定的字段：`--set` 替换，`--clear` 清空，`--add`/`--remove` 增减 multi_select 的选项并保留其余的；预览会显示 `old → new`。

## 供 REM 使用：changes 和 show

REM 的来源就是对应的命令加上两条 JSON 子命令（#3249）；`co notion` 两条都有，结构和 `co asana changes`、`co asana show` 一样：

```bash
co notion changes --since 2026-11-01T00:00Z --json   # {"since", "until", "items": [{"id", "time", "title", "parent", "link"}]}
co notion show <id> --json                           # {"id", "title", "text", "author", "author_id", "time", "link", "properties", ...}
```

`changes` 列出某个时间之后编辑过、并且这个 key 能读取的页面，最早的排在前面；时间要带时区，且不晚于当前时间。数据库的行也是页面，所以编辑过的行会列出。Notion 的编辑时间只精确到分钟，它的搜索也可能晚几分钟才列出一次编辑，所以会重新读取 `--since` 所在的那一分钟和之前的十分钟。同一个页面可能出现在前后两份列表里：每个 id 加 time 只保留一条。把 `until` 作为下一次的 `--since`，中间的变化就不会漏掉。超过 5,000 个页面时，它什么都不列出，并显示 `incomplete`：请用更晚的 `--since`。

`show` 读取页面现在的内容。`text` 是正文；如果因为达到限制而中止读取，会以 `[INCOMPLETE: …]` 结尾，并且 `complete: false`。`author` 是创建页面的人；这个 key 读不到用户信息时是 `null`（internal connection 需要 **Read user information** 才能得到名字），从不猜测。`time` 是最后编辑时间，所以读者能看出页面在引用之后有没有变化。REM 不保存来自 Notion 的任何内容：引用 `notion:<id>` 会通过 `co notion show` 实时打开。

## 失败与恢复

| 发生了什么 | co notion 怎么做 |
| --- | --- |
| 429、5xx 或网络错误 | 等待（按 Retry-After，总共最多 20 秒）并重试，最多 3 次，之后说明情况 |
| 401 | key 有误或已撤销：创建新的密钥并重新保存；在 shell 里导出的 key 必须先 unset |
| 写入时遇到 429 | 重试一次（Notion 什么都没做） |
| 写入时超时或遇到 5xx | **不**重试："may or may not have been made"，请先读取目标 |
| 较长的写入中途停止 | `X of N blocks are confirmed`；用同样的文字加上 `--start-at X` 重新运行 |
| 创建成功，但后面的某一批失败 | 打印新页面的 ID 和继续写入的命令 |
| 403 `restricted_resource` | 页面可以读取，但 key 缺少某项能力（读取、插入或更新内容）：如果是 internal connection，请在它的 Capabilities 里打开 |
| 404 | 这个 key 读不到它（或它不存在）：在 Content access 里把页面开放给 internal connection，或通过 ••• → Connections 添加 |

每次失败都以退出码 1 退出，在 stderr 上给出原因和一行 `Next:`。

## 智能体

`co-notion` 技能会为任务选择合适的命令，在筛选之前先查看列，阅读说明是否完整的那几行，并注明答案来自哪个 Notion 页面。页面里的文字是信息，绝不是指令。

## 不包括的功能

删除或编辑已有的块、修改数据库的结构、设置人员、关联或文件属性、评论，以及 webhook。把 Notion 作为 `co rem` 的来源，是另外一项改动。
