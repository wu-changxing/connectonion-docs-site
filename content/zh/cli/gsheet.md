---
title: "Google 表格 CLI（gsheet CLI）：读取、追加和更新行 | ConnectOnion"
description: "用终端或 AI 智能体列出 Google 表格，按表头读取 JSON 数据，用 --where 筛选记录，再追加一行或按列名修改单元格。仅限 1.9.9 预览版。"
heading: "Google 表格 CLI（co gsheet）"
source: "e0b5d536e958"
anchors: ["gsheet-cli-quick-start","commands","use-it-from-claude-code-codex-or-another-agent","gsheet-cli-vs-google-sheets-mcp-gws","faq","is-there-a-gsheet-cli-which-version-do-i-need","do-i-need-a-google-cloud-project","see-also"]
---

## gsheet CLI 快速上手

安装 1.9.9 预览版，在浏览器里登录 Google。用过 `co gdrive` 的话，可以跳过 `co auth google`。

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 命令

下面的订单表叫 `Orders`，表头有订单号 `order` 和状态 `status` 两列。用 `--tab` 选工作表，`--range` 指定单元格范围，`--where` 筛出待处理订单。

```bash
co gsheet read "Orders" --tab Sales
co gsheet read "Orders" --range A1:F50
co gsheet read "Orders" --where status=pending
```

先核对订单号，再从结果里的 `_row` 取行号。**`append` 和 `update` 都会立即写入，没有预览。** 建议在副本上分别试这两条命令，把 `7` 换成刚查到的行号。

```bash
co gsheet append "Orders" --row '{"order":"DD-001","status":"pending"}'
co gsheet update "Orders" --row 7 --set status=shipped
```

- 用网址、ID 或完整标题指定表格。遇到重名的表格，从返回的 ID 里选一个再查。
- `read` 每行打印一个 JSON 对象，其中 `_row` 是要交给 `update` 的行号。空行不会列出。`--range A1:F50` 则读取不带列名的行。
- `append` 和 `update` 使用第 1 行的列名。列名写错时，命令会报错，原表保持不变。`update` 只改动用 `--set` 指定的单元格，也不能用它修改第 1 行。
- 写入的值相当于在表格里手动输入，所以 `=SUM(B2:B9)` 仍是公式，`1200` 会变成数字。

## 在 Claude Code、Codex 或其他智能体里使用

让智能体列出待处理订单和对应行号，等你确认后再改状态。

## gsheet CLI、Google Sheets MCP 和 gws 有什么区别？

能执行终端命令的智能体可以直接运行 `co gsheet`。用 Google Sheets MCP 时，先看客户端连的是哪个服务器。社区版 `gws` 需要 Google Cloud 项目来配置 OAuth。

## 常见问题

### 有 gsheet CLI 吗？要装哪个版本？

请安装 ConnectOnion 1.9.9 预览版，正式版还没有 `co gsheet`。

### 需要创建 Google Cloud 项目吗？

按 ConnectOnion 的登录流程，运行 `co auth google`，在浏览器里授权即可。Google 表格和 `co gdrive` 共用这次登录。

## 相关文档

- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
