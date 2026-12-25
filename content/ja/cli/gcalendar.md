---
title: "Google カレンダー CLI（co gcalendar）| ConnectOnion"
description: "Google カレンダーの予定の一覧、空き時間の検索、予定や Google Meet リンクの作成ができる CLI です。変更は、確定するまでプレビューだけを表示します。"
heading: "Google カレンダー CLI（`co gcalendar`）"
source: "ad9df553268b"
anchors: ["see-also"]
---

`co auth google` を実行してから、`co gcalendar list` を実行します。予定の ID は変わらない ID で、行番号ではありません。

| コマンド | GoogleCalendar の Python メソッド |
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

`co gcalendar` だけを実行すると、今後の予定を一覧にします。オプションは各コマンドの `--help` で確認できます。予定の作成、Meet の作成、更新、削除は、標準ではプレビューだけです。`--yes` を付けると実際に書き込みます。プレビューが示すのは引数の内容で、アカウントにアクセスできる証拠ではありません。書き込みの結果がはっきりしないときは、再試行の前にアカウントの状態を確認してください。

ISO 形式のオフセットは UTC に変換されます。タイムゾーンのない時刻は UTC とみなします。対象はメインのカレンダーだけです。空き時間の検索範囲は 09:00〜17:00 UTC で、結果の全ページと終日の「予定あり」を考慮しますが、ほかの参加者のカレンダーは見ません。更新時に省略したフィールドはそのまま残ります。空の文字列を渡しても、フィールドは消えません。

終了コード 0 は、読み取り、プレビュー、または書き込みの成功です。1 は実行時の失敗で、復旧方法も表示されます。2 は引数の誤りです。出力の最後には、パイプで渡した場合も含めて、次に実行するコマンドが 1 つ表示されます。[Google の認証](../integrations/google.md)も参照してください。

## 関連ページ

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Sheets CLI](/cli/gsheet)
