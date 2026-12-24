---
title: "Claude Code·Codex Linear 연동: MCP 서버 없이 연결하기 | ConnectOnion"
description: "API 키 하나로 Claude Code나 Codex에 Linear 이슈를 연결하세요. 터미널에서 나열, 검색, 생성, 업데이트, 댓글 작성을 하며, 변경할 때마다 미리보기를 먼저 보여 줍니다."
heading: "MCP 서버 없이 Claude Code나 Codex를 Linear에 연결하기"
lead: "API 키 하나로 Claude Code나 Codex에 Linear 이슈를 연결하세요. 터미널에서 나열, 검색, 생성, 업데이트, 댓글 작성을 하며, 변경할 때마다 미리보기를 먼저 보여 줍니다."
source: "ab407cd54627"
anchors: ["install-co","save-a-linear-api-key","read-your-issues","preview-an-issue-then-create-it","ask-your-agent","faq","how-is-this-different-from-linear39s-mcp-server","can-it-act-as-a-bot-user","will-teammates-be-notified","can-it-close-an-issue","is-there-a-skill-for-linear","related"]
---

Linear에서 개인 API 키를 만들고 `co env set LINEAR_API_KEY`로 저장하세요. 그러면 Claude Code나 Codex가 `co linear`로 이슈를 나열하고, 이슈를 댓글과 함께 읽고, 검색하고, 만들고, 업데이트하고, 댓글을 달 수 있습니다. 만들기, 업데이트, 댓글은 명령에 `--yes`를 넣기 전까지 미리보기만 보여 줍니다. 여기서 한 모든 일은 Linear에 내 이름으로 표시됩니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co 설치

MCP 서버를 추가할 필요가 없습니다.

```bash
pip install connectonion
co init
co skills link
```

## 2. Linear API 키 저장하기

Linear에서 Settings → Security & access → Personal API keys를 여세요. `--secret`은 키를 암호화해 저장합니다.

```bash
co env set LINEAR_API_KEY lin_api_... --secret
co linear check
```

## 3. 이슈 읽기

이슈는 `ENG-123`처럼 이미 알고 있는 이름을 씁니다. 완료된 이슈는 그 상태를 지정해 요청하지 않으면 나오지 않습니다.

```bash
co linear issues --mine
co linear issue ENG-123
co linear search "login redirect"
```

## 4. 이슈를 미리 보고 만들기

팀, 라벨, 사람 이름을 먼저 확인합니다. 틀린 이름이 있으면 명령을 멈추고 쓸 수 있는 이름을 나열합니다.

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority high
co linear create "Login redirect loops" --team ENG --label bug --priority high --yes
```

![읽기 명령은 읽기 전용이고 create, update, comment는 --yes 전까지 미리보기만 한다고 안내하는 co linear --help](/guides-img/linear.png)

## 5. 에이전트에게 요청하기

코드 폴더에서 이렇게 말해 보세요. "ENG-123을 읽고, 이 저장소에서 원인을 찾은 다음, 올릴 댓글을 보여 줘." 미리보기를 검토한 뒤 올리라고 하세요.

## 자주 묻는 질문

### Linear의 MCP 서버와 무엇이 다른가요?

MCP 서버는 클라이언트마다 설정합니다. `co linear`는 Claude Code, Codex, 스크립트, 예약 작업이 모두 실행할 수 있는 명령어 하나입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### 봇 사용자로 동작할 수 있나요?

키를 만든 사람으로 동작합니다. 다른 이름을 쓰려면 별도의 Linear 멤버로 키를 만드세요.

### 팀원에게 알림이 가나요?

네. 앱에서 직접 할 때와 마찬가지로 Linear가 댓글과 변경 사항을 이슈 구독자에게 알립니다.

### 이슈를 닫을 수 있나요?

네. `co linear update ENG-123 --state Done --yes`를 쓰세요. 상태 이름은 팀마다 다르며, `co linear states --team ENG`로 확인할 수 있습니다.

### Linear용 스킬이 있나요?

네, `co-linear`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co linear`를 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [Linear CLI](/cli/linear)
- [회의록을 Linear 이슈로 바꾸기](/guides/meeting-notes-to-linear-issues)
- [Claude Code·Codex Jira 연동](/guides/claude-code-jira)

2026-12-23 업데이트. 연결 확인은 ConnectOnion 1.9.9a5로 실행했습니다. 나머지 명령어는 1.9.8과 1.9.9a5의 도움말과 대조해 확인했습니다.
