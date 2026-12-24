---
title: "에이전트 CLI 하네스란? | ConnectOnion"
description: "에이전트 CLI 하네스는 AI 에이전트가 이메일, 채팅 앱, 브라우저, 파일, 서버에 접근하려고 실행하는 명령줄 도구 모음입니다. 작동 방식과 ConnectOnion에 포함된 것을 설명합니다."
heading: "에이전트 CLI 하네스란?"
lead: "에이전트 CLI 하네스는 AI 에이전트가 이메일, 채팅 앱, 브라우저, 파일, 서버에 접근하려고 실행하는 명령줄 도구 모음입니다. 작동 방식과 ConnectOnion에 포함된 것을 설명합니다."
source: "8eafe194e25c"
anchors: ["install-the-harness","give-the-agent-an-identity","connect-the-services-it-needs","hand-it-to-your-coding-agent","see-everything-it-can-do","what-is-harness-engineering","faq","harness-vs-mcp","harness-vs-skills","why-commands-instead-of-an-sdk","which-agents-can-use-an-agent-cli-harness","what-does-the-connectonion-harness-connect-to","is-connectonion-open-source","related"]
---

에이전트 CLI 하네스는 AI 에이전트가 이메일, 채팅 앱, 브라우저, 파일, 서버 같은 실제 서비스에 접근하려고 실행하는 명령줄 도구 모음입니다. 각 기능은 평범한 셸 명령이므로 Claude Code, Codex, 직접 만든 에이전트를 포함해 셸을 실행할 수 있는 에이전트라면 무엇이든 쓸 수 있습니다. 사람도 같은 명령을 실행해 에이전트가 보는 것을 그대로 볼 수 있습니다. ConnectOnion은 오픈소스 에이전트 CLI 하네스이며, 명령어는 모두 `co`로 시작합니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 하네스 설치

ConnectOnion 안정 버전 1.9.8은 `co` 명령어를 설치하는 Python 패키지(3.11 이상)입니다.

```bash
pip install connectonion
```

## 2. 에이전트에 ID 주기

`co init`은 키 쌍과 0x 주소를 만들고, OpenOnion에 로그인해 $5의 모델 크레딧을 받고, 에이전트에 메일함을 줍니다.

```bash
co init
```

## 3. 필요한 서비스 연결하기

서비스마다 명령어 하나입니다. Gmail, Calendar, Drive는 `co auth google`, Outlook은 `co auth microsoft`, WhatsApp은 `co whatsapp listen`, 실제 브라우저는 `co browser`입니다.

```bash
co auth google
co gmail inbox
co browser go_to https://example.com
```

## 4. 코딩 에이전트에 넘기기

`co skills link`는 ConnectOnion의 번들 스킬을 Claude Code와 Codex에 링크해, 어떤 `co` 명령어를 실행해야 하는지 알게 합니다.

```bash
co skills link
```

## 5. 할 수 있는 모든 것 보기

`co commands`는 모든 명령어와 하위 명령어를 한 줄 요약과 함께 출력합니다. 최상위 명령어는 42개입니다.

```bash
co commands
```

## 6. 하네스 엔지니어링이란?

하네스 엔지니어링은 에이전트가 행동하고 그 결과를 확인하는 환경을 설계하는 일입니다. 다음에 무엇을 할지는 에이전트가 정합니다. 하네스는 도구를 주고, 한계를 정하고, 피드백을 돌려줍니다. 코딩 에이전트에 적용한 예는 [OpenAI의 설명](https://openai.com/index/harness-engineering/)에서 볼 수 있습니다.

받은편지함을 요약하게 하려면 에이전트에 `co gmail inbox --unread` 같은 읽기 전용 명령을 주고, 메일 보내기는 권한에서 제외하고, 빈 받은편지함과 로그인 실패를 구별할 수 있는지 테스트하세요.

## 자주 묻는 질문

### 하네스와 MCP의 차이

[MCP](https://modelcontextprotocol.io/specification/latest/server/tools)를 쓰면 클라이언트가 서버의 도구를 찾아 호출할 수 있습니다. CLI 하네스는 그 연결 대신 작업마다 실행 가능한 명령을 하나씩 둡니다. Gmail이 연결되어 있고 셸을 쓸 수 있으면 에이전트가 `co gmail inbox --unread`를 직접 실행할 수 있습니다. 같은 명령을 터미널에서 다시 실행하거나 스크립트에 넣을 수도 있습니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### 하네스와 스킬의 차이

[에이전트 스킬](https://agentskills.io/home)은 작업에 필요한 지침과 선택적인 스크립트를 한데 묶은 것입니다. 도구 호출 방법만 설명하는 스킬이라면 CLI 하네스로 대신할 수 있습니다. 도움말이 프롬프트 역할을 합니다. `co gmail inbox --help`를 실행해 옵션을 확인한 다음, 명령을 실행해 메일을 가져오세요. 아침 요약에 어떤 메시지를 넣을지처럼 팀이 정한 기준은 여전히 스킬에 적을 수 있습니다.

### 왜 SDK가 아니라 명령어인가요?

명령어는 한 언어로 작성된 에이전트뿐만 아니라 셸이 있는 모든 에이전트에서 동작합니다. 출력은 읽고, 파이프로 넘기고, 기록할 수 있는 텍스트이며, 직접 실행해 에이전트가 무엇을 했는지 확인할 수 있습니다. ConnectOnion은 나만의 에이전트를 만들 수 있는 Python SDK도 제공하며, SDK는 같은 기능을 도구로 제공합니다.

### 어떤 에이전트가 에이전트 CLI 하네스를 쓸 수 있나요?

셸 명령을 실행할 수 있는 에이전트라면 모두 가능합니다. Claude Code, Codex, Cursor 같은 코딩 에이전트, ConnectOnion의 `co ai`, 스크립트가 해당합니다. `co skills link`는 ConnectOnion의 스킬을 Claude Code와 Codex에 추가합니다.

### ConnectOnion 하네스는 무엇에 연결되나요?

Gmail, Google Calendar, Meet, Drive, YouTube, Outlook 메일·연락처·캘린더·Teams 회의, WhatsApp, Telegram, Discord, Feishu, Lark, SMS, 로그인된 실제 브라우저, Synology NAS, 원격 에이전트, 내 서버에 연결됩니다. 에이전트에 전용 주소, 메일함, 메모리도 줍니다.

### ConnectOnion은 오픈소스인가요?

네. Apache-2.0 라이선스입니다. 소스는 github.com/openonion/connectonion에 있고, 패키지는 PyPI에 connectonion으로 올라와 있습니다.

## 관련 문서

- [ConnectOnion과 MCP 비교](/guides/cli-vs-mcp)
- [전체 co 명령어](/cli)
- [빠른 시작](/quickstart)
- [Claude Code·Codex Gmail 연동](/guides/claude-code-gmail)
- [Claude Code·Codex Outlook 연동](/guides/claude-code-outlook)

2026-12-23 업데이트. 명령어는 ConnectOnion 1.9.8 문서와 대조해 확인했습니다.
