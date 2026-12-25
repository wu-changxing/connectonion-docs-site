---
title: "Google 日历 CLI，支持 Meet 链接（co gcalendar） | ConnectOnion"
description: "Google 日历 CLI：列出日程、查找空闲时间、创建日程或 Google Meet 链接。所有改动都会先显示预览，确认后才执行。"
heading: "Google 日历 CLI（`co gcalendar`）"
source: "ad9df553268b"
anchors: ["see-also"]
---

先运行 `co auth google`，再运行 `co gcalendar list`。日程 ID 是固定的 ID，不是行号。

| 命令 | GoogleCalendar 上的 Python 方法 |
| --- | --- |
| `list --days 7 --last 20` | `list_events` |
| `today` | `get_today_events` |
| `read EVENT_ID` | `get_event` |
| `meetings --days 7` | `get_upcoming_meetings` |
| `free 2026-09-07 --minutes 30` | `find_free_slots` |
| `create TITLE START END` | `create_event` |
| `meet TITLE START END --attendees EMAILS` | `create_meet` |
| `update EVENT_ID --title TITLE` | `update_event` |
| `delete EVENT_ID` | `delete_event` |

只输入 `co gcalendar` 会列出接下来的日程。每条命令的 `--help` 会列出它的选项。create、meet、update 和 delete 默认只做预览，加上 `--yes` 才会写入。预览只显示参数，不能证明账号有权访问。写入结果不确定时，请先查看账号里的实际状态再重试。

带时区偏移的 ISO 时间会换算成 UTC；没写时区的时间按 UTC 处理。只支持主日历。查找空闲时间的范围是 09:00–17:00 UTC，会查完所有结果页，并把标为忙碌的全天日程算进去，但不会查看其他参与者的日历。更新时，没写的字段保持不变；空字符串不会清空字段。

退出码 0 表示读取、预览或写入成功；1 表示操作失败，并附带恢复建议；2 表示参数无效。输出的最后总会给出一条下一步命令，通过管道输出时也一样。见 [Google 授权](../integrations/google.md)。

## 相关文档

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Sheets CLI](/cli/gsheet)
