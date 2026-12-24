---
title: "Claude Code·Codex Canny 피드백 연동 방법 | ConnectOnion"
description: "Claude Code나 Codex가 터미널에서 투표가 가장 많은 Canny 요청을 읽고, 중복을 찾고, 답글을 달고, 상태를 바꾸게 하세요. 변경 전에는 미리보기를 보여 줍니다."
heading: "Claude Code나 Codex를 Canny 피드백에 연결하는 방법"
lead: "Claude Code나 Codex가 터미널에서 투표가 가장 많은 Canny 요청을 읽고, 중복을 찾고, 답글을 달고, 상태를 바꾸게 하세요. 변경 전에는 미리보기를 보여 줍니다."
source: "77814bc452e0"
anchors: ["install-co","save-your-api-key","see-what-people-want-most","change-a-status","ask-your-agent","faq","will-it-email-my-customers-by-accident","can-it-reply-only-to-my-team","can-it-publish-a-changelog","what-can-someone-do-with-the-api-key","do-i-need-a-canny-mcp-server","is-there-a-skill-for-canny","related"]
---

`co env set CANNY_API_KEY`로 Canny 비밀 API 키를 저장하세요. 그러면 Claude Code나 Codex가 `co canny`로 글을 투표순으로 나열하고, 댓글을 읽고, 중복을 찾고, 답글을 달고, 상태를 바꾸고, 변경 로그 초안을 쓸 수 있습니다. 명령에 `--yes`를 넣기 전까지 모든 변경은 미리보기만 보여 주며, 이메일을 받게 될 투표자 수도 알려 줍니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co 설치

Canny 관리자 계정이 필요합니다.

```bash
pip install connectonion
co init
co skills link
```

## 2. API 키 저장하기

Canny의 Settings에서 API로 들어가 키를 복사하세요. 두 번째와 세 번째 줄은 답글과 상태 변경에만 필요합니다. Canny가 누가 변경했는지 기록하기 때문입니다.

```bash
co env set CANNY_API_KEY <key> --secret
co canny check --email you@example.com
co env set CANNY_USER_ID <id>
```

## 3. 사람들이 가장 원하는 것 보기

각 행은 다른 명령에 넣을 글 ID로 시작합니다.

```bash
co canny posts --status open --sort score -n 5
co canny post <post-id>
```

![status, comment, changelog create는 --yes 전까지 미리보기만 한다고 안내하는 co canny --help](/guides-img/canny.png)

## 4. 상태 변경하기

미리보기에 투표 수와 이메일을 받을 사람이 나옵니다. `--notify`를 붙이면 이메일을 보냅니다.

```bash
co canny status <post-id> planned --comment "On the roadmap for March" --notify
```

## 5. 에이전트에게 요청하기

제품 코드 폴더에서 이렇게 말해 보세요. "투표가 가장 많은 열린 요청 10개를 읽고, 코드가 이미 지원하는 것을 알려 주고, 그 요청들에 달 답글 초안을 써 줘."

## 자주 묻는 질문

### 실수로 고객에게 이메일이 가지 않나요?

명령에 `--notify`와 `--yes`가 둘 다 있을 때만 갑니다. 조용히 상태만 바꾸려면 `--notify`를 빼세요.

### 우리 팀에게만 답글을 달 수 있나요?

네. `co canny comment`에 `--internal`을 붙이면 댓글이 팀 안에만 보입니다.

### 변경 로그를 게시할 수 있나요?

초안으로 저장합니다. 공개하려면 `--yes`와 함께 `--publish`를 붙이세요. 이렇게 만든 항목은 Canny가 구독자에게 이메일로 알리지 않습니다.

### 누군가 API 키를 손에 넣으면 무엇을 할 수 있나요?

내 Canny 계정의 비밀 키입니다. `--secret`으로 저장하고 채팅에 붙여 넣지 마세요.

### Canny MCP 서버가 필요한가요?

아니요. `co canny`는 평범한 명령어입니다. 사용법은 `co canny --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Canny용 스킬이 있나요?

네, `co-canny`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co canny`를 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [co canny 레퍼런스](/cli/canny)
- [MCP 서버 없이 Claude Code·Codex Linear 연동하기](/guides/claude-code-linear)
- [MCP 서버 없이 Claude Code·Codex Slack 연동하기](/guides/claude-code-slack)

2026-12-23 업데이트. 연결 확인은 ConnectOnion 1.9.9a5로 실행했습니다. 나머지 명령어는 1.9.8과 1.9.9a5의 도움말과 대조해 확인했습니다.
