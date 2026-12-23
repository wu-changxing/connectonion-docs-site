---
title: "Google 表格 CLI：读取和更新行（co gsheet） | ConnectOnion"
description: "给脚本和 AI 智能体用的 Google 表格 CLI：以 JSON 读取行、追加一行，或按列名更新某一行。1.9.9 预览版。"
heading: "Google 表格 CLI（`co gsheet`）"
source: "1e2cdb420e0a"
anchors: ["commands"]
---

按行读写 Google 表格，以表头行的列名为准，所以智能体可以只加一行或只改一个状态，不用下载整个文件，再上传一份副本覆盖掉别人正在编辑的内容。它和 `co gdrive` 使用同一个 Google 登录；如果只有云端硬盘的读取权限，就只能读，不能写。

## 命令

```bash
co gsheet list                                           # Sheets you can open
co gsheet read "Video tracker" --tab Videos              # JSON rows keyed by the header row
co gsheet read <sheet-id> --where status=filming         # only rows where a column equals a value
co gsheet append <sheet-id> --tab Videos --row '{"topic":"Teaser","status":"to film"}'
co gsheet update <sheet-id> --tab Videos --row 7 --set status=published --set views_7d=1200
```

- 表格可以用 URL、ID 或完全一致的标题来指定。标题对应多个表格时会拒绝，并列出它们的 ID。
- `read` 每行打印一个 JSON 对象，其中 `_row` 是要交给 `update` 的行号。空行不会列出。`--range A1:F50` 则读取不带列名的行。
- `append` 和 `update` 使用第 1 行的列名。遇到不存在的列会拒绝，什么都不写入。`update` 只改动用 `--set` 指定的单元格，也不能用它修改第 1 行。
- 写入的值相当于在表格里手动输入，所以 `=SUM(B2:B9)` 仍是公式，`1200` 会变成数字。
