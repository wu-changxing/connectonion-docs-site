---
title: "Obsidian CLI：列出、读取和搜索笔记（co obsidian） | ConnectOnion"
description: "可离线使用的 Obsidian CLI。列出笔记库，读取和搜索笔记，新建或追加内容前先预览。适合 Claude Code 和 Codex。"
heading: "Obsidian CLI（`co obsidian`）"
source: "ddb0e7655b2a"
anchors: ["choose-what-may-be-read","changed-notes-and-live-source-reads","create-or-append-a-note"]
---

`co obsidian` 会找到本地的笔记库，并在所选文件夹里列出、读取和搜索 Markdown 笔记。`create` 和 `append` 用于明确的写入，并且和预览绑定。这些命令离线运行，不需要模型。不带子命令运行时，会列出在 Obsidian 里登记过的每个笔记库，包括当前不可用的。`co obsidian --help` 只显示命令概览，不读取登记信息，也不读取任何笔记。

在智能体项目里运行 `co copy co-obsidian`，可以安装可选的使用技能，它说明怎样选择命令和从错误中恢复。运行 `co obsidian <command> --help` 查看选项和示例。

## 选择可以读取的范围

所有示例都使用占位名称和虚构的文字。请换成你已授权的笔记库，以及相对于它的文件夹。找到一个笔记库，不等于获准读取整个笔记库。名称必须唯一；用路径可以消除名称的歧义。

```sh
co obsidian
co obsidian vaults
co obsidian vaults --json
co obsidian ls --vault 1
co obsidian ls --vault Personal --folder 1
co obsidian read 1
co obsidian ls --vault "<vault-path>" --folder "<folder>" --ids
co obsidian read "<folder>/<note>.md" --vault "<vault-path>" --folder "<folder>"
co obsidian search "<terms>" --vault "<vault-path>" --folder "<folder>" --json
```

`co obsidian` 和 `co obsidian vaults` 都会列出所有登记过的笔记库，以及名称、路径、是否可用和打开状态。它们读取笔记库的登记信息，不会打开或改动笔记。带编号的输出会把笔记库的对应关系保存在笔记库之外，保留 15 分钟；`co obsidian vaults --json` 不保存。`Next` 会针对第一个可用的笔记库给出一条命令：保存了行号就用行号，否则用路径。`--vault` 也可以使用唯一的笔记库名称或路径。`available` 表示登记的路径存在并且是目录；读取权限由笔记命令检查。`open` / `not open` 是 Obsidian 记录的应用状态；没有打开的笔记库，CLI 仍然可以读取。列表为空也算成功。在 Obsidian 里打开一个笔记库就会登记它，也可以用 `--vault` 直接使用已授权的路径。读取登记信息失败时，会报告错误并给出恢复命令，而不会假装列表是空的。

不加 `--folder` 时，`ls` 显示笔记库根目录下的文件夹和 Markdown 文件名，不打开笔记。`Next` 会针对列出的第一个文件夹给出一条命令。以点开头的文件夹排在其他文件夹后面。如果所选文件夹是空的，`Next` 会回到笔记库的文件夹列表。`ls` 使用最近一次的笔记库列表，以及所选笔记库最近一次的文件夹列表。行号保留 15 分钟，过期后请重新列出。如果文件夹的名字就叫 `1`，请写 `./1`。笔记库列表或文件夹列表的前 500 项有行号可用，每一项都可以用路径选择。

重复使用 `--folder` 可以选择多个文件夹。`.` 表示有意选择整个笔记库。`.obsidian`、`.trash`、`.git`、符号链接和跳出范围的路径始终排除在外。不要为了绕过失败而扩大用户选择的范围。限定了范围的笔记命令只在所选文件夹里建立索引和解析链接。如果某个链接在这些文件夹里找不到目标，`read --json` 会让它的 `resolved_path` 保持为 `null`。

浏览、读取笔记和缓存的行，都使用同一组经过验证的笔记库和文件夹路径。如果选择之后某一级上层目录被改指到别处，命令会拒绝变化后的位置，而不会去读取另一个笔记库的笔记。如果是你有意移动了笔记库，请重新列出。

选定文件夹后，`ls` 默认显示最近修改的 20 篇笔记，用 `-n` 最多可以显示 250 篇。带编号的行显示文件名，重名时会加上能区分的上级路径。用 `--ids` 查看相对于笔记库的完整路径。`search` 要求每个词都匹配，范围包括标题、正文、标签、属性和链接；查询里用引号括起来的短语作为整体匹配。它没有 `--tag` 或 `--property` 参数。请先搜索候选笔记，再用 `read --json` 查看 frontmatter、标签和解析后的链接，然后才断定某个字段匹配。在终端里，每个结果会一起显示标题、相对路径、UTC 修改时间、匹配的字段和摘录。

