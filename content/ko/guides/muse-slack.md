---
title: "Muse와 Slack으로 당직 인수인계 내역을 모으려면? | ConnectOnion"
description: "Muse에는 Slack 커넥터가 있습니다. 매번 최근 글 열 개만 모으려면 실험 단계인 Slack CLI를 써 보세요."
heading: "Muse와 Slack으로 당직 인수인계 내역을 모으려면?"
lead: "Muse에는 Slack 커넥터가 있습니다. 매번 최근 글 열 개만 모으려면 실험 단계인 Slack CLI를 써 보세요."
source: "c9b682a29f0d"
anchors: ["install-connectonion","identify-the-channel","review-ten-messages","do-i-need-mcp-or-a-muse-skill","faq","why-is-a-private-channel-missing","related"]
---

## 1. ConnectOnion 설치하기

Python 3.11 이상이 설치된 PC에서 직접 실행하거나 이 PC의 터미널을 쓸 수 있는 에이전트에게 맡기세요. 일반 Muse 채팅에서 co를 실행할 수 있는지는 확인하지 못했습니다. [Muse Code](https://dev.meta.ai/docs/muse-code)는 별도의 터미널 코딩 에이전트입니다.

```bash
pip install connectonion
co init
co commands
```

## 2. 당직 채널 찾기

Slack 앱을 설정하고 봇을 초대하세요. 워크스페이스와 채널 이름을 확인하세요.

```bash
co auth slack
co slack channels
```

## 3. 최근 글 열 개 읽기

ops를 해당 채널명으로 바꾸세요. 오래된 글부터 나오므로 장애 공지의 답글 수도 확인하세요.

```bash
co slack history ops -n 10
```

## 4. MCP 서버나 전용 스킬이 필요한가요?

CLI만으로 실행할 수 있습니다. Muse와 Muse Code는 [연동 안내](/guides/muse-integrations)에 따라 공통 스킬 `connectonion-cli`를 `~/.muse/skills/`에 복사하세요. 스킬 자체는 권한을 부여하지 않습니다. `co skills link`는 Claude Code와 Codex용입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)

## 자주 묻는 질문

### 비공개 채널이 안 보인다면?

내가 참여한 채널에도 봇을 따로 초대해야 합니다. 앱 권한도 확인하세요.

## 관련 문서

- [Slack CLI](/cli/slack)
- [Muse × Telegram](/guides/muse-telegram)
