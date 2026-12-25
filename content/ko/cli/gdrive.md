---
title: "Google Drive CLI: 대용량 파일용 gdrive CLI | ConnectOnion"
description: "대용량 파일을 업로드하고 다운로드하는 Google Drive(구글 드라이브) CLI이자 gdrive CLI입니다. co gdrive get은 중단된 다운로드를 이어서 받습니다. 파일은 디스크에 남고 MCP 페이로드나 모델의 컨텍스트 창을 거치지 않습니다."
heading: "Google Drive CLI(`co gdrive`)"
source: "f96251547b1e"
anchors: ["quick-start","setup","commands","co-gdrive-recent-files","co-gdrive-search-ltquerygt-find-by-name","co-gdrive-info-ltfull-file-idgt-inspect-without-downloading","co-gdrive-get-ltgt-download","co-gdrive-list-all-every-file-with-checksums","co-gdrive-verify-ltfilesgt-is-it-already-on-drive","co-gdrive-share-ltidgt-ltemailgt-and-co-gdrive-access-ltidgt-sharing","co-gdrive-put-ltpathgt-upload","co-gdrive-rm-ltgt-trash","piping","using-it-from-an-agent","troubleshooting","faq","is-co-gdrive-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","see-also"]
---

`co gdrive`는 gdrive CLI라고도 부르는 Google Drive CLI입니다. 터미널에서 Drive 파일을 나열, 검색, 다운로드, 업로드합니다. 에이전트가 [GDrive 도구](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gdrive.md)로 얻는 것과 같은 Drive 접근을 명령으로 제공합니다.

CLI가 로컬 파일을 직접 읽고 쓰므로, 큰 파일을 업로드하거나 다운로드할 때 MCP 페이로드나 모델의 컨텍스트 창에 제한받지 않습니다. `co gdrive get`은 파일을 받는 대로 디스크에 쓰고, 중단되면 이어서 받습니다. `co gdrive put`은 Drive의 재개 가능 업로드 프로토콜로 로컬 파일을 업로드합니다.

1.8.4 구현은 기본적으로 전역 설정을 사용합니다. 프로젝트를 고르려면 `co --env-file /absolute/project/.env gdrive list`를 쓰세요. [환경 선택](environment.md)을 참고하세요.

## 빠른 시작

```bash
# Connect your Google account (one-time)
co auth google

# See what changed recently (the zero-arg default)
co gdrive

# Download file #3 from the listing
co gdrive get 3 --listing <listing-id>

# Upload something
co gdrive put report.pdf
```

출력을 파이프로 넘길 때도 결과마다 다음 명령이 출력됩니다.

## 설정

`co gdrive`에는 Drive 스코프로 연결된 Google 계정이 필요합니다.

```bash
co auth google
```

Drive는 Gmail과 Calendar **이후에** 요청 범위에 추가되었습니다. 그 전에 인증했다면 `co auth google`을 한 번 더 실행하세요. 토큰 갱신으로는 스코프를 넓힐 수 없으므로, 오래된 토큰에는 Drive만 빠져 있습니다. 이런 경우 명령이 정확히 그렇게 알려 줍니다.

## 명령어

### `co gdrive`: 최근 파일

```bash
co gdrive                # 20 most recently modified
co gdrive list -n 50
```

목록이나 검색을 실행할 때마다 고정된 목록 토큰이 출력됩니다. get, info, rm에 번호를 쓰려면 `--listing <listing-id>`가 필요하고, 전체 ID를 쓰면 캐시를 거치지 않습니다. 토큰은 Drive가 확인한 계정과 파일 종류에 묶여 있으며, 15분 뒤 만료되고, 최대 128개 목록을 보관합니다. 동시에 만든 목록이나 빈 목록이 이전 행을 바꾸는 일은 없습니다. 예전의 마지막 목록 캐시와 번호만 쓰는 방식은 이제 다른 파일을 고를 위험이 있으므로 실패합니다.

휴지통에 있는 파일은 나오지 않습니다.

### `co gdrive search <query>`: 이름으로 찾기

```bash
co gdrive search report
co gdrive search "Q3 budget" -n 5
```

