---
title: "Linear CLI: 이슈 나열, 생성, 업데이트(co linear) | ConnectOnion"
description: "터미널과 AI 에이전트를 위한 Linear CLI입니다. 이슈를 검색하고, 읽고, 만들고, 업데이트하고, 댓글을 다세요. 쓰기는 --yes를 붙이기 전까지 미리보기만 보여 줍니다."
heading: "Linear CLI(`co linear`)"
source: "357412b79284"
anchors: ["setup","names-not-ids","commands","read","write-preview-then-yes","errors","limits","testing"]
---

터미널에서 내 계정으로 Linear 이슈를 나열하고, 읽고, 검색하고, 만들고, 업데이트하고, 댓글을 다세요. 개인 API 키로 Linear의 GraphQL API(`https://api.linear.app/graphql`)를 사용합니다(#2049).

읽기 명령은 모두 읽기 전용입니다. `create`, `update`, `comment`는 미리보기를 출력하며, `--yes`를 붙이기 전까지 아무것도 바꾸지 않습니다.

> 상태: 2026-10-01에 실제 워크스페이스에서 실행했고(모든 읽기, 알 수 없는 이슈와 상태, real_api 테스트를 통한 생성 → 댓글 → 업데이트), 단위 테스트에서는 가짜 Linear를 상대로 실행했습니다. [테스트](#testing)를 참고하세요.

## 설정

1. Linear에서 **Settings → Security & access → Personal API keys**를 열고 키를 만드세요. `lin_api_`로 시작합니다.
2. 암호화해서 저장하세요.

   ```bash
   co env set LINEAR_API_KEY lin_api_... --secret
   ```

   `--secret`이 없으면 `~/.co/keys.env`에 일반 텍스트로 저장되며, 이 방식도 동작합니다. 셸에서 내보낸 `LINEAR_API_KEY`가 있으면 둘보다 우선합니다.
3. 확인하세요.

   ```bash
   co linear check
   # ✓ Linear workspace Acme linear.app/acme
   #   Acting as Ellis <ellis@example.com>
   # Next: co linear issues --mine
   ```

키는 내 권한으로 동작합니다. 이 키로 만든 이슈와 댓글은 내 것으로 표시됩니다.

## id 대신 이름

이슈는 사람들이 쓰는 식별자 `ENG-123`으로 지정합니다. 나머지는 모두 Linear에 표시되는 이름으로 지정하고, id는 명령이 찾아 줍니다.

| 입력 | 의미 | 나열하는 명령 |
| --- | --- | --- |
| `--team ENG` | 팀 키(또는 정확한 팀 이름) | `co linear teams` |
| `--state "In Progress"` | 워크플로 상태. `update`에서는 이슈가 속한 팀의 상태 | `co linear states --team ENG` |
| `--project "Q4 Launch"` | 프로젝트 이름 | `co linear projects` |
| `--label bug` | 해당 팀 또는 워크스페이스의 라벨 | `co linear labels --team ENG` |
| `--assignee me` / `--assignee bo@example.com` | 나, 또는 멤버의 이메일 | `co linear users` |
| `--priority 2` / `--priority high` | 0 없음, 1 긴급, 2 높음, 3 보통, 4 낮음 |  |

이름은 대소문자를 구분하지 않습니다. 알 수 없는 이름을 쓰면 종료 코드 1로 끝나며, 유효한 이름과 그것을 나열하는 명령을 알려 줍니다.

```text
✗ No label in ENG 'bgu'. Valid: Bug, auth
Next: co linear labels --team ENG
```

## 명령어

### 읽기

```bash
co linear issues --mine                         # your open issues, newest update first
co linear issues --team ENG --state "In Progress" -n 50
co linear issues --project "Q4 Launch" --json
co linear issue ENG-123                         # details, labels, link, description, comments
co linear search "login redirect"               # Linear's full-text search, open or closed
co linear teams | projects | states | labels | users
co linear check
```

`issues`는 `--state`로 지정하지 않는 한 완료되거나 취소된 이슈를 제외합니다(`--state Done`은 끝난 작업을 나열합니다). 목록은 이슈마다 한 줄씩 출력합니다.

```text
2 open issues assigned to you
ENG-2  In Progress  High         Ellis  2026-09-30  Login redirect loops
ENG-1  Todo         No priority  -      2026-09-01  Old crash
Next: co linear issue ENG-2
```

`--json`은 같은 필드(`id`, `title`, `state`, `assignee`, `priority`, `updated`)를 stdout에 JSON 배열로 출력합니다. `Next:` 줄은 stderr로 나가므로 stdout을 그대로 파싱할 수 있습니다. `co linear issue ENG-123 --json`에는 `url`, `team`, `project`, `labels`, `created`, `description`, `comments`가 추가됩니다.

### 쓰기: 미리보기 후 `--yes`

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority 2 --assignee me
co linear update ENG-123 --state Done --assignee me --priority 1
co linear comment ENG-123 "Fixed in #42"
```

각 명령은 이름을 이미 id로 찾은 상태에서 무엇을 할지, 그리고 `--yes`를 붙여 실행할 정확한 명령을 출력합니다.

```text
Preview — would change ENG-2 Login redirect loops. Nothing changed in Linear.
  state:       In Progress → Done
Next: co linear update ENG-2 --state Done --yes
```

긴 설명이나 댓글은 `-`를 써서 표준 입력으로 넘길 수 있습니다.

```bash
cat report.md | co linear create "Crash on login" --team ENG --description - --yes
echo "Fixed in #42" | co linear comment ENG-123 - --yes
```

`create`는 이슈를 팀의 기본 상태로 만듭니다. `update`는 지정한 필드만 바꿉니다. 업데이트와 댓글은 Linear가 이슈 구독자에게 알립니다.

## 오류

실패하면 모두 종료 코드 1로 끝나며, stderr에 원인과 `Next:` 명령 하나를 출력합니다.

| 원인 | 출력 | 다음 명령 |
| --- | --- | --- |
| 키 없음 | `LINEAR_API_KEY is not set in ~/.co/keys.env. Create a personal API key in Linear Settings → Security & access → Personal API keys, then save it` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| 키가 취소되었거나 틀림 | `Linear rejected LINEAR_API_KEY: You need to authenticate to access this operation. …` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| 알 수 없는 이슈 | `No issue ENG-999 in this workspace` | `co linear search "<words from its title>"` |
| 알 수 없는 이름 | `No team 'XYZ'. Valid: ENG, OPS` | 해당 나열 명령 |
| 그 밖의 GraphQL 오류 | `Linear: <Linear's message>` | `co linear check` |

바꿀 내용 없이 `update`를 실행하면 종료 코드 2로 끝나며 `co linear update --help`를 안내합니다.

## 제한 사항

- 목록은 최대 250개 레코드(팀, 상태, 라벨, 프로젝트, 멤버)를 담은 한 페이지만 읽습니다. 그보다 큰 워크스페이스는 아직 여러 페이지로 나눠 읽지 않습니다.
- 담당자는 `me` 또는 이메일로 지정합니다. 표시 이름으로는 찾지 않습니다.
- 이 버전에는 삭제, 보관, 라벨 편집, 사이클, OAuth가 없습니다.

## 테스트

```bash
pytest tests/unit/test_linear_commands.py                 # fake Linear, no network
pytest -m real_api tests/e2e/real_api/test_real_co_linear.py -s
```

실제 테스트는 명령과 같은 방식으로 키를 찾고(셸, `~/.co/keys.env`, `--secret` 저장소 순서), 어디에도 설정되어 있지 않으면 건너뜁니다.

실제 테스트는 모든 목록을 읽은 다음, 첫 번째 팀(또는 `LINEAR_TEST_TEAM`)에 `[co linear real_api test] safe to close …`라는 제목의 이슈 하나를 만들고, 댓글을 달고, 완료 상태로 옮깁니다. 닫힌 이슈는 워크스페이스에 남습니다.
