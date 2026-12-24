---
title: "Canny CLI: 피드백, 투표, 변경 로그(co canny) | ConnectOnion"
description: "투표가 가장 많은 요청을 찾고, 댓글을 읽고, 상태를 바꾸고, 답글을 달고, 변경 로그를 쓰는 Canny CLI입니다. 쓰기 작업은 먼저 미리보기를 보여 줍니다."
heading: "Canny CLI(`co canny`)"
source: "e7023aa5cfe3"
anchors: ["set-up","commands","the-five-most-voted-open-requests","mark-a-request-planned-and-tell-its-voters","changelog","a-post-you-can-open-but-no-listing-shows","free-plan","rate-limits","errors","not-built"]
---

Canny 보드를 읽고, 투표가 가장 많은 요청을 찾고, 요청의 댓글을 읽고, 요청을 planned로 옮기면서 투표한 사람들에게 알리고, 답글을 달고, 변경 로그를 쓸 수 있습니다. `co canny`는 Canny의 REST API를 직접 호출합니다. MCP 서버도 `npx`도 없고, `connectonion` 외에 설치할 것이 없습니다.

읽기는 아무것도 바꾸지 않습니다. `status`, `comment`, `changelog create`는 미리보기를 출력하며, `--yes`를 붙이기 전까지 아무것도 바꾸지 않습니다.

## 설정

1. Canny에서 비밀 API 키를 복사합니다. **Settings → API**에 있습니다.
2. 모든 프로젝트가 읽는 곳에 암호화해 저장합니다.

   ```bash
   co env set CANNY_API_KEY <key> --secret
   ```
3. 상태를 바꾸거나 댓글을 달려면 설정이 하나 더 필요합니다. Canny는 어느 관리자가 변경했는지 기록하는데, API 키로는 내가 누구인지 알 수 없습니다. 그래서 내 Canny 사용자 ID를 한 번 알려 줘야 합니다.

   ```bash
   co canny check --email you@example.com     # prints your id and whether you are an admin
   co env set CANNY_USER_ID <id>
   ```

   상태는 Canny 관리자만 바꿀 수 있습니다. 읽기에는 이 설정이 필요 없습니다.
4. 확인합니다.

   ```bash
   co canny check
   ```

   키를 어디서 가져왔는지, 워크스페이스(API에 회사 엔드포인트가 없으므로 보드 URL에서 읽습니다), 키로 볼 수 있는 보드, 그리고 어느 사용자로 동작하는지를 출력합니다.

키는 다음 순서로 찾습니다. 셸, 선택한 env 파일(`~/.co/keys.env` 또는 `co --env-file`로 지정한 파일), 그리고 `co env set --secret`이 쓰는 암호화 저장소입니다. 모든 `co` 명령이 쓰는 조회 방식과 같습니다(`connectonion.environment.setting`). `CANNY_USER_ID`도 같은 방식으로 찾습니다.

## 명령어

| 명령어 | 하는 일 | Canny 변경 여부 |
| --- | --- | --- |
| `co canny check [--email <address>]` | 키, 워크스페이스, 보드, 동작하는 사용자. `--email`은 사용자의 ID를 찾습니다 | 아니요 |
| `co canny boards [--json]` | 보드별 ID, 게시물 수, 공개 또는 비공개 여부 | 아니요 |
| `co canny posts [--board <id or name>] [--status <status>] [--sort newest\|oldest\|score\|statusChanged\|trending] [-n 20] [--json]` | 게시물: ID, 투표수, 상태, 보드, 작성일, 제목 | 아니요 |
| `co canny search "<words>" [--board ...] [-n 20] [--json]` | 단어와 일치하는 게시물. 가장 잘 맞는 것부터 | 아니요 |
| `co canny post <id> [--json]` | 게시물 하나: 상세 내용, 투표수, 상태, 담당자, 예상 완료일, 최근 댓글 20개 | 아니요 |
| `co canny status <id> <status> [--comment "..."] [--notify] [--yes]` | 상태를 바꿉니다. `--notify`를 쓰면 Canny가 관리자가 아닌 투표자에게 이메일을 보냅니다 | `--yes`가 있을 때 |
| `co canny comment <id> "<text>" [--internal] [--yes]` | 내 관리자 사용자로 댓글을 답니다. `--internal`은 팀 안에서만 보이게 합니다(Canny 무료 요금제에서는 안 됩니다) | `--yes`가 있을 때 |
| `co canny changelog [-n 10] [--json]` | 변경 로그 항목. 게시하지 않은 것부터 | 아니요 |
| `co canny changelog create "<title>" --details <text or -> [--publish] [--yes]` | 새 항목. `--publish`가 없으면 초안입니다. `-`는 stdin에서 텍스트를 읽습니다 | `--yes`가 있을 때 |

`--status`에는 Canny의 기본 상태(`open`, `"under review"`, `planned`, `"in progress"`, `complete`, `closed`)나 팀이 만든 사용자 지정 상태를 넣을 수 있고, 쉼표로 구분해 여러 개를 넣을 수도 있습니다. `--sort score`는 투표가 많은 순서입니다. 투표수는 Canny의 `score`입니다.

`--json`은 텍스트 목록과 같은 필드를 stdout에 JSON 객체 하나로 출력하고, `Next:` 줄은 stderr로 보내므로 출력을 그대로 파싱할 수 있습니다.

## 투표가 가장 많은 미해결 요청 다섯 개

```bash
co canny posts --status open --sort score -n 5
```

```
5 posts; more match, raise -n to see them
6a2889c586d7b8843bf4cf05    72 votes  open          Feature Requests  2026-09-30  Dark mode
...
Next: co canny post 6a2889c586d7b8843bf4cf05
```

