---
title: "Claude Code·Codex·스크립트용 Gmail CLI(co gmail) | ConnectOnion"
description: "Google Cloud 프로젝트를 만들 필요가 없는 Gmail CLI입니다. 터미널에서 메일을 읽고, 검색하고, 초안을 쓰고, 보내고, 답장하거나 Claude Code나 Codex에게 맡기세요."
heading: "Gmail CLI(`co gmail`)"
source: "0defe3aa7781"
anchors: ["quick-start","setup","how-it-compares-with-other-gmail-command-line-tools","commands","co-gmail-show-the-inbox","co-gmail-read-ltgt-read-one-email","co-gmail-reply-ltgt-ltmessagegt-reply","co-gmail-draft-build-and-review-an-unsent-message","co-gmail-send-lttogt-ltsubjectgt-ltmessagegt-send-immediately","co-gmail-sent-recently-sent","co-gmail-search-ltquerygt-search","piping","structured-pages-and-mailbox-actions","human-output","using-it-from-an-agent","troubleshooting","see-also"]
---

터미널에서 바로 내 Gmail 계정으로 이메일을 보내고 읽으세요. 에이전트가 [Gmail 도구](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md)로 쓰는 것과 같은 Gmail API 접근을 명령어로 제공합니다.

## 빠른 시작

```bash
# Connect your Google account (one-time)
co auth google

# Check your inbox (the zero-arg default)
co gmail

# Read message #3 from the inbox list
co gmail read 3 --listing <listing-id>

# Create, review, and then explicitly send a draft
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft list               # choose the new draft's row from this listing
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

내 초안에 해당하는 행을 쓰세요. `create`는 전체 ID를 출력하지만 그 초안이 1번 행이 되는 것은 아닙니다. 목록을 다시 보지 않고 그 ID를 바로 써도 됩니다.

## 설정

`co gmail`을 쓰려면 Google 계정을 연결해야 합니다.

```bash
co auth google
```

이 명령은 Google OAuth 절차를 열고 `GOOGLE_*` 자격 증명(액세스 토큰, 리프레시 토큰, 스코프, 이메일)을 선택한 env 파일에 저장합니다. 기본값은 전역 `~/.co/keys.env`입니다. 다른 파일을 명시적으로 고르려면 `co --env-file /absolute/project/.env auth google`을 쓰세요. 토큰은 자동으로 갱신됩니다. 명령을 실행할 때마다 액세스 토큰을 갱신하므로 인증은 한 번만 하면 됩니다. 초안을 만들고 수정하려면 `gmail.modify` 스코프가 필요합니다. 예전 토큰에 이 스코프가 없으면 다시 연결하세요.

요청하는 스코프는 [Google 연동](../integrations/google.md)을 참고하세요.

## 다른 Gmail 명령줄 도구와 비교

`co gmail`은 Google Cloud 프로젝트도 앱 비밀번호도 필요 없습니다. 브라우저에서 Google에 한 번 로그인하면 됩니다. 표의 다른 도구는 프로젝트, 앱 비밀번호, 토큰 중 하나를 직접 준비해야 합니다.

| 도구 | 메일 읽기 | 먼저 준비할 것 | 이럴 때 고르세요 |
| --- | --- | --- | --- |
| `co gmail` | 가능 | 브라우저에서 `co auth google` | 터미널이나 Claude Code, Codex에서 Gmail을 쓰고, 초안을 보내기 전에 검토하고 싶을 때 |
| [`gwscli`](https://developers.google.com/workspace/guides/workspace-cli), Google 공식 Workspace CLI | 가능 | Google Cloud 프로젝트와 OAuth 클라이언트 | Google이 직접 만든 도구를 쓰고 싶을 때 |
| [`gog`](https://github.com/openclaw/gogcli) | 가능 | Google Cloud 프로젝트와 데스크톱 OAuth 클라이언트 | 명령 하나로 Google Workspace 대부분을 다루고 읽기 전용 모드도 쓰고 싶을 때 |
| [Himalaya](https://github.com/pimalaya/himalaya) | 가능 | 앱 비밀번호, 또는 다른 프로그램이 주는 토큰 | IMAP, JMAP, Microsoft Graph로 다른 메일도 읽을 때 |
| [`msmtp`](https://marlam.de/msmtp/) | 불가능, 보내기만 함 | 앱 비밀번호, 또는 OAuth 토큰 | 서버나 스크립트에서 메일을 보내기만 하면 될 때 |

앱 비밀번호는 2단계 인증을 켠 계정에서만 쓸 수 있고, Google은 [앱 비밀번호를 권장하지 않는다](https://support.google.com/accounts/answer/185833)고 말합니다.

다른 도구에 대한 설명은 각 도구의 공식 문서를 2027년 1월 1일에 읽고 정리한 것입니다.

## 명령어

### `co gmail`: 받은편지함 보기

하위 명령어 없이 실행하면 최근 이메일을 출력합니다. `co gmail inbox`와 같습니다.

```bash
co gmail                 # 10 most recent
co gmail inbox -n 25     # last 25
co gmail inbox -u        # unread only
```

모든 목록은 `Listing:` 토큰을 출력합니다. 번호를 쓰려면 이 토큰이 필요합니다. 예: `co gmail read 3 --listing <listing-id>`. 전체 ID에는 토큰이 필요 없습니다. 목록은 15분 동안 고정되며, 제공자가 확인한 계정에 묶입니다. 다른 받은편지함, 검색, 보낸 메일, 빈 목록을 열어도 이전 목록의 행은 바뀌지 않습니다. 목록은 최대 128개까지 보관되며, 만료되었거나, 밀려났거나, 손상되었거나, 계정이 맞지 않는 목록은 종료 코드 1로 실패합니다. 목록을 다시 불러오거나 전체 ID를 쓰세요. 예전 방식의 마지막 목록 캐시는 무시합니다. 이제 번호만 쓰면 모호한 메시지를 임의로 고르는 대신 실패합니다.

초록색 ●는 읽지 않은 메일을 뜻합니다.

### `co gmail read <#>`: 이메일 하나 읽기

