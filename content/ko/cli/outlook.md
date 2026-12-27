---
title: "Outlook CLI: 메일, 캘린더, Teams(co outlook) | ConnectOnion"
description: "Azure 앱을 등록할 필요가 없는 Outlook(아웃룩) CLI입니다. 메일을 읽고, 검색하고, 초안을 쓰고, 예약하고, 보내고, 캘린더와 Teams 회의를 관리하세요."
heading: "Outlook CLI(co outlook)"
source: "28e7ff50cf52"
anchors: ["quick-start","poll-a-shared-mailbox-without-writing-to-it","listen-for-new-mail","more-than-one-microsoft-account","setup","commands","co-outlook-contact-manage-contacts","co-outlook-show-the-inbox","co-outlook-inbox-list-received-email","co-outlook-read-ltgt-read-one-message","co-outlook-reply-ltgt-ltmessagegt-reply","co-outlook-send-lttogt-ltsubjectgt-ltmessagegt-send","co-outlook-sent-list-sent-email","co-outlook-search-ltquerygt-search","co-outlook-scheduled-co-outlook-cancel-ltgt-manage-scheduled-sends","co-outlook-calendar-your-calendar","same-functions-in-your-agent","troubleshooting"]
---

터미널에서 바로 Outlook 계정의 이메일, 연락처, 캘린더를 관리합니다. 에이전트가 [Outlook 도구](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md)와 [Microsoft Calendar 도구](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/microsoft_calendar.md)로 얻는 것과 같은 Microsoft Graph 접근을 명령으로 제공합니다.

Outlook은 메일, 캘린더, 사람이라는 세 화면을 가진 하나의 제품이고, `co outlook --help`도 같은 방식으로 묶여 있습니다: **Mail**, **Send**, **Scheduled sends**, **Contacts**, **Calendar**.

## 빠른 시작

```bash
# Connect your Microsoft account (one-time)
co auth microsoft

# Check your inbox (the zero-arg default)
co outlook

# Read message #3 from that list (the listing prints its token)
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read

# Send a message
co outlook send alice@example.com "Hello" "Thanks for the meeting today!"

# Save and find contacts
co outlook contact add "Nadia Marsh" marsh@example.com
co outlook contact search nadia

# Your calendar
co outlook calendar today
co outlook calendar teams "Design review" 2026-09-10T10:00:00Z 2026-09-10T11:00:00Z --attendees a@x.com --yes
```

이것이 전부입니다. 아래는 모두 세부 내용입니다. 출력을 파이프로 넘길 때도 모든 명령은 마지막에 다음 명령을 알려 주므로, `co outlook`을 다루는 에이전트가 명령 이름을 추측할 필요가 없습니다.

## 공유 메일함에 쓰지 않고 새 메일 확인하기

먼저 메일함 소유자가 Exchange에서 로그인한 사용자에게 읽기 권한을 주어야 합니다. 메일을 보낼 때 전체 권한 계정도 쓴다면 env 파일을 따로 쓰세요.

```bash
co auth microsoft --read-only
co outlook folders --mailbox quotes@example.com --json
co outlook inbox --mailbox quotes@example.com --folder "Inbox/Quotes" --since 2026-12-10T10:00:00Z --until 2026-12-10T10:10:00Z --json
co outlook read MESSAGE_ID --mailbox quotes@example.com --json
co outlook download MESSAGE_ID --mailbox quotes@example.com --dir ./samples
```

읽기 전용 프로필은 `User.Read Mail.Read Mail.Read.Shared offline_access`를 요청하며, 더 넓은 동의는 받지 않습니다. OpenOnion 로그인 서비스가 `read-only` 프로필을 지원해야 합니다. 테넌트가 소유한 Microsoft Entra 공개 클라이언트를 쓰려면 공개 클라이언트 흐름을 켜고, 같은 위임 권한을 주고, 대신 다음 명령을 쓰세요. 로그인과 토큰 갱신이 Microsoft와 직접 이루어집니다.

```bash
co auth microsoft --read-only --app-id APPLICATION_UUID --tenant DIRECTORY_UUID
```

표시된 코드는 직접 시작한 로그인에만 입력하세요. 클라이언트 비밀 키는 필요 없습니다. 읽기 전용을 전체 권한으로 바꾸려면 `co auth microsoft`를 쓰세요. 기존의 `--core` 옵션에는 쓰기와 보내기 권한이 들어 있습니다.

