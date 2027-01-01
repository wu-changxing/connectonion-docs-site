---
title: "co skills：发现、导入和链接智能体技能 | ConnectOnion"
description: "发现并导入你的技能库，把内置技能链接到编程智能体，并查看由初始化维护的命令索引。"
heading: "co skills：发现和导入技能"
source: "5e5d0cbfe69b"
anchors: ["quick-start","why","which-tier-travels","commands","co-skills-discover","co-skills-copy-ltnamegt","co-skills-link","co-skills-index","co-skills-manifest","co-skills-list","sources","index-format","how-it-composes","see-also"]
---

扫描你各个 AI 编程智能体（Claude Code、Codex、Cursor、Kiro）里的技能文件，把想要的导入 `~/.co/skills/`，让 ConnectOnion 也能使用。

如果技能要求智能体搜索网页，可以运行[面向 AI 智能体的网页搜索 CLI](/cli/search)。

## 快速开始

```bash
# Scan every known agent skill directory
co skills discover

# Pull a discovered skill into ~/.co/skills/
co skills copy ship-feature

# Or into this project, which is the tier a deploy carries
co skills copy ship-feature --to-project

# See what's already imported
co skills list

# Link ConnectOnion's own skills into Claude Code and Codex
co skills link

# Tell Claude Code and Codex that co exists (co init does this for you)
co skills index
```

四个初始化入口（`co init`、`co init ./`、`co create`、`co setup`）已经会链接内置技能并刷新命令索引。只想修复其中一部分时，再用这些单独的命令。用户技能库默认在 `~/.co/skills/`；进程里明确设置的 `AGENT_CONFIG_PATH` 会为查找、导入、清单和运行时加载选用另一个全局目录。

## 为什么需要它

你为某个工具（例如 Claude Code）写的技能，通常放在那个工具自己的目录里，比如 `~/.claude/skills/`。`co skills` 给了 ConnectOnion 一条正规的导入途径：

- `co ai` 从 `.co/skills/` 和 `~/.co/skills/` 加载项目和用户的 ConnectOnion 技能。
- 运行时的 `skills` 插件也能直接加载 Claude 的技能，但导入到 `~/.co/skills/` 之后，发布和清单生成会更一致。
- `co setup` 会替你依次完成查找、复制和生成清单。

```
~/.claude/skills/<name>/SKILL.md   ─┐
~/.codex/skills/<name>/SKILL.md    ─┤
~/.cursor/rules/<name>.mdc         ─┼─→  co skills discover  →  ~/.co/skills/index.json
~/.kiro/steering/<name>.md         ─┤                              │
~/.co/skills/<name>/SKILL.md       ─┘                              ▼
                                                          co skills copy <name>
                                                                   │
                                                                   ▼
                                                      ~/.co/skills/<name>/SKILL.md
                                                      (now visible to co ai, skills plugin, publishing)
```

发布是另外一个需要明确执行的操作：`co announce` 会列出资料里的技能元数据；`publish: true` 还会包含技能正文和配套文件。

## 哪一层会随项目走

`~/.co/skills/` 是你的技能库，这台机器上的每个项目都能用里面的技能，但它不属于项目部署的内容。部署只会带上**项目自己**的 `.co/skills/`，别的都不带。`Deploys` 那一列说的就是这个意思：

```
Name           Where     Deploys
ship-feature   user         ✗      in your library, stays here
greet-visitor  project      ✓      in .co/skills/, goes with the deploy
```

`--to-project` 会复制到会随项目走的那一层：

```bash
co skills copy ship-feature --to-project    # → ./.co/skills/ship-feature/
```

技能自己的文件会一起带上，因为技能是一个目录，不是单个 markdown 文件；但不管技能自己的 `.gitignore` 怎么写，`.env*` 和私钥绝不会带上。

自动生成的 `index.json` 记录技能从哪里来，`agent.json.skills` 则记录发布所需的技能元数据。

## 命令

### `co skills discover`

