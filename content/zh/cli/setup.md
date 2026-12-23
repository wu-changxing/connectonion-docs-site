---
title: "co setup：定制智能体资料、导入技能 | ConnectOnion"
description: "定制 co init 创建的资料，导入你的技能库，修复本地编程智能体的集成，不会替换你自己的技能。"
heading: "co setup：定制资料、导入技能"
source: "6da5260f966e"
anchors: ["what-setup-prepares","preserve-edits-or-recreate-the-profile","import-a-skill-library","authentication-and-recovery","options"]
---

`co init` 会准备好本地身份、默认资料、内置技能的链接和编程智能体的命令索引。`co setup` 用来定制这份资料，并导入你放在其他编程工具里的技能。

```bash
co setup --name my-alias --bio "What I work on"
```

`--no-skills` 会跳过技能库的查找、复制和清单生成，但仍会修复身份、默认资料、内置技能链接和命令索引。

只想准备这套本地集成、不导入技能库时：

```bash
co setup --no-skills
```

## setup 会准备什么

| 项目 | 行为 |
| --- | --- |
| `~/.co/keys/` | 沿用本机身份；没有时创建一个 |
| `~/.co/keys.env` | 文件缺失时补上，不更换身份；新身份会尝试获取托管 key 的授权 |
| `~/.co/agent.json` | 没有资料时创建；明确写了 `--name` 和 `--bio` 时只更新这两个字段 |
| 内置技能链接 | 链接到已安装的 Codex 和 Claude Code；保留你自己的技能目录 |
| 自动生成的命令索引 | 刷新编程智能体说明文件里带标记的那一段；保留你自己写的文字 |
| `~/.co/skills/` | 查找并导入你的技能库，除非加了 `--no-skills` |
| `agent.json.skills` | 根据技能库生成元数据，保留已有的发布选择 |

setup 在当前的 CLI 进程里完成这些准备，不需要 PATH 上另外装一份 `co`。即使身份已经存在，每次运行也都会检查有没有缺失的部分。

默认的全局目录是 `~/.co/`。进程里明确设置的 `AGENT_CONFIG_PATH` 会同时决定身份、资料和用户技能库的位置；`co skills` 和运行时的 skills 插件读取的是同一个技能库。全局的 `co setup` 不接受项目的 `--env-file` 参数，会在创建或修复文件之前就拒绝。

## 保留修改，或重新创建资料

```bash
# Update only the named fields; keep other profile metadata
co setup --name writing-tools --bio "Tools for writing" --no-skills

# Recreate the complete profile, backing up the old file to agent.json.bak
co setup --name writing-tools --bio "Tools for writing" --force --no-skills
```

不加资料选项时，已有的资料会保留。更新资料字段会移除之前的签名，这样修改后的资料可以重新签名。`--force` 会重新创建资料；它不会替换用户的技能目录，也不会强制复制导入的技能库。要明确刷新某个已导入的技能，请用 `co skills copy <name> --force`。

## 导入技能库

默认的 setup 会运行：

```bash
co skills discover
co skills copy --all
co skills manifest
```

已经导入的技能会保留。清单里的新条目使用 `publish: false`；已有的发布选择、手动添加的条目和额外的技能元数据都会保留。发布之前，请先检查资料和技能库：

```bash
co skills list
co announce --dry-run
```

`--dry-run` 会显示将要发布的内容，但不会发送。setup 本身不会发布资料。来源的优先级，以及哪些内容会随项目一起走，见 [co skills](/cli/skills)。

## 授权与恢复

setup 会报告有没有 OpenOnion 令牌，但不会打印它，也不会声称服务器已经验证过它。缺少令牌时，本地设置仍然可用，并会打印 `co auth` 作为恢复方法。如果编程智能体的目录是只读的，就会跳过，并给出一条修复命令，请在有写权限的 shell 里运行。

```bash
co auth
co skills link
co skills index
```

## 选项

| 选项 | 含义 |
| --- | --- |
| `--name`, `-n` | 设置别名和名称；新资料默认为 `$USER` |
| `--bio`, `-b` | 设置简介；已有资料里没写到的字段保持不变 |
| `--force`, `-f` | 重新创建 `agent.json`，并备份旧资料 |
| `--no-skills` | 跳过导入用户技能库；仍会修复基本集成 |

做本地初始化请用 [co init](/cli/init)，已有项目用 `co init ./`，新建项目目录用 [co create](/cli/create)。它们完成的是同一套本地集成，所以不管从哪条命令开始，技能都会链接好。

在预览版 1.9.3rc26 里，重新运行初始化还会刷新那些指向旧版 ConnectOnion 安装包的内置技能符号链接。个人技能目录，以及指向安装包目录之外的链接，都会保留。本地资料缺少的字段会补上默认值；无效的技能元数据会保留，并告诉你怎么修复。四个入口命令共用这套准备流程。
