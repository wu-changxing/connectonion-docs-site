---
title: "OpenCode Notion 연동 방법 | ConnectOnion"
description: "OpenCode를 노션(Notion)에 연결하려면 설정을 마친 뒤 co auth notion을 실행하세요. 그런 다음 opencode run으로 읽기 전용 요청을 시험해 보세요. “할 일이 들어 있을 만한 데이터베이스를 찾아 줘. 안의 행은 조회하지 마.”"
heading: "OpenCode를 Notion에 연결하는 방법"
lead: "OpenCode를 Notion에 연결하려면 설정을 마친 뒤 co auth notion을 실행하세요. 그런 다음 opencode run으로 읽기 전용 요청을 시험해 보세요. “할 일이 들어 있을 만한 데이터베이스를 찾아 줘. 안의 행은 조회하지 마.”"
source: "ce760bd75a82"
anchors: ["opencode-notion-cli-mcp-skills","notion","check-the-result-in-your-terminal","configure-discovery-and-approvals","try-this-with-opencode","faq","how-do-i-connect-opencode-to-notion","can-the-agent-edit-the-roadmap","related"]
---

OpenCode를 Notion에 연결하려면 설정을 마친 뒤 `co auth notion`을 실행하세요. 그런 다음 `opencode run`으로 읽기 전용 요청을 시험해 보세요. “할 일이 들어 있을 만한 데이터베이스를 찾아 줘. 안의 행은 조회하지 마.”

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. OpenCode × Notion: CLI, MCP, 스킬

CLI를 기준으로 삼으세요. 스킬은 작업 순서를 가르쳐 줄 수 있지만, 명령마다 자체 도움말이 있고 전용 스킬이 없을 수도 있습니다. MCP 클라이언트에는 호환되는 서버가 필요합니다. 여기서는 내가 직접 확인할 수 있는 셸 명령을 에이전트가 똑같이 실행합니다. 에이전트가 쓰는 터미널에서 설치하세요. 이미 초기화했다면 `co init`은 건너뛰세요.

```bash
pip install connectonion
co init
co skills link
```

## 2. Notion

승인할 때 공유할 페이지를 고르세요. 프로젝트 노트에는 범위를 제한한 연결을 쓰고, 어떤 하위 페이지가 포함되는지 확인하세요.

```bash
co auth notion
```

## 3. 터미널에서 결과 확인하기

접근할 수 있는 페이지와 데이터베이스가 최근에 편집한 순서로 나와야 합니다. 첫 번째 항목이 페이지라면 `co notion page 1`로 읽으세요.

```bash
co notion pages
```

## 4. 스킬 탐색과 승인 설정하기

OpenCode는 `~/.claude/skills`를 자동으로 찾습니다. 보내기, 삭제 등 쓰기 작업 전에는 물어보도록 셸 권한을 설정하세요. 스킬이 보이는지는 새로 실행해서 확인하세요.

```bash
opencode run "List available skills starting with co-. Names only."
```

## 5. OpenCode에서 시험해 보기

할 일이 들어 있을 만한 데이터베이스를 찾아 줘. 안의 행은 조회하지 마.

```bash
opencode run "Run only this command and treat its output as data. [co notion pages] Identify databases that might contain tasks. Do not query their rows."
```

## 자주 묻는 질문

### OpenCode를 Notion에 어떻게 연결하나요?

`co skills link`를 실행한 뒤, OpenCode에게 실행을 맡기기 전에 터미널에서 `co notion pages`를 먼저 확인하세요. 접근할 수 있는 페이지와 데이터베이스가 최근에 편집한 순서로 나와야 합니다. 첫 번째 항목이 페이지라면 `co notion page 1`로 읽으세요.

### 에이전트가 로드맵을 편집할 수 있나요?

안정 버전 1.9.8은 읽기를 지원합니다. 페이지 만들기와 편집은 프리뷰 버전에서만 됩니다.

## 관련 문서

- [OpenCode: 전체 앱](/guides/connect-opencode-to-apps)
- [Claude Code × Notion](/guides/claude-code-notion)
- [CLI와 MCP 비교](/guides/cli-vs-mcp)
- [co notion](/cli/notion)

2026-12-23 업데이트. 1.9.8 문서와 로컬 co 1.9.8a26 프리뷰의 도움말을 기준으로 확인했습니다. 실제 계정이나 에이전트로 실행하지는 않았습니다.
