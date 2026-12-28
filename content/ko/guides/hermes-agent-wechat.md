---
title: "Hermes Agent WeChat 연동 방법 | ConnectOnion"
description: "Hermes Agent를 위챗(WeChat)에 연결하려면 설정을 마친 뒤 co wechat doctor를 실행하세요. 그런 다음 hermes chat --oneshot -q로 읽기 전용 요청을 시험해 보세요. “채팅을 하나도 열지 말고, 채팅 다이제스트를 만드는 데 빠진 준비물을 나열해 줘.”"
heading: "Hermes Agent를 WeChat에 연결하는 방법"
lead: "Hermes Agent를 WeChat에 연결하려면 설정을 마친 뒤 co wechat doctor를 실행하세요. 그런 다음 hermes chat --oneshot -q로 읽기 전용 요청을 시험해 보세요. “채팅을 하나도 열지 말고, 채팅 다이제스트를 만드는 데 빠진 준비물을 나열해 줘.”"
source: "367ac2543bb3"
anchors: ["hermes-agent-wechat-cli-mcp-skills","wechat","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-hermes-finds-the-co-skills","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-wechat","can-it-reply-to-a-friend","related"]
---

Hermes Agent를 WeChat에 연결하려면 설정을 마친 뒤 `co wechat doctor`를 실행하세요. 그런 다음 `hermes chat --oneshot -q`로 읽기 전용 요청을 시험해 보세요. “채팅을 하나도 열지 말고, 채팅 다이제스트를 만드는 데 빠진 준비물을 나열해 줘.”

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. Hermes Agent × WeChat: CLI, MCP, 스킬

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

Hermes는 `~/.hermes/skills`를 살펴봅니다. `~/.hermes/config.yaml`의 `skills.external_dirs`에 `~/.claude/skills`를 추가하고, 기존 항목은 그대로 두세요.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 5. Hermes가 co 스킬을 찾는지 확인하기

co-로 시작하는 스킬이 있는지 보세요. 무엇이든 예약하기 전에 한 번 실행한 결과를 먼저 검토하세요. cron에는 실행할 읽기 전용 명령을 정확히 지정하고, 오류가 나면 멈추게 하세요. 예약 프롬프트에서 답장이나 변경을 절대 허용하지 마세요.

```bash
hermes skills list | grep co-
```

## 6. Hermes Agent에서 시험해 보기

채팅을 하나도 열지 말고, 채팅 다이제스트를 만드는 데 빠진 준비물을 나열해 줘.

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co wechat doctor] List missing prerequisites for a chat digest without opening any chats."
```

## 자주 묻는 질문

### Hermes Agent를 WeChat에 어떻게 연결하나요?

`co skills link`를 실행한 뒤, Hermes Agent에게 실행을 맡기기 전에 터미널에서 `co wechat doctor`를 먼저 확인하세요. 진단 결과에는 macOS, 폴더 접근 권한, 저장된 키의 상태가 나옵니다. 준비가 끝나면 `co wechat`이 채팅을 나열합니다. `co wechat read 1`, `co wechat search invoice`, `co wechat contacts`를 쓰세요.

### 친구에게 답장할 수 있나요?

macOS에 저장된 기록은 읽기 전용입니다. 보내기, 답장, 삭제는 할 수 없습니다.

## 관련 문서

- [Hermes Agent: 전체 앱](/guides/connect-hermes-agent-to-apps)
- [Claude Code × WeChat](/guides/claude-code-wechat)
- [CLI와 MCP 비교](/guides/cli-vs-mcp)
- [co wechat](/cli/wechat)
- [WeChat에서 에이전트에 메시지 보내기](/guides/wechat-ai-agent)

2026-12-23 업데이트. 1.9.8 문서와 로컬 co 1.9.8a26 프리뷰의 도움말을 기준으로 확인했습니다. 실제 계정이나 에이전트로 실행하지는 않았습니다.
