---
title: "Asana CLI: 작업, 마감일, 댓글 관리(co asana) | ConnectOnion"
description: "Asana 프로젝트와 작업을 읽고, 마감일을 바꾸고, 작업을 완료 처리하고, 댓글을 다는 Asana CLI입니다. 쓰기 작업은 확인하기 전까지 미리보기만 보여 줍니다."
heading: "Asana CLI(`co asana`)"
source: "b2e01a971d3a"
anchors: ["setup","rows-names-and-gids","read","for-co-rem-changes-and-show","write-preview-then-yes","errors","limits","testing"]
---

터미널에서 Asana 프로젝트와 작업, 그리고 작업에 달린 논의를 읽고, 마감일을 옮기고, 작업을 완료하거나 다시 열고, 댓글을 달 수 있습니다. 모두 내 이름으로 이루어집니다. Asana의 REST API(`https://app.asana.com/api/1.0`)를 개인 액세스 토큰으로 사용합니다. 에이전트용 가이드는 `co-asana` 스킬(`connectonion/useful_skills/co-asana/SKILL.md`)입니다.

`check`, `projects`, `tasks`, `task`, `stories`, `changes`, `show`는 읽기 전용입니다. `update`와 `comment`는 미리보기를 출력하며, `--yes`를 붙이기 전까지 아무것도 바꾸지 않습니다.

> 상태: 아래 예시는 2026-11-02에 `examples/co-asana-evals`의 가상 워크스페이스를 대상으로 실제 명령을 실행해 만들었습니다(네트워크 사용 안 함). 읽기 명령과 `update`, `comment`는 개발 중에 실제 워크스페이스에서도 실행했습니다(2026년 10월). `projects`와 `tasks`의 행은 2026-11-12부터 이 명령들이 출력하는 열 배치로 보여 줍니다. 데이터는 같습니다.

## 설정

터미널에서 실행하세요.

```bash
co auth asana
```

이 명령은 co 브라우저의 전용 탭에서 토큰을 만듭니다(`co-auth-asana`. 공유 메인 탭은 건드리지 않습니다). co 브라우저에 Asana 쿠키가 없으면 asana.com의 Chrome 쿠키를 복사해도 되는지 한 번 묻거나(다른 것은 복사하지 않습니다), 그 창에서 로그인할 때까지 기다립니다. 그런 다음 Asana의 개발자 콘솔과 새 토큰 양식을 열고, 토큰 이름을 `co on <this computer> <date>`로 채우고, 직접 해야 할 부분을 표시합니다. Asana의 API 약관에 동의하고 **Create token**을 누르면, 명령이 토큰을 읽어 Asana에서 확인한 뒤 암호화해 저장합니다. `co env set ASANA_ACCESS_TOKEN <pat> --secret`과 같은 방식이며, 이 명령을 직접 써도 됩니다. 이미 동작하는 토큰이 있으면 그대로 두고 새로 만들지 않습니다. 토큰은 절대 출력하지 않습니다.

어떻게 끝나든, 그리고 붙여넣기를 요청하기 전에, 콘솔 탭은 한 줄짜리 화면으로 바뀌어 토큰이 화면에 남지 않습니다. 복사했거나 직접 로그인해 생긴 Asana 쿠키도 co 브라우저에서 다시 지웁니다. co 브라우저에 원래 있던 Asana 쿠키는 그대로 둡니다.

