---
title: "MCP CLI: 터미널에서 MCP 서버 도구 호출하기(co mcp) | ConnectOnion"
description: "실험 단계의 MCP CLI입니다. Codex에 이미 있는 MCP 서버를 어느 셸에서든 나열하고 호출하세요. 다시 로그인할 필요도, 모델 턴도 없습니다."
heading: "MCP CLI(`co mcp`)"
source: "d15c5c5c90b9"
anchors: ["reading-and-acting","what-it-needs","measured","errors"]
---

> 실험 기능입니다. Codex 스스로 실험 단계로 표시한 Codex의 app-server 프로토콜을 기반으로 합니다.

Codex에 이미 있는 MCP 서버와 계정 커넥터(Gmail, Google Calendar, GitHub, Vercel, 내 서버)를 터미널에서 호출하세요. 다시 로그인할 필요도, 모델 턴도 없습니다. 자격 증명은 모두 Codex가 보관합니다. co는 `codex app-server`를 시작하고, Codex 기록에 전혀 남지 않는 일회용 세션을 열어, 도구 하나를 실행하도록 요청합니다.

```bash
co mcp ls                                   # servers, tool counts, auth state
co mcp tools codex_apps                     # one line per tool; read-only ones are marked
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

`codex_apps`는 Codex나 ChatGPT에서 켠 커넥터 뒤에 있는 서버입니다. `codex mcp add`로 추가한 서버는 자기 이름으로 표시됩니다.

## 읽기와 실행

도구마다 읽기만 하는지 밝힙니다(`readOnlyHint`). 읽기 전용 도구는 바로 실행되어 자체 데이터를 JSON 그대로 출력합니다. 이메일 보내기, 이슈 만들기, 메시지 삭제 같은 그 밖의 도구는 무엇을 할지만 출력하고, `--yes`를 붙여야 실행됩니다.

```bash
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}' --yes
```

## 필요한 것

- PATH에 있고 로그인된 `codex`(`codex login`). 커넥터는 Codex나 ChatGPT에서 켭니다. co가 커넥터를 추가하거나 로그인하지는 않습니다.
- Claude Code에서 필요한 것은 없습니다. Claude Code의 claude.ai 커넥터(Gmail, Drive, Calendar)는 Claude 턴(`claude -p --allowedTools mcp__claude_ai_Gmail__search_threads …`)을 통해서만 닿을 수 있고 모델 호출 비용이 듭니다. co mcp는 이 커넥터를 호출하지 않습니다.

## 측정 결과

2026-10-11에 Mac 한 대에서 측정했습니다(codex-cli 0.162.1). `codex_apps`는 도구 537개를 나열했고, `gmail.get_profile`은 3.2초, `gmail.search_emails`는 1.3초 만에 응답했으며 결과에 메시지 id와 스레드 id가 들어 있었습니다. 같은 Gmail 검색을 Haiku 4.5의 `claude -p`로 실행하니 12.2초와 $0.044가 들었습니다.

## 오류

| 표시되는 내용 | 할 일 |
| --- | --- |
| `Codex is not installed` | `npm install -g @openai/codex && codex login` |
| `Codex has no MCP server named X` | `co mcp ls` |
| `X has no tool named Y` | `co mcp tools X` |
| 서버에 `notLoggedIn`이 표시됨 | `codex mcp login <server>` |
