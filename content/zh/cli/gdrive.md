---
title: "Google Drive 命令行工具：用 gdrive CLI 传大文件 | ConnectOnion"
description: "用来上传和下载大文件的 Google Drive CLI，也就是 gdrive CLI。co gdrive get 中断后可以续传。文件留在磁盘上，不经过 MCP 载荷，也不进入模型的上下文窗口。"
heading: "Google 云端硬盘 CLI（`co gdrive`）"
source: "f96251547b1e"
anchors: ["quick-start","setup","commands","co-gdrive-recent-files","co-gdrive-search-ltquerygt-find-by-name","co-gdrive-info-ltfull-file-idgt-inspect-without-downloading","co-gdrive-get-ltgt-download","co-gdrive-list-all-every-file-with-checksums","co-gdrive-verify-ltfilesgt-is-it-already-on-drive","co-gdrive-share-ltidgt-ltemailgt-and-co-gdrive-access-ltidgt-sharing","co-gdrive-put-ltpathgt-upload","co-gdrive-rm-ltgt-trash","piping","using-it-from-an-agent","troubleshooting","faq","is-co-gdrive-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","see-also"]
---

`co gdrive` 是 Google Drive（云端硬盘）的命令行工具，也叫 gdrive CLI：在终端里列出、搜索、下载和上传云端硬盘文件。智能体通过 [GDrive 工具](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gdrive.md)获得的云端硬盘访问能力，在这里以命令的形式提供。

这个 CLI 直接读写本地文件，所以上传或下载大文件时，不受 MCP 载荷或模型上下文窗口的限制。`co gdrive get` 把文件边下载边写入磁盘，中断后可以续传。`co gdrive put` 从本地文件上传，使用云端硬盘的可续传上传协议。

1.8.4 的实现默认使用全局设置。要选择某个项目，请用 `co --env-file /absolute/project/.env gdrive list`；见[选择环境](environment.md)。

## 快速开始

```bash
# Connect your Google account (one-time)
co auth google

# See what changed recently (the zero-arg default)
co gdrive

# Download file #3 from the listing
co gdrive get 3 --listing <listing-id>

# Upload something
co gdrive put report.pdf
```

每个结果都会打印下一条命令，输出到管道时也一样。

## 设置

`co gdrive` 需要一个已连接且带有云端硬盘权限的 Google 账号：

```bash
co auth google
```

云端硬盘权限是在 Gmail 和日历**之后**才加入申请范围的。如果你在那之前就授权过，请再运行一次 `co auth google`：刷新令牌不能扩大权限，所以旧令牌什么都有，唯独没有云端硬盘。遇到这种情况时，命令会明确告诉你。

## 命令

### `co gdrive`：最近的文件

```bash
co gdrive                # 20 most recently modified
co gdrive list -n 50
```

每次列表或搜索都会打印一个固定的列表 ID。在 get、info 或 rm 里使用行号时必须加上 `--listing <listing-id>`；完整 ID 不经过缓存。列表 ID 绑定云端硬盘确认过的账号和文件类命令，15 分钟后过期，最多保留 128 份列表。同时生成的列表或空列表都不会改变旧列表的行。旧版的“上一次列表”缓存和单独的行号现在会报错，而不会选中一个可能不同的文件。

回收站里的文件不会列出。

### `co gdrive search <query>`：按名称查找

```bash
co gdrive search report
co gdrive search "Q3 budget" -n 5
```

有一点值得知道：云端硬盘匹配的是**词的开头，而不是任意一段文字**。对名为 `HelloWorld` 的文件，搜索 `Hello` 能找到，搜索 `World` 找不到。这是 API 的行为，不是我们造成的。

### `co gdrive info <full-file-id>`：查看信息，不下载

```bash
co gdrive info <full-file-id>
co gdrive info <full-file-id> --json
```

返回由服务商确认的账号、解析后的文件 ID、名称、MIME 类型、修改时间、网页链接、`raw_size`（未知时为 null）、导出类型和后缀，以及未知的导出大小。请使用完整 ID，或用列表、搜索结果里的行号加 `--listing <listing-id>`。JSON 使用 schema 1，包含 status、complete、data、error 和 next_command。退出码 0 表示查看完成，1 是操作失败，2 是语法有误。快捷方式最多解析 20 层；循环引用、目标缺失和已在回收站的文件会失败。查看信息既不下载内容，也不改变共享设置。收件人能不能打开链接，仍然没有验证。Gmail 集成在读取附件来源之前，会先检查云端硬盘和 Gmail 确认的是同一个账号。

