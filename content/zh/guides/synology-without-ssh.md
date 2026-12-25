---
title: "群晖不开 SSH，怎么用命令行搜索和传输文件？ | ConnectOnion"
description: "通过 HTTPS 访问 File Station，搜索发票、下载 PDF，再用群晖 CLI 预演上传。全程无需开启 SSH。"
heading: "群晖不开 SSH，怎么用命令行搜索和传输文件？"
source: "2a5976267e2c"
anchors: ["sign-in-to-file-station","find-the-exact-path","download-and-preview-a-return-upload","faq","can-ssh-stay-off-for-every-command","related"]
---

在装有 Python 3.11 或更高版本的电脑上操作。File Station 负责传输。下载只需读取权限，上传需要目标目录的写入权限。

## 1. 登录 File Station

把示例地址和用户名换成自己的 DSM 信息，按提示输入密码。从返回结果里选一个有权限的目录，替换下文的 `/home/docs`。

```bash
pip install 'connectonion[synology]'
co syno login --url https://nas.example:5001 --username alice
co syno ls --json
```

## 2. 查出完整路径

搜索会按文件名查找子目录。不同年份的目录里可能都有 invoice.pdf，下载前先核对完整路径。

```bash
co syno search invoice --in /home/docs --type file --json
```

## 3. 下载并预演回传

将示例路径换成搜索结果。点号表示本地当前目录。第二条命令预演上传本地修改稿，核对目标后再去掉 `--dry-run`。

```bash
co syno download /home/docs/invoice.pdf --to .
co syno upload ./invoice-v2.pdf /home/docs --dry-run
```

## FAQ

### 所有命令都能不开 SSH 吗？

这里的文件操作走 HTTPS。查看系统服务的 `co syno service list` 需要 SSH，传文件时用不到它。

## 相关指南

- [群晖 MCP 服务器和 CLI 怎么选？](/guides/synology-mcp)
- [群晖 QuickConnect 命令行登录与连接排查](/guides/synology-quickconnect-cli)
- [Codex 连接群晖 NAS：找出样稿，上传前先预演](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code 连接群晖 NAS](/guides/claude-code-synology)
