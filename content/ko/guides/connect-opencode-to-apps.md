---
title: "OpenCode 앱 연동: CLI로 연결하는 방법 | ConnectOnion"
description: "OpenCode는 co 스킬을 스스로 찾으므로 플러그인이나 MCP 서버 없이 Gmail, Slack, Notion, YouTube를 쓸 수 있습니다. 무료 모델로 테스트했습니다."
heading: "OpenCode를 Gmail, Slack, Notion 등의 앱에 연결하는 방법"
lead: "OpenCode는 co 스킬을 스스로 찾으므로 플러그인이나 MCP 서버 없이 Gmail, Slack, Notion, YouTube를 쓸 수 있습니다. 무료 모델로 테스트했습니다."
source: "08d30a0280c9"
anchors: ["install-co-and-link-its-skills","connect-an-app","check-that-opencode-sees-the-skills","ask-for-something","decide-what-it-may-run","faq","do-i-need-claude-code-installed","opencode-does-not-find-the-skills-what-should-i-check","can-a-free-model-do-this","which-apps-work","related"]
---

ConnectOnion을 설치하고 `co skills link`를 실행하세요. OpenCode는 이 명령이 채우는 `~/.claude/skills` 폴더도 읽으므로 별도의 OpenCode 설정 없이 스킬을 찾습니다. 테스트에서 OpenCode는 `co` 스킬을 나열했고, 무료 모델 중 하나로 `co youtube`를 실행했습니다. 플러그인도 MCP 서버도 필요 없습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 스킬 링크하기

링크는 Claude Code와 Codex 폴더에 만들어집니다. OpenCode는 Claude Code를 쓰든 안 쓰든 Claude Code 폴더를 읽습니다.

```bash
pip install connectonion
co init
co skills link
```

## 2. 앱 연결하기

예를 들어 Google에 한 번 로그인하면 Gmail, Calendar, Drive, YouTube를 모두 쓸 수 있습니다.

```bash
co auth google
```

## 3. OpenCode가 스킬을 보는지 확인하기

co-google, co-slack, co-notion 같은 이름이 나와야 합니다.

```bash
opencode run "List the names of the available skills that start with co-. Names only."
```

## 4. 요청하기

`opencode run`은 요청 하나에 답하고 종료합니다. 모델은 `-m`으로 고르고, 쓸 수 있는 모델은 `opencode models`로 확인하세요.

```bash
opencode run -m opencode/deepseek-v4.1-flash-free "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."
```

![opencode run이 co youtube를 사용해 채널 구독자가 46,900,000명이라고 답하는 모습](/guides-img/opencode.png)

## 5. 실행할 수 있는 범위 정하기

보내기와 삭제는 항상 묻도록 `opencode.json`에서 셸 권한을 설정하세요. 설정 이름이 OpenCode 버전 1과 2 사이에 바뀌었으니, [OpenCode 권한 문서](https://opencode.ai/docs/permissions)에서 내 버전에 맞는 형식을 복사하세요.

## 자주 묻는 질문

### Claude Code를 설치해야 하나요?

아니요. `~/.claude/skills` 폴더만 있으면 되고, `co skills link`가 그 폴더를 채워 줍니다.

### OpenCode가 스킬을 찾지 못합니다. 무엇을 확인해야 하나요?

`co skills link`를 다시 실행하고 `~/.claude/skills`에 `co-`로 시작하는 폴더가 있는지 보세요. 그런 다음 OpenCode 세션을 새로 시작하세요.

### 무료 모델로도 되나요?

한 단계짜리 테스트는 해냈습니다. 무언가를 보내게 하기 전에 내 작업으로 먼저 시험해 보세요.

### 어떤 앱을 쓸 수 있나요?

[가이드](/guides)에 있는 모든 앱입니다. OpenCode도 같은 `co` 명령을 실행하기 때문입니다.

## 관련 문서

- [OpenCode WeChat 연동](/guides/opencode-wechat)
- [OpenCode Feishu 연동](/guides/opencode-feishu)
- [OpenCode Gmail 연동](/guides/opencode-gmail)
- [Codex에 앱 연결하기](/guides/connect-codex-to-apps)
- [DeepSeek Harness와 Telegram·GitHub 연동](/guides/deepseek-harness-integrations)
- [Hermes Agent에 앱 연결하기](/guides/connect-hermes-agent-to-apps)
- [전체 앱 가이드](/guides)

2026-12-22 업데이트. 스크린샷은 Mac의 ConnectOnion 1.9.9a5에서 찍었습니다. 명령어는 안정 버전 1.9.8의 도움말과 대조해 확인했습니다. OpenCode 1.19.6으로 테스트했습니다.
