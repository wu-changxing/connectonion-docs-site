---
title: "Codex 连接群晖 NAS：找出样稿，上传前先预演 | ConnectOnion"
description: "只给 Codex 开放群晖上的交付目录，让它查找 PDF、列出路径，确认目标后再上传修改稿。"
heading: "Codex 连接群晖 NAS：找出样稿，上传前先预演"
source: "c1c6e88a2526"
anchors: ["check-the-account-yourself","ask-codex-for-a-shortlist","preview-the-revision","faq","why-does-codex-see-no-files","related"]
---

给客户看样稿时，可以让 Codex 搜索已批准的 PDF，原始素材留在其他目录。单独建一个 DSM 用户，只开放交付目录，在 Codex 使用的终端先测试。

## 1. 亲自检查账号

自己登录，别把密码贴进对话。如果看到了预期之外的共享目录，先停下来检查权限。下文用你自己的交付路径。

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 2. 让 Codex 列出候选文件

把下面这段话发给 Codex。文件名可能会传给模型，只使用允许处理的项目资料。

```text
用 co syno 在 /delivery 下查找 PDF。只列路径和大小，不下载、不上传、不删除、不分享。等我选定路径。
```

## 3. 预演上传修改稿

在本地准备好 proof-v2.pdf，核对目标目录和文件名。正式上传需要写入权限，确认后单独执行。

```bash
co syno upload ./proof-v2.pdf /delivery --dry-run
```

## FAQ

### 为什么 Codex 看不到文件？

确认 Codex 能运行命令、访问 NAS 并使用你测试过的配置。远程沙箱可能缺少这些条件。凭据留在可信的电脑上。

## 相关指南

- [群晖 MCP 服务器和 CLI 怎么选？](/guides/synology-mcp)
- [群晖不开 SSH，怎么用命令行搜索和传输文件？](/guides/synology-without-ssh)
- [群晖 QuickConnect 命令行登录与连接排查](/guides/synology-quickconnect-cli)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code 连接群晖 NAS](/guides/claude-code-synology)
