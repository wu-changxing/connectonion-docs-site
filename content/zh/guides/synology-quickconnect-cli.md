---
title: "群晖 QuickConnect 命令行登录与连接排查 | ConnectOnion"
description: "用 QuickConnect ID 连接群晖 NAS，指定要访问的设备，排查文件夹列表为空或连接超时的问题。"
heading: "群晖 QuickConnect 命令行登录与连接排查"
source: "0a81d1866ed2"
anchors: ["save-a-named-profile","check-the-right-nas","diagnose-a-timeout","faq","does-traffic-always-take-a-direct-route","related"]
---

从 DSM 复制 QuickConnect ID。浏览器里的登录页供网页登录，命令行靠 ID 查找可用的 HTTPS 地址。

## 1. 保存连接配置

在 DSM 启用 QuickConnect，确认账号能打开 File Station。替换 YOUR_ID 和 alice，在终端输入密码和可能需要的验证码。

```bash
pip install 'connectonion[synology]'
co syno login --name studio --quickconnect YOUR_ID --username alice
```

## 2. 确认连接的是哪台 NAS

显式指定配置名，避免连到原来的默认设备。如果能看到共享目录却找不到项目，检查 DSM 里该文件夹的权限。

```bash
co syno --nas studio ls --json
```

## 3. 排查超时

先在局域网用 NAS 的 HTTPS 地址登录。如果能连上，再核对 QuickConnect ID 和中继是否可用。使用私有证书机构时，按登录帮助指定 CA 文件。

```bash
co syno login --help
```

## FAQ

### 文件一定是直连传输吗？

不一定。HTTPS 直连失败时，QuickConnect 可能通过群晖中继传输，证书验证仍然开启。

## 相关指南

- [群晖 MCP 服务器和 CLI 怎么选？](/guides/synology-mcp)
- [群晖不开 SSH，怎么用命令行搜索和传输文件？](/guides/synology-without-ssh)
- [Codex 连接群晖 NAS：找出样稿，上传前先预演](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code 连接群晖 NAS](/guides/claude-code-synology)
