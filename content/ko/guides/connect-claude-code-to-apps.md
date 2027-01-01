---
title: "Claude Code 앱 연동: CLI로 연결하는 방법 | ConnectOnion"
description: "클로드 코드(Claude Code)에 Gmail, Slack, Notion, YouTube 등을 다루는 명령줄 하나를 연결하세요. co를 설치하고 스킬을 링크한 다음, 믿을 수 있는 명령만 허용하면 됩니다."
heading: "Claude Code를 Gmail, Slack, Notion 등의 앱에 연결하는 방법"
lead: "Claude Code에 Gmail, Slack, Notion, YouTube 등을 다루는 명령줄 하나를 연결하세요. co를 설치하고 스킬을 링크한 다음, 믿을 수 있는 명령만 허용하면 됩니다."
source: "75c744d19a79"
anchors: ["install-co-and-link-its-skills","connect-an-app","ask-in-plain-words","allow-reading-keep-approval-for-sending","run-it-without-a-person","faq","do-i-need-an-mcp-server","can-claude-code-send-email-without-asking-me","does-this-use-my-claude-subscription","does-it-work-in-the-claude-app-or-on-claudeai","related"]
---

ConnectOnion을 설치하고 `co skills link`를 실행하면 Claude Code가 평소 쓰는 Bash 도구로 내 앱을 사용할 수 있습니다. MCP 서버를 추가할 필요가 없습니다. 앱마다 한 번씩 연결하세요. 예를 들면 `co auth google`입니다. Claude Code는 명령을 실행하기 전에 묻습니다. 무인 실행에서는 `--allowedTools`로 꼭 필요한 명령만 허용하세요.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 스킬 링크하기

`co skills link`는 ConnectOnion의 스킬을 `~/.claude/skills`에 넣습니다. 스킬은 어떤 일에 어떤 `co` 명령어를 써야 하는지 Claude Code에 알려 줍니다.

```bash
pip install connectonion
co init
co skills link
```

## 2. 앱 연결하기

Google에 한 번 로그인하면 Gmail, Calendar, Drive, YouTube를 모두 쓸 수 있습니다. 나머지 앱은 [전체 앱 가이드](/guides)를 참고하세요.

```bash
co auth google
```

## 3. 평소 말투로 요청하기

Claude Code를 열고 명령이 아니라 원하는 결과를 말하세요. "co로 읽지 않은 Gmail을 나열하고 답장이 필요한 메일을 알려 줘." Claude Code는 명령을 하나씩 보여 주고 승인을 기다립니다.

## 4. 읽기는 허용하고, 보내기는 승인 유지하기

읽기만 하는 명령에 대한 규칙을 `.claude/settings.json`에 추가하세요. 메일 보내기 같은 나머지 명령은 계속 묻습니다.

```json
{
  "permissions": {
    "allow": ["Bash(co gmail inbox *)", "Bash(co gmail read *)", "Bash(co gmail search *)"]
  }
}
```

## 5. 사람 없이 실행하기

`claude -p`에서는 승인할 사람이 없으므로 허용되지 않은 명령은 거부됩니다. 필요한 명령을 허용하세요.

```bash
claude -p "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence." --allowedTools "Bash(co youtube *)"
```

![출력 모드의 Claude Code가 co youtube를 실행하고 채널 구독자가 약 4,690만 명이라고 답하는 모습](/guides-img/claude-code.png)

## 자주 묻는 질문

### MCP 서버가 필요한가요?

아니요. Claude Code에는 이미 셸이 있고, `co`는 셸에서 실행할 수 있는 프로그램입니다. 기존 MCP 서버는 그대로 둬도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Claude Code가 묻지 않고 이메일을 보낼 수 있나요?

허용했을 때만 그렇습니다. `Bash(co gmail *)` 같은 규칙은 읽기뿐 아니라 보내기도 포함하므로, 읽기 명령을 하나씩 나열하세요.

### 내 Claude 구독을 쓰나요?

Claude Code는 평소처럼 내 Claude 계정을 씁니다. 대부분의 `co` 명령은 앱을 직접 호출하며 모델을 쓰지 않습니다.

### Claude 앱이나 claude.ai에서도 되나요?

아니요. 내 컴퓨터에서 명령을 실행할 수 있는 에이전트가 필요합니다.

## 관련 문서

- [Claude Code·Codex Gmail 연동](/guides/claude-code-gmail)
- [MCP 서버 없이 Claude Code·Codex Slack 연동하기](/guides/claude-code-slack)
- [Codex에 앱 연결하기](/guides/connect-codex-to-apps)
- [코딩 에이전트용 Google 검색 CLI](/ko/guides/google-search-cli)

2026-12-22 업데이트. 스크린샷은 Mac의 ConnectOnion 1.9.9a5에서 찍었습니다. 명령어는 안정 버전 1.9.8의 도움말과 대조해 확인했습니다.