알아 두면 좋은 점이 하나 있습니다. Drive는 **임의의 부분 문자열이 아니라 단어의 앞부분**을 찾습니다. `HelloWorld`라는 파일은 `Hello`로 검색하면 나오지만 `World`로는 나오지 않습니다. 이것은 API의 동작이지 우리가 정한 것이 아닙니다.

### `co gdrive info <full-file-id>`: 다운로드 없이 살펴보기

```bash
co gdrive info <full-file-id>
co gdrive info <full-file-id> --json
```

제공업체가 확인한 계정, 확인된 파일 ID, 이름, MIME 유형, 수정 시각, 웹 링크, `raw_size`(알 수 없으면 null), 내보내기 유형과 확장자, 알 수 없는 내보내기 크기를 돌려줍니다. 전체 ID를 쓰거나, 목록이나 검색의 행 번호를 `--listing <listing-id>`와 함께 쓰세요. JSON은 스키마 1을 쓰며 status, complete, data, error, next_command가 들어 있습니다. 종료 코드 0은 살펴보기가 완료됨, 1은 실행 실패, 2는 잘못된 구문입니다. 바로가기는 20개까지만 따라가며, 순환, 없는 대상, 휴지통에 있는 대상은 실패합니다. 살펴보기는 바이트를 다운로드하지도 공유 설정을 바꾸지도 않습니다. 받는 사람이 링크에 접근할 수 있는지는 확인하지 않습니다. Gmail 연동은 첨부 파일 원본을 읽기 전에 Drive와 Gmail이 같은 계정인지 확인합니다.

### `co gdrive get <#>`: 다운로드

```bash
co gdrive get 3 --listing <listing-id>                       # into the current directory
co gdrive get 3 --listing <listing-id> --to ~/Downloads      # into a directory
co gdrive get 3 --listing <listing-id> --to notes.md         # to an exact path
co gdrive get 1A2b3C4d5E6f7G8h        # by full file id
```

Google Docs, Sheets, Slides에는 자체 파일 바이트가 없습니다. 그래서 내려받을 때 **내보내기**를 거치며, 그에 맞는 확장자가 붙습니다.

| Drive에서 | 다운로드 형식 |
| --- | --- |
| Google Doc | 마크다운(`.md`) |
| Google Sheet | CSV(`.csv`, 첫 번째 시트) |
| Google Slides | PDF(`.pdf`) |
| Google Drawing | PDF(`.pdf`) |

나머지는 모두 바이트 그대로 다운로드됩니다. 폴더와 Forms에는 내보내기 형식이 아예 없으므로, 깨진 파일을 쓰는 대신 명령이 실패합니다. 바로가기는 가리키는 대상으로 연결됩니다.

동영상처럼 자체 바이트가 있는 파일은 도착하는 대로 디스크에 기록됩니다.

- 먼저 `NAME.part`에 쓰고, 크기와 md5가 Drive가 알려 준 값과 일치할 때만 `NAME`으로 이름을 바꿉니다. 일치하지 않는 `.part`는 삭제하고 그렇게 했다고 알려 줍니다.
- 5초마다 stderr에 지금까지 받은 바이트, 속도, 남은 시간을 한 줄로 보여 줍니다(`1.2 GB of 3.7 GB (32%), 41.0 MB/s, 62 s left`). stdout에는 결과만 남습니다. `--quiet`를 쓰면 이 줄이 나오지 않습니다.
- 중단되거나 강제 종료되었나요? 같은 명령을 다시 실행하세요. `.part`를 찾아 Drive에 나머지만 요청합니다(`Range`).
- 60초 동안 데이터가 없거나 연결이 끊기면, 디스크에 있는 부분부터 연속 5번까지 다시 연결합니다. 그래도 안 되면 종료 코드 1로 멈추고, `.part`가 어디 있는지와 이어받는 명령을 알려 줍니다.

```bash
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage          # progress on stderr
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage --quiet  # no progress lines
```

이미 있는 파일은 절대 덮어쓰지 않습니다. 이름이 이미 쓰이고 있거나 심볼릭 링크이면 `name-1.ext`, `name-2.ext`, … 로 저장하고, 출력된 경로에서 어느 이름인지 알 수 있습니다. Drive 이름에서는 마지막 부분만 쓰므로, `../../.zshrc`라는 이름으로 공유된 파일은 `--to` 폴더에 `.zshrc`로 저장됩니다.

