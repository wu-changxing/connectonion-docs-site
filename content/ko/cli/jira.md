---
title: "읽기 전용 Jira CLI: 이슈와 댓글 읽기(co jira) | ConnectOnion"
description: "읽기 전용 Jira Cloud CLI입니다. 프로젝트를 나열하고, 이슈를 댓글과 함께 읽고, 특정 날짜 이후 바뀐 내용을 확인하세요. 1.9.9 프리뷰에 있습니다."
heading: "Jira CLI(`co jira`)"
source: "611ae3c3f152"
anchors: ["connect-a-test-account","read-what-changed","json-and-live-citations","limits-and-verification"]
---

`co jira`로 내가 관련된 Jira Cloud 이슈, 프로젝트 전체, 또는 이슈 하나를 댓글과 함께 읽습니다. 모든 명령은 읽기 전용이며, 원본 사본이나 로컬 체크포인트를 남기지 않습니다.

## 테스트 계정 연결하기

선택한 Jira Cloud 프로젝트를 읽을 권한이 있는 계정을 쓰세요. `co jira verify --help`부터 시작하세요. 사이트 루트와 이메일을 설정한 다음, Bash/Git Bash에서 화면에 보이지 않는 입력으로 토큰을 넣습니다(토큰 값을 명령, 스크린샷, 채팅, 소스 파일에 그대로 붙여 넣지 마세요).

```sh
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
co jira verify
co jira projects
```

Atlassian 토큰과 연결된 이메일과, 읽기 권한이 있는 지원되는 토큰을 쓰세요. 확인 명령은 그 계정만 확인하며, 모든 프로젝트에 접근할 수 있는지는 확인하지 않습니다. 다른 설정을 선택했다면 모든 명령에 `co --env-file PATH`를 유지하세요. 인증 오류가 나면 안전한 복구 단계를 알려 줍니다.

## 바뀐 내용 읽기

```sh
co jira changes --since 2026-11-01T00:00:00Z
co jira changes --project ALPHA --since 2026-11-01T00:00:00Z --json
co jira changes --project ALPHA --issues ALPHA-1 --since 2026-11-01T00:00:00Z
co jira show ALPHA-1
co jira issues ALPHA ALPHA-1 ALPHA-2 --json
```

`--project`가 없으면 `changes`는 토큰으로 읽을 수 있는 모든 프로젝트에서 내가 관련된 이슈(담당자, 보고자, 관찰자)를 읽습니다. `co asana changes`가 나에게 할당된 작업을 읽는 것과 같은 방식입니다. `--project`는 대신 그 프로젝트의 모든 이슈를 읽습니다. `--issues`를 반복해 특정 이슈로 좁힐 수 있습니다. 새 댓글도 이슈를 바꾸므로 목록에 나옵니다. `show`는 이슈 하나를 모든 댓글과 함께 읽습니다. 선택 옵션인 `--project`를 쓰면 다른 프로젝트의 키는 읽기 전에 거부합니다. 검색과 댓글의 모든 페이지를 가져온 뒤에야 성공으로 처리합니다. 삭제되었거나 접근할 수 없는 항목을 근거로 '읽었는데 비어 있다'고 판단해서는 안 됩니다.

## JSON과 실시간 인용

`--json`이 없으면 두 명령 모두 사람이 읽기 좋은 행을 출력합니다. `changes --json`은 `{since, until, scope, items}`를 돌려줍니다. 항목마다 `id`, `version`, `time`, `title`, `project`, `status`, `link`가 있습니다. `until`을 다음 `--since`에 넣으세요. 경계 시각이 포함되므로 같은 항목이 반복될 수 있습니다. id/version으로 중복을 제거하세요. 커서는 호출하는 쪽이 관리하며, 명령은 커서를 저장하지 않습니다.

`show --json`은 `id`, `title`, `text`, `author`, `author_id`, `time`, `link`, `source`, `version`, `project`, `status`, `resolved_at`, `assignee`, `assignee_id`, `assigned_to_you`, `due`, `comments`를 돌려줍니다. `text`는 ADF에서 변환한 설명 다음에 모든 댓글을 오래된 순서로 작성자, 시각과 함께 이은 것이며, 내 댓글에는 `(you)`가 붙습니다. 이름이 같은 사람이 있을 수 있으므로 각 댓글에는 `author_id`와 `you`가 들어 있습니다. 첨부 파일과 변경 기록은 읽지 않습니다. `version`은 Jira 자체의 업데이트 시각을 따릅니다. 수정이나 댓글마다 이 시각이 바뀌므로 `changes`와 `show`의 값이 일치합니다. 저장된 사본을 뜻하지는 않습니다.

`jira:ALPHA-1`로 인용하고 `co jira show ALPHA-1 --json`으로 읽으세요. 인용한 뒤에 내용이 바뀌었을 수 있습니다. 없거나 접근할 수 없는 이슈는 실패로 보고하며, 과거 스냅샷으로 대신하지 않습니다. 소스 선택과 승인은 REM이 맡습니다. Jira 토큰이 동작한다고 해서 읽는 데 동의했다는 뜻은 아닙니다.

`--json`에서는 stdout에 데이터만 나오고, 오류와 다음 단계 메시지는 stderr로 갑니다. 변경 목록이 비어 있는 경우를 포함해 읽기에 성공하면 종료 코드 0입니다. 소스 실패는 일부만 담긴 성공 목록을 내놓지 않고 종료 코드 1로, CLI 사용법 오류는 종료 코드 2로 끝납니다. 다시 시도하기 전에 출력된 복구 명령을 따르세요.

## 제한 사항과 확인

만들기, 업데이트, 삭제, 동기화, 내보내기, 로컬 스냅샷 저장소는 제공하지 않습니다. 예제와 다음 명령은 `co jira <command> --help`로 확인하세요. 자동화 워크플로에서 이 소스를 쓰기 전에, 민감하지 않은 테스트 이슈, 변경이 없는 기간, 다른 프로젝트 거부, JSON 파싱을 확인하세요. 소스 CLI를 검증한 것만으로는 REM의 야간 단계나 Reader가 이를 받아들인다는 증거가 되지 않습니다.