```bash
co gmail read 3 --listing <listing-id>                    # by listing number
co gmail read 18f2c9d0a1b2c3d4     # by full message id
co gmail read 3 --listing <listing-id> --mark-read         # explicitly consume it
```

패널에 헤더를, 그 아래에 본문을 출력합니다. 읽지 않음 상태는 기본적으로 유지되며, `--mark-read`를 붙이면 `gmail.modify`나 전체 메일 권한으로 상태를 바꿉니다. 읽기 전용 권한으로 확인되면 종료 코드 1로 끝나고, 로컬에 스코프 메타데이터가 없으면 제공자가 판단하게 합니다. 요청한 읽음 표시가 실패했는데 성공했다고 보고하는 일은 절대 없습니다.

### `co gmail reply <#> <message>`: 답장하기

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Sounds good, see you then."
cat reply.txt | co gmail reply 18f2c9d0a1b2c3d4 -
```

스레드가 유지되어 답장이 원래 대화에 이어집니다. 메시지를 `-`로 쓰면 stdin에서 본문을 읽습니다.

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Signed copy attached." --cc sam@example.com --attach signed.pdf
co gmail reply 18f2c9d0a1b2c3d4 "Thanks both" --all
co gmail reply 18f2c9d0a1b2c3d4 "Draft for review" --draft --attach signed.pdf
```