Drive 파일을 아직 보내지 않은 Gmail 초안에 바로 첨부하려면, 현재 Drive 목록을 유지한 채 행 번호를 쓰세요.

```bash
co gmail draft list               # select an existing draft independently
co gdrive list -n 20
co gmail draft attach <draft-id> <Drive-file-id> --drive
co gmail draft attach <draft-id> <Drive-file-id> --drive --link
```

첫 번째 형식은 로컬 사본을 쓰지 않고 파일을 Gmail 초안에 넣습니다. 링크 형식은 Drive의 내용도 공유 권한도 바꾸지 않습니다.

### `co gdrive list --all`: 체크섬이 포함된 모든 파일

`co gdrive list`는 최근 파일 20개를 보여 줍니다. `--all`을 붙이면 끝까지 페이지를 넘기고, 필터로 범위를 좁힐 수 있습니다. `--type video`(또는 image, audio, pdf, folder, doc, sheet, slides, MIME 유형), 폴더 하나를 지정하는 `--in <folder-id>`, 이 계정이 소유한 파일만 보는 `--mine`이 있습니다. `--json`은 파일마다 객체 하나를 출력하며, Drive에 값이 있으면 `md5`, `sha256`, `owned_by_me`도 들어갑니다. `co gdrive info`에도 이 값들이 포함됩니다.

```bash
co gdrive list --all --type video --mine --json | wc -l
```

### `co gdrive verify <files...>`: 이미 Drive에 있는지 확인

로컬 사본을 지우기 전에 하나씩 확인하세요. 이 계정이 이름, 크기, md5가 같은 Drive 파일을 소유하고 있으면 `on_drive`입니다. 같은 바이트가 다른 사람의 파일에만 있으면 `shared_copy`입니다. 그 사람이 지우면 사라지므로 백업이 아닙니다. 이름은 같지만 바이트가 다르면 `differs`, 그 밖에는 `missing`입니다. 읽기만 하며, 모든 파일이 `on_drive`일 때만 종료 코드 0으로 끝납니다.

```bash
co gdrive verify ~/video-work/*.mp4 --json
co gdrive verify clip.mp4 --in <folder-id>
```

### `co gdrive share <id> <email>`과 `co gdrive access <id>`: 공유

`share`는 한 사람에게 파일이나 폴더 접근 권한을 바로 줍니다. 권한은 `reader`(기본값), `commenter`, `writer` 중에서 고릅니다. `--no-notify`를 붙이지 않으면 Drive가 그 사람에게 이메일을 보냅니다. `access`는 누가 열 수 있는지 나열하며 읽기만 합니다.

```bash
co gdrive share <folder-id> intern@example.com --role writer
co gdrive access <folder-id>
```

### `co gdrive put <path>`: 업로드

```bash
co gdrive put report.pdf
co gdrive put ./out/report.pdf --name "Q3 Report.pdf"
```

Drive의 최상위 폴더에 업로드하고 링크를 출력합니다. 로컬 파일을 읽어 Drive의 재개 가능 업로드 프로토콜로 보내므로, 큰 파일을 업로드할 때 MCP 페이로드나 모델의 컨텍스트 창에 제한받지 않습니다.

### `co gdrive rm <#>`: 휴지통으로 이동

```bash
co gdrive rm 3 --listing <listing-id>
```

파일을 Drive 휴지통으로 옮깁니다. 영구 삭제하는 것은 **아닙니다**. 실수였다면 drive.google.com에서 복원하세요.

## 파이프로 넘기기

터미널에서는 열이 잘린 Rich 표가 나옵니다. 출력을 파이프로 넘기면 파일마다 탭으로 구분한 한 행이 나오며, `name`, `type`, `size`, **전체 파일 ID**, 그리고 `get`에 쓰는 **행 번호**가 들어 있습니다. 원래의 네 열은 위치가 그대로이고 행 번호가 다섯 번째 열입니다.

```bash
co gdrive list -n 100 | cut -f4      # just the ids
co gdrive search report | cut -f1    # just the names
```

