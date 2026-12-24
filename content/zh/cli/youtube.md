---
title: "YouTube CLI：上传和编辑视频（co youtube） | ConnectOnion"
description: "用来上传视频、修改标题和简介的 YouTube CLI。登录一次 Google，每次上传先预览再确认。可配合 Claude Code 和 Codex 使用。"
heading: "YouTube CLI（`co youtube`）"
source: "ab3bd16d5e71"
anchors: ["read-results","confirmed-writes","limits"]
---

和 `co gmail` 一样，用你保存的 Google 登录调用官方的 YouTube Data API。可以列出最近上传的视频，读取频道和视频信息，预览上传或元数据修改。写入时必须给出当前预览的准确摘要值。

```bash
co auth google
co youtube
co youtube --help
co youtube channel @YouTube --json
co youtube list @YouTube -n 20
co youtube video 1 --json
co youtube put clip.mp4 --title "Demo #Shorts" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run --json
co youtube update 1 --title "A clearer title" --dry-run --json
```

用 `co auth google` 连接一次就行。它在平常的 Google OAuth 流程里加上了 YouTube 权限；之后的命令会沿用保存的登录，并通过和 Gmail 相同的后端刷新令牌。令牌从不作为命令参数传入，也不用每条命令都粘贴。YouTube 操作直接调用 API。

这需要配套的、支持本地凭据的 oo-api 代理。默认的 Google 登录会把 YouTube 和 Gmail、日历、云端硬盘的权限一起申请；用 `--scopes` 可以缩小申请范围。实际授予的权限保存在本地，而不是数据库的某一列里。如果权限被拒绝、过期或缺失，请用打印的命令重新连接。只读授权可以用于读取，但在确认写入之前，CLI 会检查上传和管理权限。

运营方必须在现有的 Google OAuth 项目里启用 YouTube Data API，并满足 Google 的应用验证要求。授权使用 Google 平常的同意页面，不会自动操作 YouTube 网页。这个 PR 的本地验收只使用了虚构的凭据和模拟的 HTTP。

## 读取结果

单独运行 `co youtube`，会列出已授权频道最近上传的视频。`list` 也接受频道 ID、@handle 或频道 URL。它遍历上传播放列表，保持原来的顺序，批量读取元数据，最多读取 200 项、十页播放列表。它不消耗搜索配额。

`video` 读取元数据和各项数字，不下载视频或音频。它接受 11 个字符的 ID，watch、Shorts 或 youtu.be 的 URL，或上一次 API 列表里的编号。编号只通过 `~/.co/youtube_last_list.json` 查找，这是一个以原子方式写入、权限为 0600 的文件，里面只有编号到 ID 的对应关系。空列表会保留之前的对应关系。编号缺失或文件损坏时会失败，而不会另取一份列表来代替。更换授权之后，请优先使用完整的视频 ID；更新时会再次检查实际的所有者。

在终端里以表格输出。接到管道时，列表是制表符分隔的行号、完整 ID、标题、可见性和观看次数。每次运行都以一条可以直接照抄的下一步命令结尾。`--json` 输出一个对象，其中包括 `ok` 和 `next_command`。各项数字是整数或 null，所以缺失的值不会变成凭空捏造的零。没有返回的视频写作 "not returned"，不会假定它已删除或设为私享。订阅人数是 API 给出的值，可能经过取整。

## 确认后写入

上传预览是离线进行的：它检查文件是不是普通的、非空的、以视频扩展名命名的文件，计算内容的哈希，并列出目标频道、标题、简介、类别、隐私和通知设置。检查扩展名不等于检查编码或媒体内容。`--privacy` 默认是 `private`；不通知订阅者。生成方案时不会上传任何文件。

更新预览会读取所选的视频，并核实它属于令牌对应的频道。预览里有旧的 snippet、拟修改的 snippet 和 ETag。只能修改标题和简介；没有给出的 snippet 字段会保留，从不发送 status 部分。

用户看过并批准这份具体方案之后，用完全相同的命令加上 `--confirm <plan.confirmation>` 再运行一次。没有笼统的 `--yes` 开关。文件内容、元数据、频道或 ETag 有变化时，摘要值就会失效。确认上传时，会为这些内容创建一份临时的私有快照，并发送一个可续传的请求，在 stderr 上显示分块进度。这份副本需要占用磁盘空间。确认更新时会发送 If-Match，防止覆盖同时发生的其他修改。

写入之前，会在本地 `~/.co/youtube_operations/<digest>.json` 创建一份独占的回执，这份方案就算用掉了。只保留摘要值和尝试状态，从不保存内容或令牌。崩溃、超时或结果不明的响应，都不会释放这份回执。采取新的操作之前，请先查看账号；有意不提供自动重试，也没有重置回执的命令。服务器接受了上传，不能证明处理已完成或已经公开可见。报告时请写明返回的可见性和“处理情况未核实”。

#261 里关于每次上传消耗 1,600 个配额单位的旧估算已经过时。目前的官方页面写明，上传有单独的默认额度，每天 100 次调用；更新元数据消耗 50 个单位。本地预览无法查看项目剩余的配额。未经验证的项目上传的视频，可能会被限制为私享。见 [videos.insert](https://developers.google.com/youtube/v3/docs/videos/insert)、[videos.update](https://developers.google.com/youtube/v3/docs/videos/update) 和 [ETag 更新保护](https://developers.google.com/youtube/v3/getting-started#using-etags)。

## 限制

这里不提供搜索、数据分析、字幕、评论、播放列表编辑、删除、定时发布或媒体下载。TikTok 不在这个只针对 Google 的版本里，仍然延后；见 #1426，以及 #1439 里的预览。

退出码 0 表示读取、预览或写入有结果；1 表示操作失败，附有去除敏感信息后的原因和下一条命令；2 是 Typer 的用法错误。输出里总会明确写出当前是预览模式。服务商的错误正文、URL 和令牌变量从不打印。

每次写入预览都会打印一条完整的 `next_command`，包含准确的参数和确认用的摘要值。批准那份方案之后，使用打印出来的命令即可。输出接到管道时，这条命令仍然可见。
