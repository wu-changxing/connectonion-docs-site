---
title: "Hermes Agent Slack 연동 방법 | ConnectOnion"
description: "Hermes Agent를 슬랙(Slack)에 연결하려면 설정을 마친 뒤 co auth slack을 실행하세요. 그런 다음 hermes chat --oneshot -q로 읽기 전용 요청을 시험해 보세요. “이름은 출력하지 말고, 채널과 다이렉트 대화의 수를 따로 세어 줘.”"
heading: "Hermes Agent를 Slack에 연결하는 방법"
lead: "Hermes Agent를 Slack에 연결하려면 설정을 마친 뒤 co auth slack을 실행하세요. 그런 다음 hermes chat --oneshot -q로 읽기 전용 요청을 시험해 보세요. “이름은 출력하지 말고, 채널과 다이렉트 대화의 수를 따로 세어 줘.”"
source: "5eb0b559a384"
anchors: ["hermes-agent-slack-cli-mcp-skills","slack","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-hermes-finds-the-co-skills","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-slack","why-is-a-private-channel-missing","related"]
---

Hermes Agent를 Slack에 연결하려면 설정을 마친 뒤 `co auth slack`을 실행하세요. 그런 다음 `hermes chat --oneshot -q`로 읽기 전용 요청을 시험해 보세요. “이름은 출력하지 말고, 채널과 다이렉트 대화의 수를 따로 세어 줘.”

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. Hermes Agent × Slack: CLI, MCP, 스킬

CLI를 기준으로 삼으세요. 스킬은 작업 순서를 가르쳐 줄 수 있지만, 명령마다 자체 도움말이 있고 전용 스킬이 없을 수도 있습니다. MCP 클라이언트에는 호환되는 서버가 필요합니다. 여기서는 내가 직접 확인할 수 있는 셸 명령을 에이전트가 똑같이 실행합니다. 에이전트가 쓰는 터미널에서 설치하세요. 이미 초기화했다면 `co init`은 건너뛰세요.

```bash
pip install connectonion
co init
co skills link
```

## 2. Slack

Slack 앱 토큰을 연결하고 봇을 채널에 초대하세요. Slack 연동은 실험 기능입니다.

```bash
co auth slack
```

## 3. 터미널에서 결과 확인하기

봇이 참여한 채널과 다이렉트 대화 가운데 채널 이름과 ID가 있는지 확인하세요.

```bash
co slack channels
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

이름은 출력하지 말고, 채널과 다이렉트 대화의 수를 따로 세어 줘.

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co slack channels] Count channels separately from direct conversations without printing names."
```

## 자주 묻는 질문

### Hermes Agent를 Slack에 어떻게 연결하나요?

`co skills link`를 실행한 뒤, Hermes Agent에게 실행을 맡기기 전에 터미널에서 `co slack channels`를 먼저 확인하세요. 봇이 참여한 채널과 다이렉트 대화 가운데 채널 이름과 ID가 있는지 확인하세요.

### 비공개 채널이 왜 보이지 않나요?

워크스페이스에 로그인했다고 해서 채널 멤버가 되는 것은 아닙니다. 봇을 그 채널에 초대한 다음 목록을 다시 불러오세요.

## 관련 문서

- [Hermes Agent: 전체 앱](/guides/connect-hermes-agent-to-apps)
- [Claude Code × Slack](/guides/claude-code-slack)
- [CLI와 MCP 비교](/guides/cli-vs-mcp)
- [co slack](/cli/slack)

2026-12-23 업데이트. 1.9.8 문서와 로컬 co 1.9.8a26 프리뷰의 도움말을 기준으로 확인했습니다. 실제 계정이나 에이전트로 실행하지는 않았습니다.
