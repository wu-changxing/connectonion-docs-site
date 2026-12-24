---
title: "Claude Code·Codex Jira 연동 방법 | ConnectOnion"
description: "Claude Code나 Codex가 터미널에서 Jira Cloud 이슈, 댓글, 최근 변경 사항을 읽게 하세요. 읽기 전용이며, 직접 만든 API 토큰을 사용합니다."
heading: "Claude Code나 Codex를 Jira에 연결하는 방법"
lead: "Claude Code나 Codex가 터미널에서 Jira Cloud 이슈, 댓글, 최근 변경 사항을 읽게 하세요. 읽기 전용이며, 직접 만든 API 토큰을 사용합니다."
source: "5acd87f5dcbd"
anchors: ["install-the-preview","save-your-site-and-token","check-the-connection","read-what-changed","ask-your-agent","faq","can-it-create-or-update-jira-issues","does-it-work-with-jira-server-or-data-center","why-is-an-issue-missing","does-it-read-attachments","how-is-this-different-from-jira39s-mcp-server","is-there-a-skill-for-jira","related"]
---

Atlassian API 토큰을 만들고, 사이트 주소와 이메일, 토큰을 `co env set`으로 저장한 뒤 `co jira verify`를 실행하세요. 그러면 Claude Code나 Codex가 이슈와 댓글, 특정 날짜 이후의 모든 변경 사항을 읽을 수 있습니다. `co jira`는 읽기 전용입니다. 이슈를 만들거나 수정하거나 옮길 수 없습니다. 1.9.9 프리뷰에 있으며 아직 안정 버전에는 없습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 프리뷰 설치

`--pre`를 붙이면 pip이 프리뷰 버전을 설치할 수 있습니다.

```bash
pip install --pre connectonion
co init
co skills link
```

## 2. 사이트와 토큰 저장하기

Atlassian 계정 보안 설정에서 토큰을 만드세요. bash에서 아래 줄을 실행하면 토큰이 화면에 보이거나 셸 기록에 남지 않게 입력받습니다. 사이트 주소만 쓰고 `/browse/…`는 빼세요.

```bash
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
```

## 3. 연결 확인하기

`verify`는 계정과 사이트를 보여 줍니다. `projects`는 그 계정이 읽을 수 있는 프로젝트를 보여 줍니다.

```bash
co jira verify
co jira projects
```

![changes, show, verify, projects, issues를 모두 읽기 전용으로 나열하는 co jira --help](/guides-img/jira.png)

## 4. 변경 사항 읽기

`--project`가 없으면 내가 담당자, 보고자, 지켜보는 사람인 이슈가 나옵니다. 새 댓글도 변경으로 칩니다.

```bash
co jira changes --since 2026-12-21T00:00:00Z
co jira show ALPHA-1
```

## 5. 에이전트에게 요청하기

예를 들면 이렇게 말하세요. "co jira로 월요일부터 ALPHA 프로젝트에서 바뀐 내용을 읽어 줘. 사람별로 묶고 막혀 있는 이슈를 나열해 줘."

## 자주 묻는 질문

### Jira 이슈를 만들거나 업데이트할 수 있나요?

아니요. 그 기능이 필요하면 Atlassian의 명령줄 도구나 MCP 서버를 쓰세요.

### Jira Server나 Data Center에서도 되나요?

주소가 `atlassian.net`으로 끝나는 Jira Cloud용으로 만들었습니다.

### 이슈가 왜 안 보이나요?

토큰은 내 계정이 볼 수 있는 것만 봅니다. 삭제된 이슈와 내가 열 수 없는 이슈는 나오지 않습니다.

### 첨부 파일을 읽나요?

아니요. 필드, 설명, 댓글을 읽습니다.

### Jira의 MCP 서버와 무엇이 다른가요?

MCP 서버는 클라이언트마다 설정합니다. `co jira`는 셸이 있는 에이전트라면 무엇이든 실행할 수 있는 읽기 전용 명령어 하나입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Jira용 스킬이 있나요?

네, `co-jira`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co jira`를 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [Jira CLI](/cli/jira)
- [MCP 서버 없이 Claude Code·Codex Linear 연동하기](/guides/claude-code-linear)
- [Claude Code·Codex Asana 연동](/guides/claude-code-asana)

2026-12-23 업데이트. 모든 명령어를 ConnectOnion 1.9.9a5의 도움말과 대조해 확인했습니다. 실제 계정으로 이 페이지를 따라 해 보지는 않았습니다.
