---
title: "Granola CLI：读取会议摘要（co granola） | ConnectOnion"
description: "只读的 Granola CLI。在终端里列出你的个人文件夹和笔记，并以 Markdown 或 JSON 格式阅读会议摘要。"
heading: "Granola CLI（`co granola`）"
source: "4b190df5e3bb"
anchors: ["setup","browse-personal-folders-and-notes","rem-source-json-commands","privacy-boundaries-amp-exit-codes"]
---

`co granola` 通过 Granola 的公开 API v1，读取你个人文件夹里自动生成的会议摘要。每条命令都严格只读：不会改动 Granola 里或本地磁盘上的任何内容。

## 设置

在 Granola 的设置里创建一个个人 API key，并保存到加密的 ConnectOnion 存储里：

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

`GRANOLA_API_KEY` 按 `co` 的标准顺序查找：先看进程环境，再看当前使用的 `.env`，最后看加密的 `--secret` 存储。

## 浏览个人文件夹和笔记

```bash
co granola folders
co granola notes fld_example --limit 20
co granola show not_example --folder fld_example
```

只会列出或读取个人文件夹（`space_id: null`）；共享空间的文件夹和笔记一律拒绝。Granola 的 API 在列出父文件夹时会包含子文件夹，所以查询带子文件夹的文件夹时，必须加上 `--include-children`（同时会核实每一级子文件夹也都是个人的）。

## REM 数据来源的 JSON 命令

`co granola` 实现了独立的 CLI 数据来源约定（DD-081）：在命令行上用 `--folder` 明确指定范围，与 REM 的内部状态文件完全没有耦合：

```bash
co granola changes --since 2026-11-20T00:00:00Z --folder fld_example --json
co granola show not_example --folder fld_example --json
```

- `changes --json` 返回 `{"since": "...", "until": "...", "items": [{"id", "version", "time", "title", "link"}]}`，按 `updated_at` 从旧到新排序。`until` 在读取开始之前就已记录，所以调用方把 `until` 作为下一次的 `--since`，就不会漏掉同时发生的修改。已删除的笔记不包括在内。
- `show --json` 接受 `<id>` 或 `granola:<id>`，从 Granola 实时返回 `{"id", "version", "time", "created", "meeting_time", "title", "text", "author": null, "link", "folder_id"}`。

## 隐私边界与退出码

私人草稿、逐字稿、参会人邮箱、音频和媒体附件，在客户端这一层就会被去掉，绝不会返回。标题或摘要只要符合已知的凭据令牌格式，就会被替换成 `[withheld: possible credential]`。

- **退出码 `0`**：读取成功（包括空列表）。
- **退出码 `1`**：key 缺失或被拒绝、因属于共享空间或超出文件夹范围而拒绝、限流，或分页不完整（stderr 会打印错误和 `Next:` 恢复命令；stdout 不会输出不完整的 JSON）。
- **退出码 `2`**：CLI 参数无效（例如 `--since` 没有写时区）。
