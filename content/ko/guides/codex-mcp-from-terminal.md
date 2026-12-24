---
title: "터미널에서 Codex MCP 서버 호출하기 | ConnectOnion"
description: "Codex에 이미 있는 MCP 서버와 커넥터를 co mcp로 어떤 셸, 스크립트, 에이전트에서든 사용하세요. 다시 로그인하지 않아도 되고 모델 호출도 없습니다."
heading: "터미널에서 Codex MCP 서버를 호출하는 방법"
lead: "Codex에 이미 있는 MCP 서버와 커넥터를 co mcp로 어떤 셸, 스크립트, 에이전트에서든 사용하세요. 다시 로그인하지 않아도 되고 모델 호출도 없습니다."
source: "721ae7a70ae3"
anchors: ["install-co-and-sign-in-to-codex","list-your-servers","find-a-tool","call-it","use-it-from-another-agent","faq","can-it-call-the-mcp-servers-i-set-up-in-claude-code","does-it-cost-model-tokens","a-server-shows-notloggedin-what-now","should-i-use-co-mcp-or-co-gmail","related"]
---

`co mcp ls`를 실행하면 Codex에 이미 설정한 MCP 서버와 커넥터를 볼 수 있고, `co mcp call`을 실행하면 어느 터미널에서든 그 도구 하나를 쓸 수 있습니다. 자격 증명은 Codex가 보관하므로 다시 로그인하지 않아도 되고, 모델도 실행되지 않습니다. 읽기만 하는 도구는 바로 실행됩니다. 무언가를 바꾸는 도구는 미리보기를 출력하고 `--yes`를 요구합니다. `co mcp`는 실험 기능입니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 Codex에 로그인하기

`codex` 명령어와, Codex에 설정된 커넥터나 MCP 서버가 하나 이상 필요합니다.

```bash
pip install connectonion
npm install -g @openai/codex
codex login
```

## 2. 서버 나열하기

`codex_apps`에는 Codex나 ChatGPT에서 켠 커넥터가 들어 있습니다. 직접 추가한 서버는 각자의 이름으로 나타납니다.

```bash
co mcp ls
```

## 3. 도구 찾기

각 줄에 `read-only` 또는 `acts`가 표시됩니다.

```bash
co mcp tools codex_apps | grep google_calendar
```

## 4. 호출하기

인수는 JSON입니다. 첫 번째 명령은 읽기이므로 바로 실행됩니다. 두 번째는 이메일을 보내는 명령이므로 무엇을 할지 보여 주고 멈춥니다.

```bash
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
```

![read-only 또는 acts로 표시된 Google Calendar 도구를 나열하고, 이메일을 보내는 대신 미리보기를 보여 주는 co mcp](/guides-img/mcp.png)

## 5. 다른 에이전트에서 사용하기

Claude Code, OpenCode, 셸 스크립트에서도 같은 명령을 실행할 수 있습니다. 그래서 Codex에 설정한 커넥터를 Codex 밖에서도 쓸 수 있습니다.

## 자주 묻는 질문

### Claude Code에 설정한 MCP 서버를 호출할 수 있나요?

아니요. Codex에 있는 서버를 읽습니다. 여기서 쓰려면 `codex mcp add`로 서버를 추가하세요.

### 모델 토큰이 드나요?

아니요. Codex의 app server를 시작하고 모델 턴 없이 도구 하나를 실행합니다.

### 서버에 notLoggedIn이 표시되면 어떻게 하나요?

`codex mcp login <server>`를 실행하세요.

### co mcp와 co gmail 중 무엇을 써야 하나요?

해당 앱의 `co` 명령어가 있으면 `co gmail`처럼 그 명령어를 쓰세요. Codex가 필요 없습니다. `co`가 지원하지 않는 커넥터에는 `co mcp`를 쓰세요.

## 관련 문서

- [co mcp 레퍼런스](/cli/mcp)
- [CLI와 MCP 비교](/guides/cli-vs-mcp)
- [Codex에 앱 연결하기](/guides/connect-codex-to-apps)

2026-12-22 업데이트. 스크린샷은 Mac의 ConnectOnion 1.9.9a5에서 찍었습니다. 명령어는 안정 버전 1.9.8의 도움말과 대조해 확인했습니다.
