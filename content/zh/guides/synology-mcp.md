---
title: "群晖 MCP 服务器和 CLI 怎么选？ | ConnectOnion"
description: "以列出共享文件夹为例，对比 Synology MCP Server 和 co syno，了解客户端支持、工具权限和 DSM 账号的区别。"
heading: "群晖 MCP 服务器和 CLI 怎么选？"
source: "d32b81281fff"
anchors: ["list-shares-through-mcp","run-the-same-check-in-a-terminal","compare-permissions","faq","is-co-syno-a-synology-mcp-server","related"]
---

如果客户端只能调用 MCP 工具，就接入群晖 MCP 服务器。如果能运行终端命令，脚本、Claude Code 和 Codex 都可以用 `co syno` 访问 File Station。

## 1. 用 MCP 查看共享文件夹

第三方服务 [mcp-synology](https://pypi.org/project/mcp-synology/) 会把工具调用转换成 DSM API 请求。按项目说明启用 HTTPS，连接专用 DSM 账号。在客户端检查工具清单，只要求列出共享文件夹名称，拒绝任何写入操作。

## 2. 用命令行做同样的检查

在电脑上安装 ConnectOnion。按提示输入群晖 HTTPS 地址或 QuickConnect ID，使用同一个账号登录。脚本可以直接读取 JSON 里的目录名。

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 3. 核对权限

如果两份清单不一致，先核对 NAS、DSM 用户和工具过滤设置，再决定是否调整权限。文件夹名可能包含客户姓名，别把清单贴到公开日志里。

## FAQ

### co syno 是群晖 MCP Server 吗？

它是命令行工具。只支持 MCP 的客户端需要另配兼容的服务器。连接前先看清服务器如何保存凭据、开放哪些工具。

## 相关指南

- [群晖不开 SSH，怎么用命令行搜索和传输文件？](/guides/synology-without-ssh)
- [群晖 QuickConnect 命令行登录与连接排查](/guides/synology-quickconnect-cli)
- [Codex 连接群晖 NAS：找出样稿，上传前先预演](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code 连接群晖 NAS](/guides/claude-code-synology)
