---
title: "Claude Code·Codex Asana 연동 방법 | ConnectOnion"
description: "Claude Code나 Codex로 Asana 프로젝트와 작업을 나열하고, 댓글을 읽고, 마감일을 바꾸고, 완료 처리하세요. 모든 변경은 먼저 미리보기를 보여 줍니다."
heading: "Claude Code나 Codex를 Asana에 연결하는 방법"
lead: "Claude Code나 Codex로 Asana 프로젝트와 작업을 나열하고, 댓글을 읽고, 마감일을 바꾸고, 완료 처리하세요. 모든 변경은 먼저 미리보기를 보여 줍니다."
source: "587b4a97c3e5"
anchors: ["install-co","connect-asana","list-projects-and-tasks","change-a-task","ask-your-agent","faq","can-it-create-tasks","why-does-it-refuse-to-change-a-due-day","will-followers-be-notified","i-have-several-workspaces-how-do-i-choose","do-i-need-a-asana-mcp-server","is-there-a-skill-for-asana","related"]
---

`co auth asana`를 실행해 개인 액세스 토큰을 저장하세요. 그러면 Claude Code나 Codex가 `co asana`로 프로젝트와 작업을 나열하고, 작업을 댓글과 함께 읽고, 바뀐 내용을 확인하고, 마감일을 옮기고, 작업을 완료 처리하고, 댓글을 달 수 있습니다. 명령에 `--yes`를 넣기 전까지 변경은 미리보기만 보여 줍니다. 새 작업을 만들 수는 없습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co 설치

MCP 서버를 추가할 필요가 없습니다.

```bash
pip install connectonion
co init
co skills link
```

## 2. Asana 연결

기본적으로 `co` 브라우저에서 토큰을 대신 만들어 줍니다. 이를 위해 asana.com의 Chrome 쿠키를 복사하고, 끝나면 삭제합니다. 토큰을 직접 만들고 싶다면 `--paste`를 쓰세요.

```bash
co auth asana --paste
co asana check
```

## 3. 프로젝트와 작업 나열하기

두 번째 명령에는 첫 번째 목록의 행 번호를 쓰세요. `--status all`을 붙이지 않으면 완료되지 않은 작업만 보입니다.

```bash
co asana projects
co asana tasks 1 --assignee me --due-to 2027-01-15
co asana task 1
```

![update와 comment는 --yes 전까지 미리보기만 한다고 안내하는 co asana --help](/guides-img/asana.png)

## 4. 작업 변경하기

한 번 실행해 이전 값과 새 값을 확인한 뒤, `--yes`를 붙여 다시 실행하세요.

```bash
co asana update 1209876543210987 --due-on 2027-01-20
co asana update 1209876543210987 --due-on 2027-01-20 --yes
```

## 5. 에이전트에게 요청하기

예를 들면 이렇게 말하세요. "co asana로 마감이 지난 내 작업을 나열해 줘. 작업마다 새 마감일을 제안하고 미리보기를 보여 줘."

## 자주 묻는 질문

### 작업을 만들 수 있나요?

아니요. 마감일 변경, 완료 처리나 다시 열기, 댓글 달기만 할 수 있습니다.

### 왜 마감일 변경을 거부하나요?

마감에 시각까지 정해져 있으면, 새 마감일로 바꿀 때 시각이 사라지기 때문입니다. 그런 작업은 Asana에서 바꾸세요.

### 팔로워에게 알림이 가나요?

댓글을 달면 Asana가 작업의 팔로워에게 알립니다. 댓글은 내 이름으로 올라갑니다.

### 워크스페이스가 여러 개인데 어떻게 고르나요?

`co asana check`가 출력하는 이름이나 ID를 `--workspace`에 넣으세요.

### Asana MCP 서버가 필요한가요?

아니요. `co asana`는 평범한 명령어입니다. 사용법은 `co asana --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Asana용 스킬이 있나요?

네, `co-asana`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co asana`를 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [co asana 레퍼런스](/cli/asana)
- [MCP 서버 없이 Claude Code·Codex Linear 연동하기](/guides/claude-code-linear)
- [MCP 서버 없이 Claude Code·Codex Notion 연동하기](/guides/claude-code-notion)

2026-12-23 업데이트. 모든 명령어를 ConnectOnion 1.9.8과 1.9.9a5의 도움말과 대조해 확인했습니다. 실제 계정으로 이 페이지를 따라 해 보지는 않았습니다.