遍历所有已知的技能根目录，解析 YAML front matter（`name`、`description`），过滤掉带插件命名空间的条目（名称里有 `:`），并把索引写入 `~/.co/skills/index.json`。

```bash
co skills discover
```

**输出：**

```
                Discovered skills (57)
┏━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳────────────────────────────┓
┃ Name                  ┃ Source ┃ Description                ┃
┡━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇────────────────────────────┩
│ ship-feature          │ claude │ Ship a feature end-to-end… │
│ frontend-test         │ claude │ Use browser agent to test… │
│ tweet                 │ claude │ Post a tweet or thread to… │
│ ship-feature          │ codex  │ Ship a feature end-to-end… │
│ ...                   │        │                            │
└───────────────────────┴────────┴────────────────────────────┘
Index written to /Users/you/.co/skills/index.json
```

**选项：**

| 选项 | 说明 |
| --- | --- |
| `--no-save` | 只打印表格，不更新 `index.json` |
| `--json` | 打印原始的索引 JSON，而不是表格 |
| `--include-namespaced` | 包含带插件命名空间的技能（名称里有 `:`），默认会过滤掉 |

### `co skills copy <name>`

把找到的技能从来源目录复制到 `~/.co/skills/<name>/`。如果技能来源是一个目录（Claude/Codex 通常如此），和 `SKILL.md` 放在一起的所有文件也会复制（README、辅助脚本等）。

```bash
co skills copy ship-feature
co skills copy ship-feature x-reply tweet
co skills copy --all                # Copy every discovered skill
co skills copy --all --source claude  # Copy every Claude skill only
co skills copy --all --force        # Refresh all, overwriting existing
```

如果同名技能出现在多个来源里（例如 `~/.claude/skills/` *和* `~/.codex/skills/` 里都有 `ship-feature`），命令会拒绝执行，并请你指明用哪一个：

```bash
co skills copy ship-feature --source claude
```

加上 `--all` 时，会按 **`SOURCES` 优先级顺序**自动解决重名：`co-project` > `co-user` > `claude` > `codex` > `cursor` > `kiro`。每个技能名称只复制一次，取自它所在的优先级最高的来源。

**选项：**

| 选项 | 简写 | 说明 |
| --- | --- | --- |
| `--all` | `-a` | 复制找到的所有技能（按来源优先级去重） |
| `--source` | `-s` | 指定来源：`claude`、`codex`、`cursor`、`kiro`、`co-user`、`co-project` |
| `--force` | `-f` | 覆盖目标位置已有的技能 |

### `co skills link`

这是反方向的操作。`discover`/`copy` 把技能从你的智能体工具里**拉进来**；`link` 则把 ConnectOnion 的**内置**技能**推出去**，这样 Claude Code 和 Codex 就能使用 `co browser`、`co gmail`、`co gdrive` 等命令，你什么都不用写。

```bash
co skills link
co skills link --only co-discord
co skills discover --no-save
```

Discord 技能也随 `co ai` 提供。需要项目副本时，请用 `co copy co-discord`。例如，列表的一部分可能是这样：

```
                     Linking bundled skills
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┓
┃ Skill                          ┃ claude         ┃ codex          ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━┩
│ browser-workflow-skill-builder │ linked         │ linked         │
│ co-browser                     │ linked         │ already linked │
│ co-discord                     │ linked         │ linked         │
│ co-mail-and-drive              │ linked         │ linked         │
│ install-connectonion           │ linked         │ linked         │
│ ship-feature                   │ already linked │ already linked │
└────────────────────────────────┴────────────────┴────────────────┘
```

目标是 `~/.claude/skills/` 和 `~/.codex/skills/`，但只针对已经安装的工具：如果没有 `~/.codex`，Codex 会显示为 `no .codex, skipped`，不会创建任何东西。可以放心重复运行，ConnectOnion 升级后新增的技能就是这样拿到的。