### `co gdrive get <#>`：下载

```bash
co gdrive get 3 --listing <listing-id>                       # into the current directory
co gdrive get 3 --listing <listing-id> --to ~/Downloads      # into a directory
co gdrive get 3 --listing <listing-id> --to notes.md         # to an exact path
co gdrive get 1A2b3C4d5E6f7G8h        # by full file id
```

Google 文档、表格和幻灯片本身没有文件内容，所以下载时会**导出**，并带上对应的扩展名：

| 云端硬盘里 | 下载为 |
| --- | --- |
| Google 文档 | Markdown（`.md`） |
| Google 表格 | CSV（`.csv`，第一个工作表） |
| Google 幻灯片 | PDF（`.pdf`） |
| Google 绘图 | PDF（`.pdf`） |

其他文件都逐字节原样下载。文件夹和表单完全没有导出格式，这时命令会失败，而不会写出一个损坏的文件。快捷方式会解析到它指向的文件。

本身有内容的文件（例如视频）会边下载边写入磁盘：

- 先写到 `NAME.part`，只有大小和 md5 都与云端硬盘给出的一致时，才改名为 `NAME`。不一致的 `.part` 会被删除，命令会说明这一点。
- 每 5 秒在 stderr 上打印一行，显示已下载的大小、速度和剩余时间（`1.2 GB of 3.7 GB (32%), 41.0 MB/s, 62 s left`）；stdout 只保留结果。`--quiet` 会关闭这些行。
- 中断了，或者被杀掉了？再运行同一条命令：它会找到 `.part`，只向云端硬盘请求剩下的部分（`Range`）。
- 60 秒没有数据或连接断开时，它会从磁盘上已有的位置重新连接，最多连续 5 次。之后以退出码 1 停止，说明 `.part` 在哪里，并打印继续下载的命令。

```bash
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage          # progress on stderr
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage --quiet  # no progress lines
```

已有的文件绝不会被替换：如果名称已被占用（或是一个符号链接），下载会保存为 `name-1.ext`、`name-2.ext`……打印的路径会告诉你是哪一个。只使用云端硬盘名称的最后一段，所以以 `../../.zshrc` 为名共享的文件，会以 `.zshrc` 存进你的 `--to` 文件夹。

要把云端硬盘文件直接放进一封还没发送的 Gmail 草稿，请保留当前的云端硬盘列表，并使用它的行号：

```bash
co gmail draft list               # select an existing draft independently
co gdrive list -n 20
co gmail draft attach <draft-id> <Drive-file-id> --drive
co gmail draft attach <draft-id> <Drive-file-id> --drive --link
```

第一种形式把文件读入 Gmail 草稿，不在本地写副本。链接形式既不改变云端硬盘的内容，也不改变共享权限。

### `co gdrive list --all`：全部文件，附校验和

`co gdrive list` 显示最近的 20 个文件。加上 `--all` 会一直翻到最后一页，再用筛选条件缩小范围：`--type video`（或 image、audio、pdf、folder、doc、sheet、slides，或某个 MIME 类型），`--in <folder-id>` 只看一个文件夹，`--mine` 只看这个账号拥有的文件。`--json` 为每个文件打印一个对象，只要云端硬盘有数据，就带上 `md5`、`sha256` 和 `owned_by_me`；`co gdrive info` 也包含这些字段。

```bash
co gdrive list --all --type video --mine --json | wc -l
```

### `co gdrive verify <files...>`：云端硬盘上已经有了吗？

删除本地副本之前，逐个检查。当这个账号拥有名称、大小和 md5 都相同的云端硬盘文件时，结果是 `on_drive`；相同内容只存在于别人的文件里时是 `shared_copy`，对方删除后它就没了，所以不算备份；同名文件的内容不同时是 `differs`；其他情况是 `missing`。它只读取，不改动，并且只有每个文件都是 `on_drive` 时才以退出码 0 退出。

```bash
co gdrive verify ~/video-work/*.mp4 --json
co gdrive verify clip.mp4 --in <folder-id>
```

### `co gdrive share <id> <email>` 和 `co gdrive access <id>`：共享

`share` 会立刻让一个人能访问某个文件或文件夹，身份是 `reader`（默认）、`commenter` 或 `writer`。除非加上 `--no-notify`，云端硬盘会给对方发邮件。`access` 列出谁能打开它，只读取，不改动。

