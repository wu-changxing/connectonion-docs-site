---
title: "Meet 링크까지 만드는 Google Calendar CLI(co gcalendar) | ConnectOnion"
description: "구글 캘린더(Google Calendar) 일정을 나열하고, 빈 시간을 찾고, 일정이나 Google Meet 링크를 만드는 CLI입니다. 변경은 확인하기 전까지 미리보기만 보여 줍니다."
heading: "Google Calendar CLI(`co gcalendar`)"
source: "ad9df553268b"
anchors: ["see-also"]
---

`co auth google`을 실행한 다음 `co gcalendar list`를 실행하세요. 일정 ID는 행 번호가 아니라 바뀌지 않는 ID입니다.

| 명령어 | GoogleCalendar의 Python 메서드 |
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

`co gcalendar`만 실행하면 다가오는 일정을 나열합니다. 옵션은 각 명령의 `--help`에서 볼 수 있습니다. 생성, Meet, 수정, 삭제는 기본적으로 미리보기이며 `--yes`를 붙이면 실제로 씁니다. 미리보기는 인자를 보여 줄 뿐, 계정에 접근할 수 있다는 증거는 아닙니다. 쓰기 결과가 불확실하면 재시도하기 전에 계정 상태를 확인하세요.

ISO 오프셋은 UTC로 정규화되고, 시간대가 없는 시각은 UTC로 봅니다. 기본 캘린더만 지원합니다. 빈 시간은 UTC 09:00~17:00를 대상으로 하며, 모든 결과 페이지와 종일 바쁨 일정은 반영하지만 다른 참석자의 캘린더는 반영하지 않습니다. 수정할 때 생략한 필드는 보존되며, 빈 문자열을 넣어도 필드가 지워지지 않습니다.

종료 코드 0은 읽기, 미리보기, 또는 쓰기 성공 응답입니다. 1은 복구 안내가 딸린 작업 실패이고, 2는 잘못된 인자입니다. 파이프로 넘길 때를 포함해 출력은 항상 다음 명령 하나로 끝납니다. [Google 인증](../integrations/google.md)을 참고하세요.

## 관련 문서

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Sheets CLI](/cli/gsheet)