**它会保留你自己的目录，以及指向其他来源的正常链接。** 如果 `~/.claude/skills/co-browser/` 是真正的目录而不是链接，那就是你自己的同名技能，会原样保留（显示为 `exists, not ours — skipped`）。已删除的安装留下的失效链接会自动修复。要明确替换已有的目录或正常的链接，请加上 `--force`。

在 macOS 和 Linux 上，这些都是符号链接，所以升级 ConnectOnion 会直接更新技能。Windows 上的符号链接需要开发者模式或管理员权限，所以改为复制文件。重复运行时会保留已有的副本；使用 `co skills link --force` 之前请先检查这些副本，因为它也会替换你自己的同名目录。

| 选项 | 说明 |
| --- | --- |
| `--only NAME` | 按完整名称只链接一个内置技能，其他链接不变。 |
| `--force` | 替换你自己的目录（破坏性操作） |

### `co skills index`

智能体只有在已经觉得自己需要某个技能时，才会加载它。以前没有任何东西告诉 Codex 或 Claude Code 有 `co` 这个命令，所以问一句“我的 Linear 看板上还有哪些没做完？”，它们就去开浏览器了。`co skills index` 会把所有顶层 `co` 命令生成一份简短清单，写进这些工具每次会话都会读取的文件：

| 工具 | 文件 | 什么时候写入 |
| --- | --- | --- |
| Codex | `~/.codex/AGENTS.md` | `~/.codex` 存在时 |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude` 存在时 |

```bash
co skills index            # write or refresh the block
co skills index --remove   # take it out again
```

这段内容放在带有已安装版本号的标记之间，标记以外的内容绝不会改动：

```markdown
<!-- co:begin 1.9.2 -->
## ConnectOnion (`co`) — generated by `co init`; refresh: `co skills index`; remove: `co skills index --remove`
- You have `co`, the ConnectOnion CLI. Below is every top-level command.
- For outside services (...), handing work to someone or another machine, or memory: run `co commands` and read `co <cmd> --help` before using a browser or writing a script.
- Don't look for credentials yourself: run the command; if a key is missing, it says how to add it.

co linear — Linear issues from the terminal, with your personal API key: list, read, search, create, update, comment.
...
<!-- co:end -->
```

它由 CLI 自身生成：每条可见的顶层命令占一行，隐藏和弃用的命令不列出，实验性的会注明，所以它不会和 `co` 的实际情况脱节。子命令仍然看 `co <cmd> --help`。大约 56 行，约 1,100 个 token。

有三种机制让它保持最新，用的都是同一个函数：

- `co init`、`co init ./`、`co create` 和 `co setup` 会写入它，并运行 `co skills link`；重复运行会补上缺失的部分，不会替换你自己的技能目录。
- 每次启动智能体（`host()`，所以 `co ai` 也算）时，如果版本标记和已安装的版本不同，就会刷新，每改动一个文件打印一行。内容已经是最新时，只会读一下标记。既没有 `~/.codex` 也没有 `~/.claude` 的服务器（`co deploy --to` 的主机、Docker、CI）绝不会被改动。
- `co doctor` 会在 **Skills → Command index** 下报告缺失或过期的内容，并给出 `Next: co skills index`。

如果文件是由这条命令创建的，而且里面没有别的内容，`--remove` 会删除整个文件；否则只移除这一段。

### `co skills manifest`

从一个技能目录生成技能元数据，并合并到 `agent.json["skills"]`。发布流程用的是它，而不是临时去解析技能的 front matter。

```bash
# Default: scan ~/.co/skills/ → merge into ~/.co/agent.json
co skills manifest

# Scan a different directory
co skills manifest --path ./skills

# Optional standalone JSON export for debugging
co skills manifest -o ./skills-metadata.json

# Merge into a specific agent.json (replaces skills[], strips signature)
co skills manifest --path ./skills -o agent.json

