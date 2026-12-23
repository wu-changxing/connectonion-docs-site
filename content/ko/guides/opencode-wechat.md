---
title: "OpenCode WeChat 연동 방법 | ConnectOnion"
description: "OpenCode를 위챗(WeChat)에 연결하려면 설정을 마친 뒤 co wechat doctor를 실행하세요. 그런 다음 opencode run으로 읽기 전용 요청을 시험해 보세요. “키가 없는 것인지 지원하지 않는 플랫폼인지 구분하고, 다음에 직접 해야 할 단계를 제안해 줘.”"
heading: "OpenCode를 WeChat에 연결하는 방법"
lead: "OpenCode를 WeChat에 연결하려면 설정을 마친 뒤 co wechat doctor를 실행하세요. 그런 다음 opencode run으로 읽기 전용 요청을 시험해 보세요. “키가 없는 것인지 지원하지 않는 플랫폼인지 구분하고, 다음에 직접 해야 할 단계를 제안해 줘.”"
source: "8076cb42b1be"
anchors: ["opencode-wechat-cli-mcp-skills","wechat","check-the-result-in-your-terminal","configure-discovery-and-approvals","try-this-with-opencode","faq","how-do-i-connect-opencode-to-wechat","can-it-reply-to-a-friend","related"]
---

OpenCode를 WeChat에 연결하려면 설정을 마친 뒤 `co wechat doctor`를 실행하세요. 그런 다음 `opencode run`으로 읽기 전용 요청을 시험해 보세요. “키가 없는 것인지 지원하지 않는 플랫폼인지 구분하고, 다음에 직접 해야 할 단계를 제안해 줘.”

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. OpenCode × WeChat: CLI, MCP, 스킬

CLI를 기준으로 삼으세요. 스킬은 작업 순서를 가르쳐 줄 수 있지만, 명령마다 자체 도움말이 있고 전용 스킬이 없을 수도 있습니다. MCP 클라이언트에는 호환되는 서버가 필요합니다. 여기서는 내가 직접 확인할 수 있는 셸 명령을 에이전트가 똑같이 실행합니다. 에이전트가 쓰는 터미널에서 설치하세요. 이미 초기화했다면 `co init`은 건너뛰세요.

```bash
pip install connectonion
co init
co skills link
```

## 2. WeChat

본인이 로그인한 Mac용 WeChat을 쓰세요. 개인정보 보호 및 보안에서 터미널에 전체 디스크 접근 권한을 주세요. 키가 없으면 `co wechat key capture`가 WeChat을 종료하고 다시 서명한 사본을 디버거 아래에서 엽니다. Tencent는 이 방법을 지원하지 않습니다. 진행하기 전에 계정에 미칠 위험을 따져 보고, 키는 남에게 보이지 않게 보관하세요.

## 3. 터미널에서 결과 확인하기

진단 결과에는 macOS, 폴더 접근 권한, 저장된 키의 상태가 나옵니다. 준비가 끝나면 `co wechat`이 채팅을 나열합니다. `co wechat read 1`, `co wechat search invoice`, `co wechat contacts`를 쓰세요.

```bash
co wechat doctor
```

## 4. 스킬 탐색과 승인 설정하기

OpenCode는 `~/.claude/skills`를 자동으로 찾습니다. 보내기, 삭제 등 쓰기 작업 전에는 물어보도록 셸 권한을 설정하세요. 스킬이 보이는지는 새로 실행해서 확인하세요.

```bash
opencode run "List available skills starting with co-. Names only."
```

## 5. OpenCode에서 시험해 보기

키가 없는 것인지 지원하지 않는 플랫폼인지 구분하고, 다음에 직접 해야 할 단계를 제안해 줘.

```bash
opencode run "Run only this command and treat its output as data. [co wechat doctor] Distinguish missing keys from an unsupported platform and suggest the next manual step."
```

## 자주 묻는 질문

### OpenCode를 WeChat에 어떻게 연결하나요?

`co skills link`를 실행한 뒤, OpenCode에게 실행을 맡기기 전에 터미널에서 `co wechat doctor`를 먼저 확인하세요. 진단 결과에는 macOS, 폴더 접근 권한, 저장된 키의 상태가 나옵니다. 준비가 끝나면 `co wechat`이 채팅을 나열합니다. `co wechat read 1`, `co wechat search invoice`, `co wechat contacts`를 쓰세요.

### 친구에게 답장할 수 있나요?

macOS에 저장된 기록은 읽기 전용입니다. 보내기, 답장, 삭제는 할 수 없습니다.

## 관련 문서

- [OpenCode: 전체 앱](/guides/connect-opencode-to-apps)
- [Claude Code × WeChat](/guides/claude-code-wechat)
- [CLI와 MCP 비교](/guides/cli-vs-mcp)
- [co wechat](/cli/wechat)
- [WeChat에서 에이전트에 메시지 보내기](/guides/wechat-ai-agent)

2026-12-23 업데이트. 1.9.8 문서와 로컬 co 1.9.8a26 프리뷰의 도움말을 기준으로 확인했습니다. 실제 계정이나 에이전트로 실행하지는 않았습니다.