각 행은 `post`, `status`, `comment`에 넣는 게시물 ID로 시작합니다.

## 요청을 planned로 표시하고 투표자에게 알리기

```bash
co canny status 6a2889c586d7b8843bf4cf05 planned --comment "On the roadmap for October" --notify
```

```
Change "Dark mode" (6a2889c586d7b8843bf4cf05): open -> planned.
Comment: On the roadmap for October
Votes: 72; this emails its non-admin voters
Recorded as Canny user 6a2889c586d7b8843bf4cf07 (CANNY_USER_ID)
Nothing changed: this was a preview.
Next: co canny status 6a2889c586d7b8843bf4cf05 planned --comment 'On the roadmap for October' --notify --yes
```

변경하려면 `Next:` 줄을 실행하세요. 게시물이 이미 가진 상태로 설정하면 Canny가 받아들이기는 하지만 기록하지 않고 이메일도 보내지 않습니다. 이 경우 미리보기가 알려 줍니다. `co canny comment`만으로는 아무에게도 이메일이 가지 않습니다. 투표자에게 알리려면 `--notify`를 붙여 상태를 바꾸세요.

## 변경 로그

```bash
co canny changelog -n 5
cat notes.md | co canny changelog create "Dark mode" --details - --yes
```

`--publish`가 없으면 항목은 초안입니다. 여기서 API로 만든 항목은 Canny가 구독자에게 이메일로 보내지 않습니다. 이메일은 Canny의 변경 로그 편집기에서 보내세요. Canny API에는 항목을 삭제하는 방법이 없으므로 미리보기를 꼭 확인하세요.

## 열 수는 있는데 목록에는 없는 게시물

목록(`posts`, `search`)과 보드의 게시물 수는 Canny 자체 목록에서 옵니다. 그런데 Canny는 ID로는 열리는 게시물을 목록에서 빼 둘 수 있습니다. 2026-10-01에 테스트 계정에서 확인한 사례입니다. `posts/create`로 테스트 같은 텍스트("[co canny test] ...", "Safe to delete.")를 넣어 만든 게시물은 `co canny post <id>`로 열렸고 상태 변경과 댓글도 받아들였지만, 한 시간이 지나도 `posts/list`, `search`, 보드의 게시물 수에는 나타나지 않았습니다. 같은 방법으로 평범한 텍스트를 넣어 만든 두 번째 게시물은 바로 목록에 나오고 개수에도 포함되었습니다. Canny API에서 보이는 차이는 `posts/retrieve`에 있습니다. 목록에 나온 게시물에는 `idea`(`source: api`)와 작성자의 투표(`score: 1`)가 있지만, 숨겨진 게시물은 `idea: null`과 `score: 0`이고 `ideas/list`에도 없습니다. 이것은 요청의 문제가 아니라 Canny의 동작입니다. `co canny`는 문서화된 `posts/list` 호출로 목록을 가져옵니다. 가장 유력한 원인은 Canny의 스팸 검토(Autopilot)입니다. 스팸으로 보이는 게시물을 관리자가 승인할 때까지 보류하는 기능인데, Canny 관리자 화면에서 확인하지는 않았습니다. 있어야 할 게시물이 보이지 않으면 ID로 열어 보고, Canny의 관리자 받은편지함에서 찾아보세요.

## 무료 요금제

Canny 무료 요금제에는 내부 댓글이 없습니다. `co canny comment --internal --yes`는 `plan does not support internal comments`로 거부됩니다. 이때 `Next:` 줄은 `--internal`을 뺀 같은 댓글을 미리보기로 제시합니다. 그 댓글은 공개되기 때문입니다.

## 요청 한도

Canny는 요금제에 따라 초당 5~20건, 분당 100~600건, 시간당 1,000~15,000건의 요청을 허용하고, 이를 넘으면 `Retry-After` 헤더와 함께 HTTP 429로 응답합니다. `co canny`는 최대 60초까지의 `Retry-After`를 한 번 기다린 뒤 한 번 더 시도합니다. 더 오래 기다려야 하거나(시간당 한도) 두 번째로 429를 받으면 종료 코드 1로 끝나며, 기다려야 할 초와 다시 실행할 명령을 알려 줍니다. 1분 넘게 기다리는 일은 없으므로 에이전트가 한 시간 동안 멈춰 있는 일도 없습니다.

## 오류

실패하면 항상 종료 코드 1로 끝나고, stderr에 원인을 출력하며, `Next:` 줄 하나로 마무리합니다.

| 종료 코드 | 출력 | 다음 명령 |
| --- | --- | --- |
| 1 | `CANNY_API_KEY is not set in ~/.co/keys.env` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny rejected the API key (HTTP <code>: ...)` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny records which admin changed a status ...`(`CANNY_USER_ID` 없음) | `co canny check --email you@example.com` |
| 1 | `No Canny board is named "..."` | `co canny boards` |
| 1 | `Canny refused v1/posts/retrieve (HTTP 400): invalid post id` | `co canny posts` |
| 1 | `Canny refused v1/comments/create (HTTP 400): plan does not support internal comments` | `--internal`을 뺀 같은 댓글(공개) |
| 1 | `Canny's rate limit is reached (HTTP 429) ...` | 기다린 뒤 같은 명령 |
| 2 | 사용법 오류(알 수 없는 플래그, `-n 0`) | `co canny <command> --help` |

## 만들지 않은 기능

게시물 만들기, 사용자를 대신한 투표, 게시물 병합, 태그, 카테고리, 게시물이나 댓글 삭제입니다. Canny API에는 있지만 여기서는 아직 필요하지 않았습니다.