- `--cc`, `--bcc`, `--attach/-a`(반복 가능)는 `co gmail send`에서와 똑같이 동작하며, 답장은 스레드 안에 남습니다. 파일이 없으면 아무것도 보내기 전에 종료 코드 `1`로 끝납니다.
- `--all`은 원래의 받는 사람과 참조도 유지합니다. 내 주소와 두 번 나온 사람은 빠집니다.
- `--draft`는 답장을 보내지 않고 같은 스레드(threadId, `In-Reply-To`, `References`)에 저장한 뒤 초안 id를 출력합니다. Gmail은 답장과 모든 첨부 파일을 초안 하나에 저장합니다. 로컬 첨부 파일이 검증에 실패하면 초안을 만들기 전에 종료합니다. 그다음에는 `co gmail draft attach`, `review`, `send`로 이 초안을 다룰 수 있고, 초안은 스레드 안에 남습니다.
- `--at`은 없습니다. Gmail API에는 예약 발송이 없으므로, 서버 쪽 보류 기능(#934)이 생기기 전까지는 `--draft`가 답장을 보내기 전에 잡아 두는 방법입니다.

### `co gmail draft`: 보내지 않은 메시지 작성하고 검토하기

첨부 파일이나 Drive 파일이 있을 때는 초안 워크플로가 안전한 방법입니다. 생성, 첨부, 제거, 교체, 미리보기는 메일을 보내지 않습니다. `draft review`가 정식 최종 검토이고, `preview`는 기존 호출자를 위한 확인용 명령으로 남아 있습니다. 보내려면 바로 그 검토에서 나온 토큰이 있거나, 실제 터미널에서 기본값이 No인 확인을 거쳐야 합니다. 파이프로 넘긴 `yes`로는 승인할 수 없습니다.

```bash
co gmail draft list
co gmail draft create alice@example.com "Report" "Please review."
co gmail draft list               # select the matching row before using a number
co gmail draft attach <draft-id> report.pdf
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

초안 번호는 `co gmail draft list`의 `--listing <listing-id>`와 함께 쓰며, 계정과 만료 규칙은 메시지와 같습니다. 메시지 토큰으로는 초안을 찾을 수 없습니다. 전체 Gmail 초안 ID는 목록 없이도 쓸 수 있습니다. 첨부 파일 번호는 `draft preview`에서 나오며, 여전히 그 초안의 현재 첨부 목록을 가리킵니다. 초안을 만들면 ID가 출력되고, 고정된 목록은 바뀌지 않습니다. ID만 담는 캐시는 전역 설정 디렉터리의 `gmail-listings/`에 있으며, 계정 주소나 메시지 내용이 아니라 계정 다이제스트를 저장합니다. 확인 프롬프트에서 no라고 답하거나, 입력을 끝내거나, 중단하면 초안은 유지되고 종료 코드 1로 끝나며 검토 명령을 다시 출력합니다.

로컬 파일이나 Drive 파일을 쓰되, Drive 내용을 먼저 디스크에 복사할 필요는 없습니다.

```bash
co gdrive list -n 20
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id>          # attach Drive row 3 as bytes
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id> --link   # append its Drive URL instead
co gmail draft remove <draft-id> 2
co gmail draft replace <draft-id> 1 corrected.pdf
co gmail draft replace <draft-id> 1 3 --drive --drive-listing <Drive-listing-id>
co gmail draft replace <draft-id> 1 <Drive-file-id> --drive --link
```

Google Docs, Sheets, Slides, Drawings는 `co gdrive get`과 같은 형식으로 내보냅니다. Drive 링크를 넣어도 파일의 공유 권한은 바뀌지 않으므로 받는 사람에게 접근 권한이 있어야 합니다. 디코딩한 첨부 파일의 합계는 최대 25,000,000바이트이고, 최종 MIME은 35,000,000바이트 안에 들어야 합니다. 기존 SDK 상수를 유지한 십진 MB 단위입니다. `review --json`에는 계정, 보낸 사람, 받는 사람/참조/숨은 참조, 본문과 다이제스트, 초안/스레드 ID, 원본 목록, 파일별 크기와 합계, 최종 MIME과 base64 크기, 한도, 경고, 검토 토큰이 들어 있습니다. `items` 필드는 파일을 먼저, 관리되는 링크를 그다음에 합쳐 놓습니다. 예전 `attachments`는 파일만 담는 형태를 유지합니다. 크기를 알 수 없는 링크는 `null`입니다.

관리되는 Drive 레코드는 제공자 MIME 안에서 그대로 오가며, 본문에 있는 임의의 URL이 관리 항목이 되는 일은 없습니다. 링크의 공유 설정은 바뀌지 않고, 받는 사람의 접근 권한도 확인하지 않은 상태로 남습니다. 관리되는 링크의 텍스트를 따로 고치려면 해당 항목을 제거하거나 교체해야 합니다. 일반적인 수정은 검토 토큰을 바꿉니다. 원본 메타데이터는 검토 해시에 포함된 뒤 나가는 메시지에서 제거됩니다.

보낼 때는 초안을 다시 가져와 토큰이 바뀌었으면 거부하고, 검토한 바로 그 MIME을 초안 ID와 함께 Gmail `drafts.send` 요청 한 번으로 넘깁니다. 제공자 쪽에서 늦게 수정되더라도 나가는 내용이 바뀔 수는 없지만, 초안이 소비되면서 그 수정이 버려질 수는 있습니다. Gmail은 초안 수정에 compare-and-swap을 제공하지 않으므로 동시에 수정하지 마세요. 생성/수정 전 사전 점검은 잘못된 원본이나 너무 큰 MIME을 제공자에 쓰기 전에 거부합니다. 제공자의 수정 응답을 받지 못했더라도 수정이 완료되었을 수 있으니, 재시도하기 전에 초안을 확인하세요.

제출하기 전에 계정과 초안 단위의 비공개 발송 표시를 전역 `gmail-send-attempts/` 디렉터리에 저장합니다. 해시와 영수증 ID만 저장하며 메시지 내용은 절대 저장하지 않습니다. 응답이 모호하면 다음 발송 명령은 먼저 결정적으로 만든 Message-ID를 확인합니다. Gmail이 이 헤더를 바꿀 수 있으므로, 새 시도에는 검토한 MIME에 `X-ConnectOnion-Send-Attempt`도 들어갑니다. Message-ID가 없으면 복구 과정은 제출 5분 전부터의 보낸 메일 메타데이터를 최대 100건 살펴보고, 일치하는 시도 헤더가 정확히 하나일 것을 요구합니다. 결과 페이지가 더 있거나, 표시가 중복되거나, 일치하는 것이 없으면 결과는 불확실한 채로 남으며 다시 보내지 않습니다. 이 헤더가 없는 예전 시도 기록도 계속 보호되지만 이 대체 방법은 쓸 수 없습니다. 재시도를 강제하려고 그 기록을 지우지 마세요. Gmail이 초안을 제거한 뒤에도 확인된 영수증은 돌려받을 수 있습니다. HTTP로 명시적으로 거부되었다면 나중에 의도적으로 다시 시도할 수 있습니다. 이는 로컬 재시도 방지 장치이지, 다른 클라이언트나 컴퓨터까지 아우르는 Gmail의 exactly-once(정확히 한 번) 보장이 아닙니다. 기존의 단발성 보내기/답장 동작은 이와 별개입니다.

실환경 인수 테스트 스크립트는 제공자에 저장된 내용을 확인하고, 받은편지함 라벨이 관찰되었는지는 따로 보고합니다. 메일함 분류는 발송 영수증을 바꾸지 않으며, 이것이 SMTP 배달을 독립적으로 증명하지는 않습니다.

### `co gmail send <to> <subject> <message>`: 즉시 보내기

```bash
co gmail send alice@example.com "Report" "See notes below."
co gmail send alice@example.com "Report" - < body.txt
co gmail send a@x.com,b@y.com "Update" "Shipping today" --cc lead@x.com
co gmail send alice@example.com "Report" "Attached" -a report.pdf -a chart.csv
```

받는 사람은 쉼표로 구분합니다. `--cc`와 `--bcc`도 같은 형식입니다. 메시지를 `-`로 쓰면 stdin에서 본문을 읽습니다. 여러 파일을 첨부하려면 `-a`/`--attach`를 반복하세요. 합계는 최대 25 MB입니다. 사람이 직접 경로를 고르는 것이므로 CLI는 현재 프로젝트 밖의 파일도 첨부할 수 있습니다. 에이전트가 쓰는 `Gmail()` 도구는 여전히 프로젝트 파일로 제한됩니다.

이 명령은 즉시 보내며, 하위 호환성과 자동화를 위해 있습니다. 전달하기 전에 사람이 받는 사람, 본문, 첨부 목록을 확인해야 한다면 `co gmail draft`를 쓰세요.

### `co gmail sent`: 최근에 보낸 메일

```bash
co gmail sent
co gmail sent -n 25
```

전체 메시지 ID와 자체 고정 목록 토큰이 있는 읽기 전용 목록입니다. 보낸 메시지는 ID로 바로 읽거나, 행 번호를 그 토큰과 함께 쓰세요. 이전의 받은편지함 목록과 검색 목록은 원래 행을 유지합니다.

### `co gmail search <query>`: 검색

일반 단어뿐 아니라 Gmail 검색 문법을 모두 쓸 수 있습니다.

```bash
co gmail search "invoice"
co gmail search "from:alice@example.com is:unread"
co gmail search "subject:meeting after:2026/07/01" -n 25
```

검색 결과에도 받은편지함과 같은 전체 ID 및 `--listing` 규칙이 적용됩니다.

## 파이프로 쓰기

### 구조화된 페이지와 메일함 동작

```bash
co gmail inbox --json
co gmail search "in:sent" -n 25 --json
co gmail search "in:sent" -n 25 --cursor <next-cursor> --json
co gmail read <message-id> --json
co gmail draft list --json
co gmail draft preview <draft-id> --json
co gmail mark <message-id> --read
co gmail mark <message-id> --unread
co gmail archive <message-id>
co gmail star <message-id> --remove
co gmail label list --json
co gmail label add <message-id> <label-name-or-id>
co gmail label remove <message-id> <label-name-or-id>
co gmail attachments <message-id> --json
co gmail download <message-id> --all --to ~/Downloads --json
co gmail download <message-id> --attachment <attachment-id> --to ~/Downloads --json
co gmail unanswered --within-days 30 --last 20 --json
```

새 메일함 명령은 모두 `--json`을 지원하며, inbox, sent, search, read, draft list, preview, review, send도 마찬가지입니다. `co gmail --json`은 기본 받은편지함입니다. JSON은 스키마 1 엔벨로프 하나를 씁니다: `provider`, `account`, `operation`, `status`, `complete`, `data`, `error`, `next_command`. 프롬프트나 그 밖의 텍스트를 stdout에 출력하지 않습니다. 새 명령은 사람을 위한 힌트를 stderr에 씁니다. 작업 실패와 부분 실패는 종료 코드 1, 잘못된 플래그와 빠진 인자는 2입니다. `--mark-read`를 붙인 읽기는 그 변경이 실패하면 함께 실패합니다. 스코프 메타데이터를 알 수 없으면 제공자가 판단합니다.

`data.next_cursor`는 같은 계정/검색어/필터/개수 제한으로 15분 동안 이어서 가져옵니다. `data.truncated`는 후보 페이지가 더 있음을 알려 줍니다. `complete`는 요청한 페이지나 작업이 끝났다는 뜻이지, 메일함 전체를 가져왔다는 뜻이 아닙니다. 메시지와 초안은 1~500개까지 요청할 수 있습니다. unanswered는 페이지당 스레드 1~100개를 훑으며, 일치하는 결과가 더 적을 수 있습니다. 제공자가 주는 개수는 추정치입니다. unanswered의 추정치는 명시적으로 후보 스레드에 대한 것입니다. 메일이 바뀌면 실시간 페이지에서 행이 중복되거나 빠질 수 있습니다. 사람이 보는 목록도 제공자 쪽에 결과가 더 있는지 알려 줍니다.

unanswered는 제공자 타임스탬프를 기준으로 초안이 아닌 가장 최근 메시지를 골라, 받은 메시지인지와 선택한 기간 안에 있는지 확인하며, 내가 시작한 대화도 포함합니다. 정규화한 메일함 주소의 정확한 일치와 제공자의 SENT 증거를 쓰므로, 부분 문자열로 맞추거나 별칭을 추측하지 않습니다. `--exclude-automated`는 선택 사항이며 Auto-Submitted 헤더와 bulk/list/junk 헤더를 걸러 냅니다. support, billing, invoice 같은 발신자 이름은 자동으로 걸러 내지 않습니다.

받은 첨부 파일에는 중첩된 이름 있는 파일과 명시적인 인라인 파트가 포함됩니다. 제공자 첨부 ID와 인라인 식별자 `part:<partId>`는 메시지 안에서 바뀌지 않습니다. 첨부된 메시지는 파일 하나로 다운로드되며, 제공자가 MIME 파트로 제공하면 그 안의 하위 항목도 나열됩니다. 다운로드하려면 이미 있는 대상 디렉터리와 선택 옵션 하나(`--all` 또는 `--attachment ID`)가 정확히 필요합니다. 파일 이름은 안전하게 정리되고, 겹치면 접미사가 붙습니다. 기존 파일과 심볼릭 링크는 절대 덮어쓰지 않습니다. 비공개 임시 파일은 base64와 크기 검사를 통과한 뒤에만 보이게 됩니다. 한도는 파일당 25 MB, 실행당 100 MB, 첨부 파일 100개, MIME 깊이 30/노드 1,000개, 스트리밍 API 응답당 40 MB입니다. 원자적 하드 링크 배치를 지원하지 않는 파일 시스템에서는 실패를 보고합니다. 일부만 성공하면 완료된 파일은 유지되고 경로, 해시 또는 오류가 각각 포함되므로, 재시도하기 전에 확인하세요.

동작 명령에는 `gmail.modify`나 전체 메일 권한이 필요합니다. 읽기/나열/다운로드에는 Gmail 읽기 권한이 필요합니다. 라벨 생성, 자동 답장, Drive 공유, 예약 발송은 추가되지 않았습니다. 전송 방식과 페이지 나누기에 대한 결정은 [DD-068](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/068-gmail-mailbox-pages-and-downloads.md)에 기록되어 있습니다.

### 사람이 읽는 출력

터미널에서는 열이 잘린 Rich 표가 나옵니다. 출력을 파이프로 넘기면 **전체 메시지 id**가 담긴 일반 목록이 나오므로, 스크립트와 에이전트가 잘린 값을 받는 일은 없습니다.

```bash
co gmail inbox -n 50 | grep "ID:"
co gmail draft list | cat
co gmail draft preview <draft-id> | cat
```

파이프로 넘기는 일반 형식에도 실패했을 때를 포함해 다음 명령 안내가 그대로 남으므로, 스크립트와 에이전트가 복구 단계를 계속 볼 수 있습니다.

## 에이전트에서 사용하기

CLI는 에이전트가 쓰는 것과 같은 `Gmail` 도구를 감싼 것입니다.

```python
from connectonion import Agent, Gmail

agent = Agent("assistant", tools=[Gmail()])
agent.input("Any unread mail from Alice?")
```

직접 호출할 수도 있습니다.

```python
gmail = Gmail()
gmail.list_inbox(last=10, unread=True)
gmail.list_search("from:alice@example.com")
gmail.send("alice@example.com", "Report", "See attached.")

draft = gmail.create_draft("alice@example.com", "Report", "Please review.")
gmail.add_draft_attachment(draft["id"], "report.pdf")
gmail.get_draft(draft["id"])
```

## 문제 해결

| 종료 코드 / 결과 | 복구 명령 |
| --- | --- |
| 0, 받은편지함 또는 검색 결과 | `co gmail read <full-message-id>` |
| 1, 권한 없음 | `co auth google` |
| 1, 알 수 없는 메시지 번호이거나 번호 캐시를 읽을 수 없음 | `co gmail inbox` |
| 1, 보내기/답장 중 연결 실패 | `co gmail sent` |
| 1, 초안 확인을 거절했거나 검토가 오래됨 | `co gmail draft review <draft-id> --json` |
| 1, 초안 발송 결과가 불확실함 | `co gmail sent --json` |
| 2, read 인자 없음 | `co gmail read --help` |

출력을 파이프로 넘길 때도 출력된 원인과 다음 명령을 읽으세요. 제공자의 오류 본문은 생략됩니다. 보낸 뒤 연결이 실패했다면 전달된 다음에 응답만 유실되었을 수 있습니다. 보내기나 답장을 반복하기 전에 보낸 메일을 확인하세요.

- **"Google account not connected"** → `co auth google`을 실행하세요.
- **Gmail 스코프가 없음** → `co auth google`을 다시 실행해 동의를 새로 받으세요.
- **초안 목록을 쓸 수 없음** → `co gmail draft list`를 실행한 뒤 전체 ID를 쓰거나 번호를 `--listing`과 함께 쓰세요.
- **`Draft has no attachment #N`** → `co gmail draft preview <draft>`를 실행하고 현재 첨부 목록의 번호를 쓰세요.
- **받는 사람이 Drive 링크를 열면 접근이 거부됨** → Drive에서 직접 공유 설정을 바꾸거나, `--link` 대신 `--drive`로 파일 자체를 첨부하세요.
- **메시지 목록을 쓸 수 없음** → `co gmail inbox`로 목록을 다시 불러온 뒤 전체 ID나 새 토큰을 쓰세요. 계정이 맞지 않을 때 다른 목록으로 대체하는 일은 없습니다.
- **의도한 프로젝트 계정이 더 이상 선택되지 않음** → `co --env-file /absolute/project/.env gmail inbox`를 쓰세요. 기본값은 전역 설정입니다. [환경 옮겨 오기](environment.md)를 참고하세요.

## 관련 문서

- [`co outlook`](outlook.md): Outlook 메일함용으로 같은 명령 구성
- [`co email`](email.md): 에이전트 전용 주소, OAuth 불필요
- [Gmail 도구](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md): 에이전트용 전체 메서드 목록
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
