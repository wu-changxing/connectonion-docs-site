---
title: "OneDrive 和 SharePoint 共享文件夹 CLI（co onedrive） | ConnectOnion"
description: "列出、下载和上传别人用链接分享给你的 OneDrive 或 SharePoint 文件夹里的文件。在 1.9.9 预览版里提供。"
heading: "OneDrive 和 SharePoint CLI（`co onedrive`）"
source: "51da4a78aba4"
anchors: ["who-can-do-what","what-it-changes","for-agents"]
---

处理别人用链接分享给你的 OneDrive 或 SharePoint 文件夹里的文件，也就是对方发来的 `https://<tenant>-my.sharepoint.com/:f:/g/personal/...` 或 `https://1drv.ms/...` 链接。

```bash
co auth microsoft                                             # once
co onedrive ls  <share-link>                                  # what the folder holds
co onedrive get <share-link> report.pdf --to ~/Downloads      # download one file
co onedrive put signed-letter.pdf --to <share-link>           # upload into the folder
co onedrive put v2.pdf --to <share-link> --replace            # replace a file of the same name
```

## 谁能做什么

能不能访问，由链接和你的 Microsoft 登录共同决定。

- 链接允许任何人**编辑**，就可以用 `put`，个人账号（outlook.com）也行，而 `co teams` 不支持个人账号。
- 链接只允许**查看**，可以用 `ls` 和 `get`。这时 `put` 会因 HTTP 403 停下，并说明这个链接不允许你的账号添加文件。
- 链接只分享给**特定的人**，那么只有以其中某个人的账号登录时才有效。否则 Microsoft 会返回 404，错误信息会提示你检查链接，或改用被分享的那个账号登录。

完整的 `co auth microsoft` 登录会请求 OneDrive 和 SharePoint 的访问权限。`co auth microsoft --core` 不会，所以 `co onedrive` 会要求你重新登录。

## 它会改动什么

- `ls` 只读取。
- `get` 会写入一个新的本地文件，绝不覆盖已有文件。
- `put` 会往共享文件夹里添加一个文件。如果已经有同名文件，就不会上传，除非加上 `--replace`。超过 4 MB 的文件会通过上传会话，以 5 MiB 的分块上传。

想撤销一次 `put`，请在 OneDrive 或 SharePoint 里删除那个文件；`co onedrive` 不会删除文件。

## 给智能体使用

```python
from connectonion import Agent, OneDrive
agent = Agent("files", tools=[OneDrive()])
```

这个工具有 `list_shared(link)`、`download_shared(link, name, to)` 和 `upload_to_shared(path, link, replace=False)`。