```bash
co gdrive share <folder-id> intern@example.com --role writer
co gdrive access <folder-id>
```

### `co gdrive put <path>`：上传

```bash
co gdrive put report.pdf
co gdrive put ./out/report.pdf --name "Q3 Report.pdf"
```

上传到你云端硬盘的根目录，并打印链接。命令会读取本地文件，用云端硬盘的可续传上传协议发送，所以上传大文件时不受 MCP 载荷或模型上下文窗口的限制。

### `co gdrive rm <#>`：移到回收站

```bash
co gdrive rm 3 --listing <listing-id>
```

把文件移到云端硬盘的回收站。它**不会**被永久删除；如果弄错了，可以在 drive.google.com 恢复。

## 接到管道

在终端里看到的是 Rich 表格，过长的列会截断。输出到管道时，每个文件是一行，用制表符分隔，依次是 `name`、`type`、`size`、**完整的文件 ID**，以及 `get` 使用的**行号**。原来的四列位置不变，行号是第五列：

```bash
co gdrive list -n 100 | cut -f4      # just the ids
co gdrive search report | cut -f1    # just the names
```

这些命令最后还会打印一行提示，它不是文件行。解析时请先筛选出有五个制表符分隔字段的行：

```bash
co gdrive list | awk -F '\t' 'NF == 5 { print $4 }'
```

提示里给出的是完整 ID。行号仍然在第五列，使用时需要打印出来的列表 ID。解析制表符分隔的行时，请滤掉元数据行和提示行。

## 在智能体里使用

```python
from connectonion import Agent, GDrive

agent = Agent("assistant", tools=[GDrive()])
agent.input("What did I change in Drive this week?")
```

或者直接调用：

```python
drive = GDrive()
drive.list_files(last=20)
drive.search_files("report")
drive.download("1A2b3C4d5E6f7G8h", dest="downloads")   # inside the project
GDrive(allow_external_downloads=True).download("1A2b3C4d5E6f7G8h", dest="~/Downloads")
drive.upload("report.pdf")
```

## 故障排查

| 退出码 / 结果 | 恢复命令 |
| --- | --- |
| 0，列表或搜索结果 | `co gdrive get <full-file-id>` |
| 0，搜索没有结果 | `co gdrive list` |
| 1，缺少权限 | `co auth google` |
| 1，行号不存在或缓存无法读取 | `co gdrive list` |
| 1，要上传的文件不存在 | `co gdrive put <path to an existing file>` |
| 1，服务商、连接或本地读写失败 | `co gdrive list` |
| 2，缺少下载参数 | `co gdrive get --help` |

服务商的错误正文不会显示。没有收到上传响应，不能说明上传失败。再次上传之前，请先查看最新的列表，避免重复。打印的恢复命令在管道里仍然可见。

- **"Google account not connected"** → 运行 `co auth google`。
- **"Google Drive permission missing"** → 你的令牌早于云端硬盘支持；再运行一次 `co auth google` 重新授权。
- **`No file #N in your last listing`** → 行号超出范围，或列表已经变了；运行 `co gdrive` 刷新编号。
- **在云端硬盘里能看到，但搜索不到** → 云端硬盘匹配的是词的开头，不是任意一段文字。试试名称里某个词的开头。

## 常见问题

### `co gdrive` 是 Google Drive CLI 吗？

是。`co gdrive` 就是 ConnectOnion 里的 Google Drive CLI，也叫 gdrive CLI。运行 `co auth google` 之后，你可以在终端里搜索、下载和上传，也可以让 Claude Code 或 Codex 运行同样的命令。

### 这个 gdrive CLI 能上传和下载大文件吗？

能。`co gdrive get` 把文件边下载边写入磁盘，先写成 `.part` 文件，中断后用 Range 续传，卡住时会重试，并在改名之前核对大小和 md5。`co gdrive put` 从本地文件上传，使用云端硬盘的可续传上传协议。

### 为什么用 CLI，而不是把文件放进模型的上下文？

CLI 读写的是本地文件。文件内容不必经过 MCP 载荷，也不必放进模型的上下文窗口，所以上传或下载大文件不受这些上限约束。

## 另请参阅

- [`co gmail`](/cli/gmail)：用同样的方式操作你的 Gmail 邮箱
- [Google 集成](../integrations/google.md)：申请了哪些 OAuth 权限
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