이 명령들은 마지막에 팁 한 줄도 출력하는데, 이 줄은 파일 행이 아닙니다. 행을 파싱한다면 먼저 탭으로 구분된 필드가 다섯 개인 줄만 걸러 내세요.

```bash
co gdrive list | awk -F '\t' 'NF == 5 { print $4 }'
```

팁에는 전체 ID가 나옵니다. 행 번호는 그대로 다섯 번째 열이며, 출력된 목록 토큰과 함께 써야 합니다. 탭으로 구분된 행을 파싱할 때는 메타데이터 줄과 팁 줄을 걸러 내세요.

## 에이전트에서 쓰기

```python
from connectonion import Agent, GDrive

agent = Agent("assistant", tools=[GDrive()])
agent.input("What did I change in Drive this week?")
```

직접 호출할 수도 있습니다.

```python
drive = GDrive()
drive.list_files(last=20)
drive.search_files("report")
drive.download("1A2b3C4d5E6f7G8h", dest="downloads")   # inside the project
GDrive(allow_external_downloads=True).download("1A2b3C4d5E6f7G8h", dest="~/Downloads")
drive.upload("report.pdf")
```

## 문제 해결

| 종료 코드 / 결과 | 복구 명령 |
| --- | --- |
| 0, 목록 또는 검색 결과 | `co gdrive get <full-file-id>` |
| 0, 검색 결과 없음 | `co gdrive list` |
| 1, 권한 없음 | `co auth google` |
| 1, 알 수 없는 행 또는 읽을 수 없는 캐시 | `co gdrive list` |
| 1, 업로드할 파일이 없음 | `co gdrive put <path to an existing file>` |
| 1, 제공업체, 연결, 로컬 입출력 실패 | `co gdrive list` |
| 2, 다운로드 인자 없음 | `co gdrive get --help` |

제공업체의 오류 본문은 출력하지 않습니다. 업로드 응답을 받지 못했다고 해서 업로드가 실패한 것은 아닙니다. 중복을 막으려면 다시 업로드하기 전에 최신 목록을 확인하세요. 출력된 복구 명령은 파이프를 거쳐도 보입니다.

- **"Google account not connected"** → `co auth google`을 실행하세요.
- **"Google Drive permission missing"** → 토큰이 Drive 지원 이전에 발급된 것입니다. `co auth google`을 다시 실행해 동의하세요.
- **`No file #N in your last listing`** → 번호가 범위를 벗어났거나 목록이 바뀌었습니다. `co gdrive`를 실행해 번호를 새로 고치세요.
- **Drive에는 보이는데 검색되지 않음** → Drive는 부분 문자열이 아니라 단어의 앞부분을 찾습니다. 이름에 있는 단어의 첫 부분으로 검색해 보세요.

## 자주 묻는 질문

### `co gdrive`는 Google Drive CLI인가요?

네. `co gdrive`는 ConnectOnion에 포함된 Google Drive CLI, 즉 gdrive CLI입니다. `co auth google`을 실행한 뒤 터미널에서 검색, 다운로드, 업로드를 하거나, Claude Code나 Codex가 같은 명령을 실행하게 할 수 있습니다.

### 이 gdrive CLI로 큰 파일을 업로드하고 다운로드할 수 있나요?

네. `co gdrive get`은 파일을 받는 대로 디스크의 `.part` 파일에 쓰고, 중단되면 Range로 이어서 받고, 전송이 멈추면 다시 시도하며, 이름을 바꾸기 전에 크기와 md5를 확인합니다. `co gdrive put`은 Drive의 재개 가능 업로드 프로토콜로 로컬 파일을 업로드합니다.

### 파일을 모델 컨텍스트에 넣지 않고 CLI를 쓰는 이유는 무엇인가요?

CLI는 로컬 파일을 읽고 씁니다. 파일의 바이트가 MCP 페이로드를 거치거나 모델의 컨텍스트 창에 들어갈 필요가 없으므로, 큰 파일을 업로드하거나 다운로드할 때 그런 제한을 받지 않습니다.

## 관련 문서

- [`co gmail`](/cli/gmail): Gmail 메일함을 같은 방식으로 다루는 명령
- [Google 연동](../integrations/google.md): 요청하는 OAuth 스코프
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