다음과 같은 경우에는 붙여넣기 방식으로 넘어갑니다. co 브라우저를 쓸 수 없을 때, 어떤 쿠키가 있는지 알 수 없을 때, Asana 쿠키는 있지만 로그인되어 있지 않을 때(이때 로그인하면 새로 생긴 쿠키를 구분해 지울 수 없습니다), 또는 토큰까지 가지 못했을 때(로그인하지 않았거나 5분 안에 Create를 누르지 않은 경우)입니다. 그러면 기본 브라우저에서 [https://app.asana.com/0/my-apps](https://app.asana.com/0/my-apps)를 열고 토큰을 입력받으며, 입력 내용은 화면에 보이지 않습니다. `co auth asana --paste`는 co 브라우저를 전혀 쓰지 않고 바로 이 방식으로 갑니다. 터미널이 없으면 표준 입력에서 한 줄을 읽고(`co auth asana --paste < token.txt`), 30초 동안 아무것도 들어오지 않으면 멈춥니다.

셸에서 내보낸 `ASANA_ACCESS_TOKEN`은 저장된 토큰보다 우선합니다. 3. 확인하세요.

```text
$ co asana check
✓ Asana: acting as Alex Chen <alex@atlas.example>
  Workspace: Atlas Studio  1209000000000010
Next: co asana projects
```

`co asana`만 실행해도 같은 내용이 출력되고, `co asana --help`는 명령어를 보여 줍니다.

토큰은 내 권한으로 동작합니다. 토큰으로 올린 댓글은 내 댓글이며, Asana가 작업의 팔로워에게 알립니다.

## 행, 이름, gid

| 입력하는 값 | 가져오는 곳 |
| --- | --- |
| `tasks`에 넣는 행 번호 | 가장 최근 `co asana projects` 목록 |
| `task`, `stories`에 넣는 행 번호 | 가장 최근 `co asana tasks` 목록 |
| `tasks`에 넣는 프로젝트 이름 | 정확한 이름. 공백이 있으면 따옴표로 감쌉니다 |
| `--workspace` | `co asana check`가 출력하는 이름이나 gid. 워크스페이스가 여러 개일 때만 필요합니다 |
| `--assignee` | `me`, 이메일, 또는 사용자 gid |
| gid | `--ids`, `--json`, 또는 `co asana task`의 첫 줄 |

행은 15분 동안 유효하고, 목록을 출력한 계정에 묶여 있습니다. 목록마다 `Listing: <id>`가 출력되며, `--listing <id>`로 이전 목록을 지정할 수 있습니다. `update`와 `comment`에는 작업 gid를 넣습니다. 행 번호는 해당 `--listing`과 함께 쓸 때만 받습니다. `--json`을 쓰면 행이 저장되지 않으므로 스크립트에서는 gid를 사용하세요.

## 읽기

```text
$ co asana projects
4 projects in Atlas Studio
1.  2026-11-02  Studio  Atlas Website
2.  2026-10-28  Studio  Marketing
3.  2026-10-25  Studio  Events
4.  2026-10-20  Studio  Archive 2025
Listing: 271aa0b04b894c3db8d4a01ff2db881f (15 min; optional --listing ID pins these rows)
Next: co asana tasks 1

$ co asana tasks 1 --assignee me --due-to 2026-11-09
2 open tasks in Atlas Website
1.  open  due 2026-11-07  Alex Chen  Launch checklist
2.  open  due 2026-11-09  Alex Chen  Renew domain
Listing: 4bfe020dd5fa4e1b8460806551f537b1 (15 min; optional --listing ID pins these rows)
Next: co asana task 1
```

행은 열을 맞춰 출력하고 이름은 맨 뒤에 옵니다. 프로젝트는 수정한 날짜 다음에 팀, `archived`, gid를 있는 것만 보여 줍니다. 작업은 상태, 마감일, 담당자를 보여 주고 `--ids`를 붙이면 gid도 보여 줍니다. 터미널 16칸보다 긴 담당자나 팀 이름은 `…`로 끝나므로 이름이 80칸 줄 안에 들어옵니다. 각 행은 여전히 번호(`1.`, `10.`)로 시작하고, `task 1`과 `tasks 1`에 넣는 번호가 바로 이것입니다. 텍스트 배치는 사람이 읽기 위한 것입니다. 스크립트는 형태가 바뀌지 않은 `--json`을 읽으세요.

컬러 터미널에서 `tasks`는 완료되지 않은 작업의 마감일이 지났으면 빨간색으로, 오늘이면 노란색으로 표시합니다. 작업이 완료되었거나 마감일이 없으면 흐리게 표시합니다. 내 이름(토큰의 사용자)은 굵게, 담당자가 없다는 뜻의 `-`는 흐리게 나옵니다. 색이 없어도(`NO_COLOR`) 글자만으로 같은 뜻을 알 수 있습니다.

`tasks`는 `--status done`이나 `all`을 붙이지 않으면 완료되지 않은 작업만 나열합니다. 최대 20개이고(`-n`으로 250개까지) 최근에 수정한 순서입니다. `--due-from`이나 `--due-to`를 쓰면 마감일이 없는 작업은 빠집니다. 마감 시각이 정해진 작업은 그 시각의 현지 날짜로 나열됩니다.

`co asana task <ref>`는 상태, 담당자, 마감일, 팔로워, 프로젝트, 사용자 지정 필드, 링크, 설명, 댓글을 보여 줍니다. `co asana stories <ref>`는 댓글과 담당자 지정 같은 Asana 자체 활동까지, Asana가 기록한 모든 것을 오래된 순서로 누가 했는지와 함께 보여 줍니다.

```text
$ co asana stories 1
3 stories on Launch checklist
  2026-11-02 09:00 Priya Nair  assigned: Priya Nair assigned to Alex Chen
  2026-11-02 09:01 Priya Nair  comment_added: Alex, can you own this? The site goes live on the 10th.
  2026-11-02 20:00 Alex Chen  comment_added: Yes, I'll finish it by 7 Nov.
Next: co asana task 1
```

`--json`은 Asana의 원본 레코드를 stdout에, `Next:` 줄을 stderr에 출력합니다.

## co rem용: `changes`와 `show`

REM의 소스는 해당 `co` 명령어 자체입니다(설계 결정 081, #3249). REM은 무엇이 바뀌었는지는 `co asana changes`에, 작업 하나의 내용은 `co asana show`에 물어보고, 둘 다 사본을 보관하지 않습니다. 두 명령 모두 읽기 전용이며 직접 실행해도 됩니다.

`co asana changes --since <time>`은 그 시각 이후 바뀐 작업을 오래된 변경부터 나열합니다. 시각에는 시간대가 있어야 합니다(`2026-11-01T09:00+11:00` 또는 `...Z`). 없으면 아무것도 보내지 않고 종료 코드 2로 끝납니다. 기본적으로 계정의 모든 워크스페이스에서 나에게 할당된 작업을 읽습니다(워크스페이스마다 요청 한 번. `--workspace`를 쓰면 하나만 읽습니다). 반복해서 쓸 수 있는 `--project <row, ID or exact name>`은 대신 그 프로젝트의 모든 작업을 읽습니다. 워크스페이스가 여러 개일 때 프로젝트를 이름으로 지정하려면 `--workspace`도 필요합니다. 완료도 변경이므로 완료된 작업이 포함되고, 새 댓글이 달린 작업도 포함됩니다. 삭제된 작업은 나오지 않습니다. 다른 사람에게 다시 할당된 작업도 `--project`로 그 프로젝트를 지정하지 않으면 나오지 않습니다. `--since`가 현재보다 미래이면 종료 코드 2로 끝납니다.

```text
$ co asana changes --since 2026-11-01T00:00+11:00
2 tasks assigned to you changed since 2026-11-01 00:00
  2026-11-02 20:30  1209000000000300  Launch checklist
  2026-11-03 20:55  1209000000000330  Book venue
Next: co asana show 1209000000000300
```

`--json`을 쓰면 이렇게 나옵니다.

```json
{
  "since": "2026-11-01T00:00:00+11:00",
  "until": "2026-11-21T07:15:56+00:00",
  "items": [
    {"id": "1209000000000300", "time": "2026-11-02T09:30:00.000Z", "title": "Launch checklist",
     "project": "Atlas Website", "link": "https://app.asana.com/0/1209000000000200/1209000000000300"}
  ]
}
```

`until`은 읽기를 시작한 시각입니다. 이 값을 다음 `--since`에 넣으면 그사이의 변경을 놓치지 않습니다. 읽는 동안 바뀐 작업은 두 목록에 모두 나올 수 있으므로 `id`와 `time`이 같은 것은 하나만 남기세요. `time`은 Asana의 `modified_at`입니다. Asana가 값을 보내지 않으면 `null`이고, 이런 작업은 맨 뒤에 나옵니다.

`co asana show <ref>`는 `co asana task`와 같은 내용을 출력합니다. `--json`을 붙이면 REM이 모든 소스에서 읽는 형식의 항목 하나가 나옵니다.

```json
{
  "id": "1209000000000300",
  "title": "Launch checklist",
  "text": "Final checks before the Atlas site goes live.\n\nComments (oldest first):\n- 2026-11-02T09:01:00.000Z Priya Nair: Alex, can you own this? ...\n- 2026-11-02T09:30:00.000Z Alex Chen (you): Yes, I'll finish it by 7 Nov.\n\n(1 activity record(s) by Asana, such as assignment or completion, not quoted)",
  "author": "Priya Nair", "author_id": "1209000000000101",
  "time": "2026-11-02T09:30:00.000Z",
  "link": "https://app.asana.com/0/1209000000000200/1209000000000300",
  "status": "open", "completed_at": null,
  "assignee": "Alex Chen", "assignee_id": "1209000000000100", "assigned_to_you": true,
  "due": "2026-11-07",
  "projects": ["Atlas Website"],
  "comments": [
    {"author": "Priya Nair", "author_id": "1209000000000101", "you": false,
     "time": "2026-11-02T09:01:00.000Z", "text": "Alex, can you own this? ..."},
    {"author": "Alex Chen", "author_id": "1209000000000100", "you": true,
     "time": "2026-11-02T09:30:00.000Z", "text": "Yes, I'll finish it by 7 Nov."}
  ]
}
```

`text`는 설명 다음에 모든 댓글을 오래된 순서로 이은 것이며, 토큰 소유자의 댓글 뒤에는 `(you)`가 붙습니다. Asana 자체 활동은 개수만 세고 내용은 옮기지 않습니다. `you`와 `assigned_to_you`는 이름이 아니라 Asana 사용자 ID를 비교하므로 동명이인을 나로 착각하지 않습니다(`--json`은 이를 위해 토큰이 누구로 동작하는지 읽습니다). `author`는 작업을 만든 사람입니다. `completed_at`은 완료한 시각이고, 아직 열려 있으면 `null`입니다. 완료한 뒤에 달린 댓글은 `time`을 뒤로 옮기지만 `completed_at`은 바꾸지 않습니다. 인용 `asana:<id>`는 `show`로 열리므로 작업의 현재 모습을 보여 줍니다. 그 뒤로 바뀌었는지 알려면 `time`을 인용한 시점과 비교하세요. 삭제되었거나 더 이상 볼 수 없는 작업은 종료 코드 1로 끝납니다.

## 쓰기: 미리보기 후 `--yes`

```text
$ co asana update 1209000000001001 --due-on 2026-11-14
Preview — would change Launch checklist. Nothing changed in Asana.
  task:        Launch checklist  1209000000001001
  due:         2026-11-07 → 2026-11-14
Next: co asana update 1209000000001001 --due-on 2026-11-14 --yes

$ co asana update 1209000000001001 --due-on 2026-11-14 --yes
✓ Updated Launch checklist  1209000000001001: due 2026-11-14
Next: co asana task 1209000000001001

$ co asana comment 1209000000001003 "Thanks Bob, Wednesday works"
Preview — would comment on Send logo files. Nothing changed in Asana.
  task:        Send logo files  1209000000001003
  comment:     Thanks Bob, Wednesday works
Next: co asana comment 1209000000001003 'Thanks Bob, Wednesday works' --yes
```

- `update`는 지정한 것만 바꿉니다. `--due-on YYYY-MM-DD`, `--done`, `--open` 중에서 지정하세요. 마감 시각이 정해진 작업은 거부합니다(종료 코드 2). `--due-on`을 쓰면 시각이 사라지기 때문입니다. 그런 작업은 Asana에서 바꾸세요.
- `comment <gid> -`는 표준 입력에서 텍스트를 읽습니다. 텍스트는 끝의 줄바꿈까지 받은 그대로 전송됩니다.
- 결과를 알 수 없는 쓰기(요청을 보낸 뒤 Asana가 시간 초과되거나 5xx로 응답한 경우)는 종료 코드 1로 끝나며, "the change may have been saved. Check before running it again."과 작업을 읽는 `Next:`를 출력합니다. 자동으로 다시 보내는 일은 절대 없습니다.

## 오류

실패하면 항상 stderr에 `✗ <cause>`와 `Next:` 명령 하나를 출력합니다.

| 종료 코드 | 원인 | 출력(예시) | 다음 명령 |
| --- | --- | --- | --- |
| 1 | 토큰 없음 | `ASANA_ACCESS_TOKEN is not set in ~/.co/keys.env. Create a personal access token at https://app.asana.com/0/my-apps; co auth asana saves it (or co env set ASANA_ACCESS_TOKEN <pat> --secret)` | `co auth asana` |
| 1 | 토큰이 거부됨 | `Asana rejected ASANA_ACCESS_TOKEN: Not Authorized. Make a new token at https://app.asana.com/0/my-apps and save it with co auth asana` | `co auth asana` |
| 1 | 저장된 토큰을 열 수 없음 | `ASANA_ACCESS_TOKEN is saved encrypted but cannot be opened: no agent key at ~/.co/keys/agent.key. …` | `co init`(에이전트 키가 없을 때), 그 밖에는 토큰을 다시 저장 |
| 1 | 없거나 볼 수 없는 작업 | `No Asana task 1209000000009999, or this token cannot see it (… HTTP 404)` | `co asana tasks "<project>"` |
| 1 | 재시도 후에도 요청 한도 초과 | `Read 0 tasks, incomplete; nothing was listed: Asana asked to wait 30 s before the next request (HTTP 429). Try again later` | `co asana check` |
| 1 | 목록을 읽다가 중단됨 | `Read 1 task, incomplete; nothing was listed: Asana: Server Error (HTTP 500)` | `co asana check`. 목록은 다시 읽어도 안전합니다 |
| 1 | 쓰기 결과를 알 수 없음 | `Asana: Server Error (HTTP 500); the change may have been saved. Check before running it again.` | `co asana task <gid>` / `co asana stories <gid>` |
| 2 | 오래되었거나 없는 목록 | `No recent Asana projects list to take row 1 from` | `co asana projects` |
| 2 | 쓰기에 `--listing` 없이 행 번호 사용 | `Row 1 needs the --listing it came from before anything is changed; or give the task gid` | `co asana tasks "<project>"` |
| 2 | 알 수 없는 프로젝트나 워크스페이스 이름 | `No project named 'Website' in Atlas Studio` | `co asana projects` |
| 2 | 잘못된 날짜, `--done`과 `--open`을 함께 사용 | `--due-on takes a date like 2026-10-16, not '14/11/2026'` | `co asana update --help` |
| 2 | 마감 시각이 정해진 작업 | `Task … is due at a time (…); --due-on would drop the time. Change it in Asana` | `co asana task <gid>` |

## 제한 사항

- 만들기, 삭제, 할당, 이름 변경, 마감일 지우기, 마감 시각이 정해진 작업 옮기기는 할 수 없습니다.
- `tasks`는 모든 페이지를 읽고 로컬에서 걸러 냅니다. 아주 큰 프로젝트는 100개 단위 페이지 수만큼 요청이 필요합니다.
- `--project` 없는 `changes`는 지금 나에게 할당된 작업만 봅니다. 다른 사람에게 다시 할당된 작업은 변경으로 나오지 않고 목록에서 빠집니다.
- `changes`는 `modified_at`을 사용합니다. Asana 문서에 따르면 댓글을 새로 달거나 삭제하면 이 값이 갱신됩니다. 댓글을 수정한 경우에는 갱신되지 않을 수 있으므로 그런 작업은 목록에 나오지 않을 수 있습니다.
- 개인 액세스 토큰만 지원하며 OAuth는 지원하지 않습니다.

## 테스트

```bash
pytest tests/unit/test_asana.py tests/unit/test_asana_commands.py   # fake Asana, no network
cd examples/co-asana-evals
co benchmark check co-asana
co eval run co-asana --agent agent.py --skill co-asana --invoke explicit --runs 1 --max-iterations 15
```

이 평가는 가상 워크스페이스를 대상으로 실제 명령을 실행하며, Asana에는 전혀 접속하지 않습니다. [examples/co-asana-evals/README.md](https://github.com/openonion/connectonion/blob/main/examples/co-asana-evals/README.md)를 참고하세요.