在终端里，`read` 先显示标题和相对于笔记库的路径，再显示属性和排版后的 Markdown。用 `--raw` 查看原始 Markdown。stdout 接到管道或重定向时，默认输出原始 Markdown。`--json` 返回完整的笔记记录。`Next` 会在 stderr 上单独一行给出一条搜索命令，使用相同的文件夹，并尽可能使用唯一的登记名称。如果只是要一个已授权文件的原始文字，直接读取文件就够了。涉及 Obsidian 结构的问题，请使用 CLI 的元数据解析。两种方式都不允许扩大范围。

笔记列表会把行号保存在笔记库之外，保留 15 分钟。`co obsidian read 1` 使用最近一份笔记列表和它保存的范围。笔记编号来自 `ls --folder` 或 `search`。可以复制它建议的读取命令，或加上 `--listing <id>` 来使用某一份指定的列表。如果笔记编号和 `--vault` 一起用，也要加上 `--folder`。明确给出的范围参数必须和原来的笔记库、文件夹一致。笔记库和文件夹的行号用于 `ls`。脚本请使用明确的路径。JSON 不改动行号缓存，并把 `Next` 打印到 stderr。不指定文件夹时，`ls --json` 返回 `vault`、`folders` 和 `notes` 的文件名。帮助里的示例用 `Personal` 作为笔记库名，用 `Course` 作为文件夹名，请换成你自己选择的范围。没有写 `--vault` 的示例，假定只有一个可用的笔记库，或已经保存了笔记列表。如果按文件夹操作的示例找到多个笔记库，请加上 `--vault`，写上你选择的名称或路径。

## 变化的笔记与实时读取来源

另外还有两条只读命令，顶层字段和 Asana 来源 CLI 一样。它们离线运行，不写任何文件：不保存正文、快照、游标、列表缓存或来源登记。

```sh
co obsidian changes --since 2026-11-20T00:00:00Z --vault Personal --folder Course --json
co obsidian show "<id-from-changes>" --vault Personal --folder Course --json
co obsidian show Course/Note.md --vault Personal --folder Course --json
```

两次调用都请使用已授权的笔记库和文件夹**路径**；同一个笔记库里有多个文件夹时，重复使用 `--folder`。即使只有一个可用的笔记库，也必须给出文件夹。`.` 表示有意选择整个笔记库，绝不能当作出错时的退路。这些命令不使用临时行号。

手动操作时如果想写得短一些，`show` 也接受 `changes` 打印的、相对于笔记库的 `path`，例如 `Course/Note.md`。路径里有空格时请加引号。如果路径以短横线开头，或看起来像 ID 或引用，请在前面加 `./`。打印的下一条命令，在给人看的输出里使用 `./` 加这个路径，在 JSON 输出里使用稳定的 ID。两种形式都经过相同的文件夹检查、只读取一个文件，并返回同一个稳定的 `id`；不需要行号缓存。保存下来的引用仍然使用绑定了笔记库的那个 ID，而不是路径或行号。

`changes` 返回 `{"since": "…", "until": "…", "items": […]}`。每个条目有 `id`、`title`、`time`、`path`、`folder` 和 `link`。它只检查文件名和修改时间，不打开任何 Markdown 正文。条目从旧到新排列，时间相同时按相对路径排序。文件夹重叠时不会重复列出。扫描失败会返回错误，绝不会给出不完整的 JSON。

`--since` 必须带时区，并且不能是将来的时间。`until` 在扫描来源之前就已确定。两端都包含在内，所以调用方可以放心地重复处理边界上的条目。成功处理完整份结果之后，调用方可以保留 `until` 供下次读取使用，并按 `id` 和 `time` 去重。这些命令自己不保存游标。在 `until` 之后编辑的文件，留到以后的调用再处理。时间戳在将来的文件，要等时钟走到那个时间。没有改变 mtime 的编辑（某些导入或恢复操作就是这样）无法可靠地检测出来；需要重新检查这类文件时，请用更大的时间范围再扫描一次。这是对文件系统的扫描，不是完整的事件日志。已删除的文件不会出现，也没有删除记录。

`show --json` 返回 `id`、`title`、`text`、`author`、`time` 和 `link`，另有 `path`、`folder`、`properties`、`tags` 和 `links`。`text` 是当前完整的 Markdown，包括 frontmatter 和原来的换行符。`title` 是去掉 `.md` 的文件名。`author` 取自非空的文本属性 `author`，否则为 null；其他形式的作者信息保留在 `properties` 里。它不能证明账号所有者的身份。标签包括 frontmatter 里的和正文里的。链接保留目标和别名，但不解析：绝不读取链接的笔记、嵌入内容和附件。`show` 只读取所选的笔记，所以另一篇 YAML 有误的笔记不会影响这次读取。

