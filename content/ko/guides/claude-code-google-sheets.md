---
title: "Claude Code·Codex Google Sheets 연동 방법 | ConnectOnion"
description: "Claude Code나 Codex가 터미널에서 Google Sheets(구글 시트)의 행을 읽고, 행을 추가하고, 셀 하나를 바꾸게 하세요. 파일을 내려받아 다시 올릴 필요가 없습니다."
heading: "Claude Code나 Codex를 Google Sheets에 연결하는 방법"
lead: "Claude Code나 Codex가 터미널에서 Google 시트의 행을 읽고, 행을 추가하고, 셀 하나를 바꾸게 하세요. 파일을 내려받아 다시 올릴 필요가 없습니다."
source: "dedad308f188"
anchors: ["install-the-preview-and-connect-google","find-the-sheet-and-read-it","filter-the-rows","add-a-row-or-change-a-cell","ask-your-agent-and-keep-approval-on-for-writes","faq","can-i-undo-a-change","are-formulas-kept","can-it-create-a-new-sheet","the-stable-release-does-not-have-it-what-can-i-use","do-i-need-a-google-sheets-mcp-server","is-there-a-skill-for-google-sheets","related"]
---

`co auth google`을 실행한 다음 `co gsheet`를 쓰세요. 첫 행을 열 이름으로 삼아 시트를 행마다 JSON 객체 하나로 읽으므로 에이전트가 쉽게 걸러낼 수 있습니다. 다른 사람이 편집하는 중에도 행을 추가하거나 지정한 셀을 바꿀 수 있습니다. 추가와 변경은 미리보기 없이 바로 적용됩니다. `co gsheet`는 1.9.9 프리뷰에 있으며 아직 안정 버전에는 없습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 프리뷰를 설치하고 Google 연결하기

`--pre`를 붙이면 pip이 프리뷰 버전을 설치할 수 있습니다. 이 로그인으로 Gmail, Drive, Calendar, YouTube도 쓸 수 있습니다.

```bash
pip install --pre connectonion
co init
co skills link
co auth google
```

## 2. 시트를 찾아 읽기

링크, ID, 정확한 제목 중 하나를 쓰세요. 첫 행에는 열 이름이 있어야 합니다.

```bash
co gsheet list
co gsheet read "Video tracker"
```

![list와 read는 읽기 전용, append와 update는 시트에 바로 쓴다고 안내하는 co gsheet --help](/guides-img/google-sheets.png)

## 3. 행 걸러내기

각 결과의 `_row`가 `update`에 필요한 행 번호입니다.

```bash
co gsheet read "Video tracker" --where status=filming
```

## 4. 행을 추가하거나 셀 바꾸기

모르는 열이 있으면 거부하고 아무것도 쓰지 않습니다. 먼저 시트 사본에서 시험해 보세요.

```bash
co gsheet append "Video tracker" --row '{"topic":"Launch","status":"to film"}'
co gsheet update "Video tracker" --row 7 --set status=published
```

## 5. 에이전트에게 요청하고, 쓰기에는 승인 유지하기

이 두 규칙을 쓰면 Claude Code가 읽기는 스스로 하고 쓰기 전에는 여전히 물어봅니다.

```json
{
  "permissions": {
    "allow": ["Bash(co gsheet list *)", "Bash(co gsheet read *)"]
  }
}
```

## 자주 묻는 질문

### 변경을 되돌릴 수 있나요?

Google Sheets에서 파일 → 버전 기록을 쓰세요. `co gsheet`에는 실행 취소가 없습니다.

### 수식이 유지되나요?

값은 직접 입력한 것처럼 들어갑니다. 그래서 `=SUM(B2:B9)`는 수식으로 남고 `1200`은 숫자가 됩니다.

### 새 시트를 만들 수 있나요?

아니요. 먼저 Google Sheets에서 만드세요.

### 안정 버전에는 없는데 무엇을 쓸 수 있나요?

[co gdrive](/guides/claude-code-google-drive)는 시트의 첫 번째 탭을 CSV로 다운로드합니다. 읽기만 한다면 충분합니다.

### Google Sheets MCP 서버가 필요한가요?

아니요. `co gsheet`는 평범한 명령어입니다. 사용법은 `co gsheet --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Google Sheets용 스킬이 있나요?

아직 없습니다. 에이전트에게 `co gsheet --help`를 읽으라고 하세요. 모든 옵션이 설명되어 있습니다.

## 관련 문서

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Codex × Google Sheets](/guides/codex-google-sheets)
- [Hermes Agent × Google Sheets](/guides/hermes-agent-google-sheets)
- [OpenCode × Google Sheets](/guides/opencode-google-sheets)
- [Grok Bot × Google Sheets](/guides/grok-bot-google-sheets)
- [co gsheet 레퍼런스](/cli/gsheet)
- [Claude Code·Codex Google Drive 연동](/guides/claude-code-google-drive)
- [Claude Code·Codex Gmail 연동](/guides/claude-code-gmail)

2026-12-23 업데이트. list는 ConnectOnion 1.9.9a5로 실행했습니다. 나머지 명령어는 그 버전의 도움말과 대조해 확인했습니다.
