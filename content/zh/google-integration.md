---
title: "Google 集成：智能体接入 Gmail 和日历 | ConnectOnion"
description: "让 AI 智能体通过 Gmail 发送邮件、读取日历日程，30 秒完成设置。附 Python 示例和配置说明。"
heading: "一次本地 Google 登录"
source: "5e24cf5790c7"
anchors: ["connect-and-choose-a-tool","credentials-stay-on-this-computer","review-before-writing","upgrade-and-recover"]
---

Gmail、云端硬盘、日历和 YouTube 共用一次授权流程和一份保存在本地的登录信息。

ConnectOnion 1.8.3 开始提供。升级一次，之后就能一直使用本地的 Google 登录。

## 连接并选择工具

```bash
co auth
co auth google
co gmail inbox
co gdrive list
co gcalendar list
co youtube channel
```

| CLI | Python | 默认权限范围 |
| --- | --- | --- |
| [co gmail](/cli/gmail) | Gmail | gmail.readonly, gmail.send, gmail.modify |
| [co gdrive](/cli/gdrive) | GDrive | drive |
| [co gcalendar](/cli/gcalendar.md) | GoogleCalendar | calendar |
| [co youtube](/cli/youtube.md) | YouTube | youtube |

为了确认身份，还会请求 userinfo.email 和 userinfo.profile。这些权限对支持的服务来说范围较广，但不包括所有 Google API。保存的是实际授予的权限；你拒绝的权限绝不会被当成已授予。

```bash
co auth google --scopes youtube.readonly
```

## 凭据只留在这台电脑上

CLI 会创建一把临时密钥和一个本机回调地址。中转服务用 Google 授权码换取凭据，用这把密钥封装后直接发给 CLI。服务端不会写入 Google 凭据记录，也不会写入权限范围字段。

访问令牌、刷新令牌、过期时间、权限范围和账号邮箱保存在 ~/.co/keys.env 或 AGENT_CONFIG_PATH/keys.env，只有文件所有者有权访问。如果项目里已有 .env，也会一起更新。取消授权流程会保留之前的登录。

刷新时，本地的刷新令牌通过 TLS 发给无状态的中转服务。Google 应用的密钥留在服务端；用户令牌只在交换过程中短暂存在于那里，不会作为长期凭据保存。读写内容的请求从这台电脑直接发给 Google。

## 写入前先检查

日历的改动只在本地预览，加上 --yes 才会执行。YouTube 的上传和元数据修改需要用 --confirm 带上与预览完全一致的摘要值。发送 Gmail 草稿时会要求确认。直接用 Gmail 发送/回复，以及写入云端硬盘，都会立即执行，所以只在操作得到批准后才调用它们。

日历使用主日历；空闲时段只覆盖 09:00–17:00 UTC，不考虑其他参与者。YouTube 读取的是元数据，不是视频内容。授权成功不代表上传获得批准、处理完成或配额足够。不包含 TikTok。

## 升级与恢复

中转服务需要配套的、支持本地令牌的 CLI。使用轮询方式或不带请求体刷新的旧客户端必须升级。已有的数据库记录保持原样，不会迁移也不会重置；已有的本地刷新令牌仍然可用。

```bash
co status
co auth google
```

浏览器和 CLI 要在同一台电脑上。授权最多等待五分钟。绝不要打印令牌文件。要撤销授权，请在 Google 账号的权限页面操作，并删除本地的 GOOGLE_* 条目；控制台无法清除这台电脑上的凭据。
