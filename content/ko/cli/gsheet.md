---
title: "Google Sheets CLI (gsheet CLI)로 행 읽기, 추가, 수정 | ConnectOnion"
description: "터미널이나 AI 에이전트로 시트 목록을 보고 열 이름을 키로 쓰는 JSON을 읽습니다. --where로 행을 필터링하고 새 행을 추가하거나 셀을 수정하세요. 1.9.9 미리보기 버전 전용입니다."
heading: "Google 스프레드시트 CLI (co gsheet)"
source: "e0b5d536e958"
anchors: ["gsheet-cli-quick-start","commands","use-it-from-claude-code-codex-or-another-agent","gsheet-cli-vs-google-sheets-mcp-gws","faq","is-there-a-gsheet-cli-which-version-do-i-need","do-i-need-a-google-cloud-project","see-also"]
---

## gsheet CLI 빠른 시작

1.9.9 미리보기 버전을 설치하고 브라우저에서 로그인하세요. 이미 `co gdrive`에 로그인했다면 `co auth google`은 건너뛰세요.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 명령어

URL, ID 또는 정확한 제목을 입력하세요. 예시에서는 주문표 `Orders`를 씁니다. 각 행의 JSON 키는 첫 행의 열 이름입니다. `--range`로 범위를 지정하면 행 값이 그대로 나옵니다.

```bash
co gsheet read "Orders" --tab Sales
co gsheet read "Orders" --range A1:F50
co gsheet read "Orders" --where status=pending
```

주문 번호를 확인하고 결과의 `_row`를 행 번호로 쓰세요. **`append`와 `update`는 미리보기 없이 즉시 저장합니다.** 복사본에서 각각 실행하고 `7`은 확인한 행 번호로 바꾸세요.

```bash
co gsheet append "Orders" --row '{"order":"DD-001","status":"pending"}'
co gsheet update "Orders" --row 7 --set status=shipped
```

- 시트는 URL, ID, 또는 정확한 제목으로 지정합니다. 제목이 둘 이상의 시트와 일치하면 거부하고 해당 ID들을 보여 줍니다.
- `read`는 행마다 JSON 객체 하나를 출력하며, `update`에 넣을 행 번호인 `_row`가 들어 있습니다. 빈 행은 빠집니다. `--range A1:F50`은 대신 원래 행을 그대로 읽습니다.
- `append`와 `update`에는 1행의 열 이름을 씁니다. 알 수 없는 열은 거부하고 아무것도 쓰지 않습니다. `update`는 `--set`으로 지정한 셀만 바꾸며, 1행은 바꿀 수 없습니다.
- 값은 시트에 직접 입력한 것처럼 들어갑니다. 그래서 `=SUM(B2:B9)`는 수식으로 남고 `1200`은 숫자가 됩니다.

## Claude Code, Codex 등 에이전트에서 사용하기

처리 대기 중인 주문과 행 번호를 보여 주고 승인 후에만 상태를 바꾸라고 요청하세요.

## gsheet CLI와 Google Sheets MCP, gws 비교

셸에 접근할 수 있는 에이전트는 `co gsheet`를 직접 실행합니다. Google Sheets MCP를 쓴다면 클라이언트가 연결하는 서버를 확인하세요. 커뮤니티 버전 `gws`는 OAuth에 Google Cloud 프로젝트가 필요합니다.

## 자주 묻는 질문

### gsheet CLI는 어느 버전에서 쓸 수 있나요?

`co gsheet`는 ConnectOnion 1.9.9 미리보기 버전에서만 지원합니다.

### Google Cloud 프로젝트가 필요한가요?

ConnectOnion에서는 `co auth google`을 실행하고 브라우저에서 승인하세요. `co gdrive`와 같은 로그인을 사용합니다.

## 관련 문서

- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