ID 是一个 SHA-256 值，由规范化的笔记库路径、一个冒号，以及相对于笔记库的、经过百分号编码的笔记路径（正斜杠保持原样）计算得出。编辑内容不会改变它。它不是内容哈希，也不是访问令牌。移动笔记库或重命名笔记会改变 ID；替换同一路径下的文件则不会。不要用这个 ID 推断重命名历史。实时引用写作 `obsidian:<id>`：调用 `show` 之前请去掉开头的来源前缀，并单独传入保存过的、已批准的范围。旧的引用读到的是当前文件。文件不存在、已移动、无法访问或不在范围内时，会明确失败，没有历史副本可以代替。把返回的时间和当初引用时的时间对比，可以看出有没有变化，但受上面所说的 mtime 限制。

`link` 使用 Obsidian 的[按路径打开 URI](https://help.obsidian.md/Extending+Obsidian/Obsidian+URI)，其中的绝对路径经过编码。返回这个链接不会打开 Obsidian，也不会授予访问其他范围的权限。JSON 写到 stdout；后续命令和错误写到 stderr。退出码 0 表示成功（变化列表为空也算），1 表示来源没有读取完整，2 表示输入或范围无效。

这些命令为 REM 提供 Obsidian 来源 CLI。REM 作为调用方，传入用户批准的范围，记录自己的游标，并处理不可用的来源。夜间收集、实时引用的跳转和端到端审查，都属于 REM 集成的部分。

## 新建笔记或追加内容

请使用已经存在的所选文件夹，以及相对于笔记库的 `.md` 路径。先预览：

```sh
co obsidian create Course/Plan.md --vault Personal --folder Course --content 'Draft plan'
co obsidian append Course/Plan.md --vault Personal --folder Course --content 'Review complete'
```

每条命令都会打印所选路径、字节数、拟写入的文字，以及一条带有 `--yes --expect <hash>` 的 `Next` 命令。看过预览之后，原样复制那条命令就会写入。只加 `--yes` 会被拒绝。这个哈希绑定了操作、规范化的笔记库、所选文件夹、上级目录的身份、目标路径、输入文字和原文件的版本。其中任何一项变了，都需要重新预览。成功追加了非空内容之后，那次追加的确认码不能再用。

`create` 从不覆盖已有文件，也从不创建上级目录。内容为空时可以创建空笔记。`append` 要求目标是已经存在的、可写的 UTF-8 普通笔记文件；它保留原来的字节和 frontmatter。需要时，它会在新增文字之前插入一个换行（笔记里用的是 CRLF 就用 CRLF，否则用 LF）。追加的内容为空时，什么都不做。符号链接、有硬链接的追加目标、排除的目录，以及所选范围之外的路径，都会被拒绝。

运行 `ls --folder` 或 `search` 之后，`co obsidian append 1 --content 'Review complete'` 可以在保存的范围内预览对某一行笔记的追加。确认命令使用明确的笔记库、文件夹和笔记路径。行号加 `--yes` 会被拒绝；行号过期时请重新列出，不要猜测它指向什么。

每次预览或确认写入，都使用为那条命令验证过的笔记库和文件夹。如果验证时发现路径被改指到别处，请重新选择路径，再预览一次。

多行内容请通过管道传入 UTF-8 输入。在终端里使用 `--content -` 却没有接管道时会被拒绝，而不是等你输入：

```sh
printf '# Plan\n\nReview complete.\n' | co obsidian create Course/Plan.md --vault Personal --folder Course --content -
```

请把完全相同的字节通过管道传给打印出来的确认命令。`--json` 在 stdout 上返回结构化的预览或结果，并把恢复命令和下一条命令写到 stderr。预览不会创建文件、目录、回执或写入缓存。预览里包含拟写入的内容，分享输出之前请先检查。

保存笔记只支持 macOS 和 Linux。不支持的平台会拒绝写入；Windows 上的写入还没有实现。暂存文件会先落盘再发布。create 发布时不会替换已有的名称。append 用完整的新文件替换目标，并保留它的权限位；这种替换不保留 inode、所有者、扩展属性和 ACL。如果必须保留这些元数据，请不要使用 append。一把非阻塞的目录锁让这些 CLI 写入依次进行，发布之前还会再次检查原内容和范围。确认写入时，请暂停其他编辑器或同步工具，因为它们仍然可能写入这个文件，导致改动丢失。这不是能防住任意外部写入程序的文件系统事务。写入中断或失败之后，请先读取目标再重试。

退出码 0 表示预览、写入或无操作已完成。退出码 1 包括文件不可用、写入失败和预览过期。退出码 2 包括参数无效、缺少确认或路径不安全。恢复操作始终在所选范围之内。