내 계정이라면 `--folder`만 쓰세요. 폴더나 메일함을 선택하고 `--since`를 쓰면, `-n`으로 최신 메시지 수를 제한하지 않는 한 모든 페이지를 따라갑니다. 구간은 시작을 포함하고 끝은 포함하지 않습니다. JSON 배열 전체를 성공적으로 처리한 다음, 이전 끝 시각을 다음 시작 시각으로 쓰세요. 늦게 도착하는 메일에 대비해 구간을 조금 겹치게 하고, 메일함과 바뀌지 않는 `id`로 중복을 제거하세요. JSON 목록에는 값이 있으면 `folderPath`, `internetMessageId`, `parentFolderId`, `webLink`, `hasAttachments`가 들어갑니다. 읽기와 다운로드마다 같은 메일함을 지정하세요. 첨부된 메시지는 MIME `.eml` 파일로 저장됩니다. 공유 메일함 읽기와 JSON 읽기에서는 `--mark-read`를 쓸 수 없습니다.

Microsoft의 [위임 메일 가이드](https://learn.microsoft.com/en-us/graph/outlook-share-messages-folders), [변경 불가 ID](https://learn.microsoft.com/en-us/graph/outlook-immutable-id), [디바이스 코드 로그인](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code)을 참고하세요.

## 새 메일 수신 대기

`co outlook listen`은 `co telegram listen`과 같은 방식으로 메일함을 채팅 인박스처럼 다룹니다. Microsoft Graph의 델타 쿼리를 따라가며 새 이메일을 `~/.co/inbox/outlook`에 쓰고, `co outlook receive`가 이를 JSON 한 줄로 내줍니다. 읽기만 하므로 메일을 표시하거나 옮기거나 삭제하지 않습니다. 그래서 `--read-only` 로그인으로 충분합니다.

```bash
co outlook listen                         # runs in the background; one listener per computer
co outlook receive -t 60                  # the next email as JSON; exit 124 if none came
co outlook reply ID "Thanks, quote attached"   # replies and marks the listened email done
co outlook done ID                        # handled without a reply
co outlook ls                             # queued, not yet taken
co outlook log --since 7d                 # everything the listener has seen
co outlook check                          # sign-in, mailbox, folders and queue
```

이메일마다 제목과 일반 텍스트 본문은 `text`에, 보낸 사람 주소는 `sender`에, 대화는 `chat`에 들어 있습니다. ID는 바뀌지 않는 ID이므로 규칙이 이메일을 옮긴 뒤에도 `co outlook read ID`와 `co outlook reply ID`가 계속 동작합니다. 파일이 있는 이메일에는 그 파일을 받는 `co outlook download` 명령이 나옵니다.

설정은 환경 변수로 하며, 예를 들어 프로젝트의 `.env`에 넣습니다.

| 변수 | 기본값 | 하는 일 |
| --- | --- | --- |
| `CO_OUTLOOK_MAILBOX` | 내 메일함 | `quotes@example.com` 같은 공유 메일함. `co auth microsoft --read-only`가 요청하는 `Mail.Read.Shared`가 필요합니다 |
| `CO_OUTLOOK_FOLDERS` | `Inbox` | 쉼표로 구분한 폴더 경로. `co outlook folders`가 출력하는 형식 그대로 씁니다 |
| `CO_OUTLOOK_FROM` | 모든 사람 | 이 발신자들만, 쉼표로 구분. 설정하면 정크 메일도 읽습니다 |
| `CO_OUTLOOK_EVERY` | `60s` | 확인 주기: `90`, `90s`, `5m`. 15초보다 짧을 수 없습니다 |
| `CO_OUTLOOK_SINCE` | 지금 | 첫 수신 대기를 얼마나 이전부터 시작할지: `7d`, `12h`, 또는 날짜 |

정크 메일은 `CO_OUTLOOK_FROM`을 설정했을 때만 읽습니다. 새 고객의 견적 요청이 정크 메일에 들어가는 일이 많지만, 발신자 목록이 없으면 리스너가 스팸 메시지까지 모두 에이전트가 답하도록 대기열에 넣게 됩니다.

리스너가 스스로 답장하지는 않습니다. 메일에 답하는 `host.yaml` 핸들러는 같은 스레드에 답장하지만, 내 메일함에서만 보냅니다. 공유 메일함 이름으로 답장하려면 `co outlook reply`로 직접 보내세요.

## Microsoft 계정이 둘 이상일 때

내 계정에서 로그아웃하지 않고 두 번째 계정을 연결할 수 있습니다. 예를 들어 협력사가 자기 Microsoft 365 테넌트에서 만들어 준 메일함입니다.

```bash
co auth microsoft --add                         # sign in to the second account; your default stays
co outlook accounts                             # list them; * marks the default
co outlook --account sam@partner.example inbox  # one command as the second account
co outlook accounts default sam@partner.example # make it the default from now on
co outlook accounts remove sam@partner.example  # forget it on this computer
```

`--account`는 명령어 앞에 쓰며, 캘린더와 연락처를 포함해 모든 `co outlook` 명령에서 동작합니다. 쓰지 않으면 기본 계정을 사용합니다.

기본 계정은 예전과 같이 `~/.co/keys.env`의 `MICROSOFT_*` 레코드이므로, 계정이 하나라면 달라지는 것이 없습니다. 추가 계정은 각각 `~/.co/microsoft-accounts/`에 그 계정의 로그인만 담은 별도 파일로 저장됩니다. 그래서 한 계정을 갱신해도 다른 계정은 건드리지 않습니다. `co outlook accounts default`는 두 파일의 레코드를 서로 바꾸며, 어느 로그인도 사라지지 않습니다. 다른 계정을 기본으로 지정하기 전에는 기본 계정을 제거할 수 없습니다.

별도 프로젝트에 속한 계정이라면 `co --env-file PATH auth microsoft`와 `co --env-file PATH outlook inbox`를 써서 그 프로젝트의 env 파일에 보관하세요.

## 설정

`co outlook`에는 연결된 Microsoft 계정이 필요합니다.

```bash
co auth microsoft
```

이 명령은 Microsoft OAuth 절차를 열고, `MICROSOFT_*` 자격 증명(액세스 토큰, 리프레시 토큰, 스코프, 이메일, 만료 시각)을 전역 `~/.co/keys.env`나 `co --env-file PATH auth microsoft`로 지정한 파일에 저장합니다. 프로젝트 디렉터리가 스스로 자격 증명을 선택하는 일은 없습니다.

저장된 액세스 토큰은 유효한 동안 계속 씁니다. 갱신은 만료 5분 전부터, 또는 Microsoft Graph가 401로 응답한 뒤에만 일어납니다. 1.8.4 이전에는 모든 명령이 저장된 토큰을 버리고 먼저 갱신 브로커를 거쳤기 때문에, oo-api에 장애가 생기면 멀쩡히 접속할 수 있는 메일함도 만료된 것처럼 보였습니다(#1312).

Microsoft 자격 증명은 CLI 로컬에만 남습니다. oo-api는 상태를 저장하지 않는 프록시로서 OAuth 교환과 갱신을 수행하고, Outlook은 교체된 토큰을 선택한 env 파일에 다시 저장합니다. 백엔드는 토큰 쌍을 보관하지 않습니다.

연락처 명령에는 `Contacts.ReadWrite`가, 캘린더 명령에는 `Calendars`가 필요합니다. 이 권한들을 요청하기 전에 인증했다면 `co auth microsoft`를 한 번 더 실행해 허용하세요. 갱신으로는 스코프를 넓힐 수 없습니다. 요청하는 모든 스코프는 [Microsoft 연동](../integrations/microsoft.md)을 참고하세요.

## 명령어

### `co outlook contact`: 연락처 관리

연락처는 일부러 작게 시작합니다. 표시 이름과 이메일 주소 하나뿐입니다.

```bash
# Create
co outlook contact add "Nadia Marsh" marsh@example.com

# List (25 by default)
co outlook contact list
co outlook contact list -n 50

# Find by a case-insensitive name or email substring
co outlook contact search nadia
co outlook contact search gmail.com -n 10
```

`list`와 `search`는 터미널에서 Rich 표를 출력합니다. 출력을 파이프로 넘기면 연락처마다 `name`, `email`, 전체 Microsoft Graph ID가 탭으로 구분되어 나오므로, 스크립트가 잘린 값을 받는 일이 없습니다.

### `co outlook`: 받은편지함 보기

하위 명령어 없이 실행하면 최근 이메일을 출력합니다. `co outlook inbox`와 같습니다.

```bash
co outlook
```

### `co outlook inbox`: 받은 이메일 나열

```bash
co outlook inbox                 # last 10
co outlook inbox -n 25           # last 25  (alias: --last)
co outlook inbox -u              # only unread  (alias: --unread)
```

읽지 않은 메시지에는 초록색 `●`가 붙습니다. 맨 왼쪽의 `#`는 이메일 번호입니다. 받은편지함이나 검색 목록마다 `Listing: <listing-id> (expires in 15 minutes ...)` 줄도 출력됩니다. 번호는 *그* 목록의 행만 가리키므로 `co outlook read 3 --listing <listing-id>`처럼 둘 다 넘기세요. 이 토큰은 연결된 계정에 묶여 있고, 15분 뒤 만료되며, 나중에 만든 목록(빈 목록 포함)이 이전 토큰의 행이 가리키는 대상을 바꾸는 일은 없습니다. `--listing` 없이 번호만 쓰면 추측하지 않고 거부합니다. 1.8.9 이전에는 저장된 번호 하나가 `inbox --json`이나 빈 검색 뒤에도 남아 있어서, `reply 1`이 화면에 보이는 사람이 아닌 다른 사람에게 답장할 수 있었습니다(#1754). `--json` 출력에는 전체 메시지 ID가 들어 있고 목록을 고정하지 않습니다. 전체 ID는 토큰 없이 어디서나 쓸 수 있습니다.

**옵션**

- `--last, -n`: 보여 줄 개수(기본값: 10)
- `--unread, -u`: 읽지 않은 메시지만

### `co outlook read <#>`: 메시지 하나 읽기

```bash
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read
co outlook read <message-id>
```

전체 본문(보낸 사람, 제목, 날짜, 내용)을 출력합니다. `#`를 그 번호가 나온 받은편지함이나 검색 목록의 `--listing` 토큰과 함께 쓰거나, 전체 Graph 메시지 ID를 쓰세요. 기본적으로 메시지는 읽지 않음 상태로 남습니다. 열면서 읽음으로 처리하려면 `--mark-read`를 쓰세요. 이 옵션에는 `Mail.ReadWrite` 권한이 필요합니다.

### `co outlook reply <#> <message>`: 답장

```bash
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply <message-id> "Sounds good, see you then."
```

그 목록에 있는 이메일(또는 전체 메시지 ID)에 스레드를 유지하며 답장합니다. 메시지 자리에 `-`를 쓰면 stdin에서 본문을 읽고, `--at +2h`(또는 UTC ISO 시각)를 쓰면 예약 발송처럼 답장을 예약합니다. 예약 답장은 그때까지 Exchange가 보관하는 답장 초안입니다. 그래서 `Mail.ReadWrite` 권한이 필요하고, 다른 예약 발송처럼 `co outlook scheduled`에 나옵니다.

**옵션**

- `--listing`: 표와 함께 출력된 목록 ID. `#`를 쓸 때는 필수
- `--all`: 보낸 사람뿐 아니라 이메일에 있는 모든 사람(원래 받는 사람과 참조)에게 답장
- `--cc`: 참조할 사람(쉼표로 구분). 답장은 스레드에 그대로 남습니다
- `--bcc`: 숨은 참조할 사람(쉼표로 구분)
- `--attach, -a FILE`: 로컬 파일 첨부. 여러 개면 반복
- `--at`: 발송 예약: `+30m`, `+2h`, 또는 UTC ISO 시각

**제삼자를 참조에 넣기**: `--cc`와 `--bcc`는 Graph의 답장 동작에(`--at`을 쓰면 예약된 답장 초안에) 설정됩니다. 그래서 메시지가 `In-Reply-To` / `References` 헤더를 유지하고 기존 대화에 들어갑니다. 1.8.4b1 이전에는 다른 사람을 참조에 넣으려면 제목에 "RE:"를 붙여 `co outlook send`로 새로 보내는 방법뿐이었고, 받는 사람에게는 이전 기록이 없는 새 스레드로 보였습니다(#1247).

```bash
co outlook reply 3 "Looping in Sam so he has the context." --listing <listing-id> --cc sam@example.com
```

**여러 사람이 있는 스레드에 답하기**: 일반 답장은 보낸 사람에게만 갑니다. `--all`은 Graph의 `replyAll`로 보내므로(`--at`을 쓰면 `createReplyAll`로 초안을 만듭니다), 원래 받는 사람과 참조에 있던 모든 사람이 같은 스레드에서 답을 받습니다. 1.8.9b19 이전에는 모두에게 보내려면 제목에 "Re:"를 붙여 `co outlook send`로 새로 보내는 방법뿐이었고, 받는 사람마다 새 스레드가 생겼습니다(#1834).

```bash
co outlook reply 3 "Thanks both, Thursday works." --listing <listing-id> --all
```

`--all`은 `--cc`, `--bcc`, `--attach`, `--at`과 함께 쓸 수 있습니다. `--cc`를 쓰면 지정한 사람이 원래 참조를 대체하지 않고 추가되며, 내 주소는 참조에서 빠집니다.

**첨부 파일**: `send`와 같은 파일, 한도, 플래그를 쓰며, 여전히 진짜 답장입니다.

```bash
co outlook reply 3 "Signed copy attached." --listing <listing-id> \
    --attach signed.pdf --attach cover.png
```

파일은 Graph의 답장 동작에 실려 가므로, 메시지가 새 이메일로 나가지 않고 원래 대화에 남습니다. 첨부 파일과 `--at`은 함께 쓸 수 있습니다. 예약 답장도 파일을 유지합니다(예약하기 전에 답장 초안에 추가합니다).

### `co outlook send <to> <subject> <message>`: 보내기

```bash
co outlook send bob@example.com "Subject line" "Body text"
```

세 인자는 모두 순서대로 써야 하며 필수입니다. `to`, `--cc`, `--bcc`에는 쉼표로 구분해 여러 주소를 넣을 수 있습니다.

**옵션**

- `--cc`: 참조할 사람(쉼표로 구분)
- `--bcc`: 숨은 참조할 사람(쉼표로 구분)
- `--attach, -a FILE`: 로컬 파일 첨부. 여러 개면 반복
- `--at`: 발송 예약: `+30m`, `+2h`, 또는 UTC ISO 시각

**첨부 파일**: 스크린샷, PDF, 이미지 등 무엇이든 됩니다.

```bash
co outlook send bob@example.com "Report" "See attached." \
    --attach report.pdf --attach screenshot.png
```

> Graph의 `sendMail` 한도는 첨부 파일을 모두 합쳐 약 3MB입니다. 사람이 CLI를 직접 실행할 때는 프로젝트 밖의 파일을 명시적으로 지정할 수 있습니다. 에이전트용 `Outlook()` 도구는 여전히 프로젝트 파일로 제한됩니다.

**예약**: 메시지는 지연 발송 시각이 든 초안으로 만들어지고, Exchange가 그때까지 보관합니다. 초안을 만들려면 `Mail.ReadWrite` 권한이 필요하며, `co auth microsoft`가 기본으로 요청합니다. 이 권한이 추가되기 전에 발급된 토큰이라면 `co auth microsoft`를 한 번 더 실행해야 합니다.

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook send bob@example.com "Launch" "We're live!" --at 2026-07-06T15:30:00Z
```

`+30m` / `+2h`는 지금을 기준으로 하고, 그 밖의 값은 UTC ISO 시각으로 읽습니다. 예약 발송은 되돌리고 싶어질 가능성이 가장 큰 메일이므로, 확인 메시지에 취소 방법이 나옵니다(#1314).

```
✓ Scheduled for 2026-09-09T22:30:00Z to bob@example.com
  From: you@example.com
  Cancel before it goes out: co outlook scheduled, then co outlook cancel <#>
Next: co outlook scheduled
```

**초안으로 저장**: `--draft`는 메시지를 보내는 대신 Outlook 임시 보관함에 넣습니다. 직접 마무리해서 보내면 됩니다. `--cc`, `--bcc`, `--attach`를 쓸 수 있고, 같은 `Mail.ReadWrite` 권한이 필요하며, 초안을 여는 링크를 출력합니다. `reply --draft`는 답장을 스레드에 두고 받는 사람과 참조를 채워 줍니다. 초안은 절대 발송되지 않으므로 `--draft`와 `--at`을 함께 쓰면 거부합니다(#2729).

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
co outlook drafts          # unsent drafts, newest first, numbered, with links; scheduled sends are left out
co outlook send-draft 1               # send draft 1 as it now reads in Outlook
co outlook send-draft 1 --at +2h      # or schedule it: it moves to co outlook scheduled
co outlook delete-draft 2             # delete draft 2
```

`send-draft`와 `delete-draft`는 마지막 `co outlook drafts` 목록의 번호만 받으며, 먼저 메시지를 읽습니다. 초안이 아닌 것(받은 이메일이나 보낸 이메일)은 보내거나 삭제하지 않고 거부합니다.

**긴 본문**: 메시지 자리에 `-`를 쓰면 stdin에서 본문을 읽습니다.

```bash
co outlook send alice@example.com "Weekly update" - < body.txt
```

### `co outlook sent`: 보낸 이메일 나열

```bash
co outlook sent            # last 10
co outlook sent -n 25      # last 25
```

### `co outlook search <query>`: 검색

```bash
co outlook search "quarterly report"
co outlook search invoice -n 25
```

Microsoft Graph 검색으로 제목과 본문을 찾습니다.

### `co outlook scheduled` / `co outlook cancel <#>`: 예약 발송 관리

```bash
co outlook scheduled      # what's queued, and when it sends
co outlook cancel 1       # cancel it before Exchange sends it
```

예약 발송을 기다리는 모든 이메일(지연 발송 초안)을 취소할 때 쓸 번호, 받는 사람, 제목, 현지 발송 시각과 함께 보여 줍니다.

```
                     ⏰ Outlook — scheduled sends
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━┓
┃ To                          ┃ Subject                ┃ Sends at     ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━┩
│ greta.holloway@unsw.edu.au │ RE: Access to the MCIC │ Jul 07 08:00 │
└─────────────────────────────┴────────────────────────┴──────────────┘
```

예약된 이메일은 발송 시각까지 임시 보관함에 있습니다. `cancel`은 대기 중인 메시지를 삭제하므로 메일이 나가지 않습니다. (일부 Exchange 회사/학교 테넌트는 삭제를 403으로 거부합니다. 그런 경우에는 Outlook의 "Cancel Send"를 쓰세요.)

### `co outlook calendar`: 내 캘린더

`co gcalendar`가 Google에서 하는 일을 Microsoft에서 그대로 합니다(Google의 `meet` 자리에 `teams`가 있습니다). 일정 ID는 행 번호가 아니라 고정된 Graph ID입니다. 읽기는 바로 실행됩니다. 모든 쓰기는 기본적으로 미리보기를 보여 주고, 실제로 수행하는 정확한 `--yes` 명령을 출력합니다.

| 명령어 | `MicrosoftCalendar`의 Python 메서드 |
| --- | --- |
| `list --days 7 -n 20` | `list_events` |
| `today` | `get_today_events` |
| `read EVENT_ID` | `get_event` |
| `meetings --days 7` | `get_upcoming_meetings` |
| `free 2026-09-10 --minutes 30` | `find_free_slots` |
| `create TITLE START END [--attendees … --location … --description …]` | `create_event` |
| `teams TITLE START END --attendees EMAILS` | `create_teams_meeting` |
| `update EVENT_ID --title … --start … --end …` | `update_event` |
| `delete EVENT_ID` | `delete_event` |

```bash
co outlook calendar                                 # bare = upcoming events
co outlook calendar today
co outlook calendar free 2026-09-10 --minutes 30
co outlook calendar create "Standup" 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00
# {"mode": "preview", "operation": "create", ...}
# No changes made.
# Next: co outlook calendar create Standup 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00 --yes
```

시각: ISO 오프셋이 있으면 UTC로 변환하고, 시간대가 없는 시각은 UTC로 봅니다. Graph는 모든 일정을 `timeZone: UTC`로 받습니다. 출력되는 모든 시각에는 시간대가 나옵니다. 목록에는 `UTC`가 표시되고, 오프셋을 넣어 만든 일정은 그 오프셋으로 확인해 주므로(`Start: 2026-09-10 09:00 AM +10:00`) 입력한 값과 비교할 수 있습니다. 1.8.9 이전에는 시각만 출력되어 시드니의 오후 4시 회의가 `06:00 AM`으로 보였습니다(#1755). `update`는 생략한 필드를 유지하며, 빈 문자열로 필드를 지울 수는 없습니다. `free`는 이 캘린더의 09:00~17:00 UTC만 살펴보며 참석자의 캘린더는 보지 않습니다. `Calendars` 권한이 필요합니다.

종료 코드 0은 읽기, 미리보기, 또는 성공한 쓰기입니다. 1은 복구 명령이 함께 나오는 실행 실패, 2는 잘못된 인자입니다. Graph 오류가 나면 HTTP 상태와 다음 명령을 출력하고, 응답 본문은 절대 출력하지 않습니다.

## 에이전트에서 같은 기능 쓰기

이 CLI는 [Outlook 도구](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md)를 얇게 감싼 것이므로, `co outlook`이 하는 일은 에이전트도 모두 할 수 있습니다.

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Check my inbox and send the report to alice@example.com")
```

직접 호출할 수도 있습니다.

```python
outlook = Outlook()
outlook.list_inbox(last=10, unread=True)
outlook.add_contact("Nadia Marsh", "marsh@example.com")
outlook.list_contacts(max_results=25)
outlook.search_contacts("nadia")
outlook.send(
    "alice@example.com", "Report", "See attached.",
    attachments=["report.pdf"],
    send_at="2026-07-06T15:30:00Z",
)
```

## 문제 해결

실패하면 실제로 문제가 생긴 계층을 알려 주므로, 출력된 `Next:` 줄이 곧 해결 방법입니다(#1313). 실패할 수 있는 계층은 세 가지이고, 각각 쓸 명령이 다릅니다.

| 출력된 원인 | 계층 | 다음 명령 |
| --- | --- | --- |
| `Microsoft account not connected` | 로컬 레코드 없음 | `co auth microsoft` |
| `Microsoft <scope> permission missing`(Mail, `Contacts.ReadWrite`, `Calendars`) | 레코드가 이 권한보다 먼저 만들어짐 | `co auth microsoft`. 갱신으로는 스코프를 넓힐 수 없습니다 |
| `No OpenOnion API key …` / `OpenOnion authentication failed while refreshing provider access.` | OpenOnion 키가 없거나 더 이상 유효하지 않음. Microsoft 권한은 정상입니다 | `co auth` |
| `Microsoft authorization expired or was revoked.` | Microsoft가 리프레시 토큰을 거부함 | `co auth microsoft` |
| `Microsoft access token is expiring and the saved record has no refresh token.` | 로컬 레코드가 불완전함 | `co auth microsoft` |
| `Microsoft Graph API error (HTTP nnn).` | Graph가 호출을 거부함. 본문은 절대 출력하지 않습니다 | 그 명령의 다음 단계(`co outlook inbox`, `co outlook calendar list`) |

그 밖의 경우:

- **`No email #N in your inbox`** → 번호가 범위를 벗어났습니다. `co outlook inbox`를 실행해 목록을 새로 고치세요.
- **`co outlook cancel`이 403으로 거부됨** → 일부 Exchange 회사/학교 테넌트는 지연 메시지를 API로 삭제하지 못하게 막습니다. 대신 Outlook에서 Cancel Send를 쓰세요. 개인 outlook.com 계정에서는 취소가 정상 동작합니다.

Teams 회의에는 회사나 학교 Microsoft 계정이 필요합니다. 무엇이든 만들기 전에 `co outlook calendar teams`는 캘린더의 `allowedOnlineMeetingProviders`를 읽습니다. 그 안에 `teamsForBusiness`가 없으면(개인 outlook.com 계정은 `unknown`으로 나옵니다) "This Microsoft account can't create Teams meetings"를 출력하고 종료 코드 1로 끝나며, 일정을 만들지도 초대를 보내지도 않습니다. 이 확인이 없으면 Graph는 Teams 요청을 무시한 채 일정을 만들고, 모든 참석자에게 링크 없는 초대 메일을 보내게 됩니다.

Teams를 허용하는 계정인데도 만든 일정에 쓸 수 있는 회의 링크가 없으면, 명령은 종료 코드 1로 끝나고 일정 ID를 남겨 둡니다. `co outlook calendar read EVENT_ID`로 그 일정을 살펴보고, 다시 만들지 마세요. 일정 ID가 없으면 다시 쓰기 전에 캘린더를 나열해 확인해야 합니다.