# Print to stdout instead of writing
co skills manifest --stdout
```

**默认值**：

- `--path` → `~/.co/skills/`
- `--out` → `~/.co/agent.json`

`index.json` 和 `agent.json` 用途不同：

- `index.json`：技能*从哪里来*（所有智能体目录里的来源路径），由 `discover` 写入
- `agent.json.skills`：*你的技能库里*有什么，采用发布所需的格式

合并到 `agent.json` 时，之前的 `signature` / `signer` 字段会被移除，因为内容变了，必须重新签名。新条目使用 `publish: false`；刷新时会保留已有的发布选择、每个技能的额外元数据，以及手动维护、正文不在这个技能库里的条目。

**输出格式：**

```json
[
  {"name": "ship-feature", "description": "Ship a feature end-to-end...", "publish": false},
  {"name": "tweet", "description": "Post a tweet or thread to X...", "publish": false}
]
```

**选项：**

| 选项 | 简写 | 说明 |
| --- | --- | --- |
| `--path` | `-p` | 要扫描的技能目录（默认 `~/.co/skills/`） |
| `--out` | `-o` | 输出文件（默认合并到 `~/.co/agent.json`）；如果不是 `agent.json`，则写成独立的 JSON |
| `--stdout` |  | 把 JSON 打印到 stdout，不写入文件 |

### `co skills list`

列出 `~/.co/skills/` 里目前安装的技能。只输入 `co skills`、不带子命令时，默认运行的就是它。

```bash
co skills list
```

## 来源

| 来源 ID | 根目录 | 文件布局 |
| --- | --- | --- |
| `co-project` | `./.co/skills/` | `<name>/SKILL.md` |
| `co-user` | `~/.co/skills/` | `<name>/SKILL.md` |
| `claude` | `~/.claude/skills/` | `<name>/SKILL.md` |
| `codex` | `~/.codex/skills/` | `<name>/SKILL.md` |
| `cursor` | `~/.cursor/rules/` | `<name>.mdc` |
| `kiro` | `~/.kiro/steering/` | `<name>.md` |

不存在的根目录会直接跳过，不作提示。要支持新的智能体，只需扩展 `connectonion/cli/commands/skills_commands.py` 里的 `SOURCES` 表。

## 索引格式

`~/.co/skills/index.json`：

```json
{
  "generated_at": "2026-05-13T20:45:00+00:00",
  "sources": ["co-project", "co-user", "claude", "codex", "cursor", "kiro"],
  "skills": [
    {
      "name": "ship-feature",
      "description": "Ship a feature end-to-end — update tests, docs, docs-site, then release to PyPI…",
      "source": "claude",
      "path": "/Users/you/.claude/skills/ship-feature/SKILL.md"
    }
  ]
}
```

这个索引是**缓存，不是数据库**：每次运行 `discover` 都会重新生成，所以过期的条目会自动消失。

## 各部分如何配合

```
co skills discover                              ← scan agent dirs → index.json
co skills copy --all                            ← materialize ~/.co/skills/
co skills manifest                              ← merge skill metadata into ~/.co/agent.json
co ai                                           ← auto-loads .co/skills/ and ~/.co/skills/
co setup                                        ← run the full setup sequence
publish workflow                               ← sign + announce ~/.co/agent.json
```

运行 `co skills copy` 之后，`co_ai` 的技能加载器（`cli/co_ai/skills/loader.py::discover_skills()`）会自动把这个技能识别为用户级技能。运行时的 `skills` 插件也会按优先级依次查找 `.co/skills/`、`.claude/skills/`、`~/.co/skills/` 和 `~/.claude/skills/`。

## 相关页面

- [co copy](/cli/copy)：复制内置的工具、插件、技能和提示词（命令不同，思路相似）
- [技能概览](/features/skills)：技能如何扩展智能体
- [skills 插件](/useful-plugins/skills)：运行时自动发现

在预览版 1.9.3rc26 里，重新运行初始化还会刷新那些指向旧版 ConnectOnion 安装包的内置技能符号链接。个人技能目录，以及指向安装包目录之外的链接，都会保留。本地资料缺少的字段会补上默认值；无效的技能元数据会保留，并告诉你怎么修复。四个入口命令共用这套准备流程。
