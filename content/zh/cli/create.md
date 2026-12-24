---
title: "co create：新建智能体项目，一次配好本地环境 | ConnectOnion"
description: "新建一个可托管的智能体项目，同一条命令还会准备好本地身份、资料、内置技能和编程智能体的命令索引。"
heading: "co create：新建智能体项目"
source: "1337c1a1c6ea"
anchors: ["what-it-prepares","templates","options"]
---

`co create` 用可托管的 `co-ai` 模板新建一个项目目录，并补齐本地身份、资料、内置技能的链接和编程智能体的命令索引。你可以直接从这条命令开始，不用先运行 `co init`。

```bash
co create my-agent --yes
cd my-agent
co host --agent agent.py
```

名称必须对应一个还不存在的目录。要初始化已有目录，请用 `co init ./ --yes`；需要模板代码时再加上 `--template co-ai`。

## 它会准备什么

| 范围 | 文件和行为 |
| --- | --- |
| 本机 | 在 `~/.co/keys/` 里创建或沿用身份；`keys.env` 缺失时补上 |
| 本地资料 | 没有 `~/.co/agent.json` 时创建；已有的修改会保留 |
| 编程智能体 | 把内置技能链接到已安装的 Codex/Claude Code，并刷新为它们生成的命令索引 |
| 新项目 | `agent.py`、模板依赖和容器文件、`.env`、`.co/host.yaml`、框架文档和控制中心 |
| 项目访问权限 | 创建项目邀请码，并把创建者的身份登记为管理员 |
| Git 仓库 | 在 `.gitignore` 里加入密钥和运行时文件的排除规则 |

项目使用本机的身份，不会另外生成签名密钥对。即使全局设置已经完成，也照样会检查编程智能体。缺失的链接，或后来才安装的编程智能体，会在你下次新建项目时接上。你自己的技能目录，以及自动生成的索引之外的自定义说明文字，都会保留。

如果没有记录托管令牌，会尝试获取托管 key 的授权。后端不可用时，仍然可以用本地设置和你自己的服务商 key 继续创建。本地设置完成，并不能证明托管令牌有效。共用的本地设置和凭据边界见 [co init](/cli/init)。

## 模板

| 模板 | 用途 |
| --- | --- |
| `co-ai` | 默认的可托管智能体；你可以定制它的角色和项目技能 |
| `custom` | 根据一段描述生成 `agent.py`，需要有可用的模型 key |

```bash
co create my-agent --template co-ai --yes
co create site-monitor --template custom --description "Monitor a site and alert me"
```

自定义生成会调用模型。默认模板则是复制内置的源码。`minimal`、`browser` 这些旧模板名已经不能用了；遇到未知模板时，CLI 会列出支持的选项。

## 选项

| 选项 | 含义 |
| --- | --- |
| `NAME` | 新项目目录；不写就从建议的名称里选 |
| `--template`, `-t` | `co-ai`（默认）或 `custom` |
| `--description` | 自定义智能体要做什么 |
| `--key` | 为这个项目明确指定服务商 key |
| `--yes`, `-y` | 跳过交互式提问 |

如果目录已经存在，会在创建身份和授权之前就拒绝，并建议一个可用的名称。已有项目可以用 `co init ./` 刷新。要定制资料、导入其他技能，见 [co setup](/cli/setup)。

在预览版 1.9.3rc26 里，重新运行初始化还会刷新那些指向旧版 ConnectOnion 安装包的内置技能符号链接。个人技能目录，以及指向安装包目录之外的链接，都会保留。本地资料缺少的字段会补上默认值；无效的技能元数据会保留，并告诉你怎么修复。四个入口命令共用这套准备流程。
