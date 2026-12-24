---
title: "Claude Code·Codex용 Discord 봇: 채널 읽기, 게시, 서버 관리 | ConnectOnion"
description: "co discord setup으로 디스코드(Discord) 봇을 설정하고, Claude Code나 Codex가 채널을 읽고, 메시지를 올리고, 서버를 관리하게 하세요. 서버 변경은 확인하기 전까지 미리보기만 보여 줍니다."
heading: "Claude Code·Codex용 Discord 봇: 채널 읽기, 메시지 게시, 서버 관리"
lead: "co discord setup으로 Discord 봇을 설정하고, Claude Code나 Codex가 채널을 읽고, 메시지를 올리고, 서버를 관리하게 하세요. 서버 변경은 확인하기 전까지 미리보기만 보여 줍니다."
source: "63261e8384ca"
anchors: ["install-connectonion","save-the-bot-token","add-the-bot-to-your-server","read-a-channel","post-a-message-preview-first","give-the-skill-to-claude-code-and-codex","faq","which-commands-send-immediately","can-i-use-my-own-discord-account-instead-of-a-bot","can-the-agent-moderate-a-server","does-it-need-a-public-address","do-i-need-a-discord-mcp-server","is-there-a-skill-for-discord","related"]
---

Discord Developer Portal에서 봇을 만들고 `co discord setup --yes`를 실행해 토큰을 붙여 넣은 다음, 설치 링크를 열어 봇을 서버에 추가하세요. Claude Code나 Codex는 채널을 읽을 수 있고, 내가 확인하면 메시지를 올리고 채널, 역할, 멤버를 관리할 수 있습니다. 서버 변경은 `--yes`를 붙이기 전까지 미리보기만 보여 줍니다. `co discord`는 실험 기능입니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. ConnectOnion 설치

봇 토큰은 내 컴퓨터에만 남습니다.

```bash
pip install connectonion
```

## 2. 봇 토큰 저장하기

[Discord Developer Portal](https://discord.com/developers/applications)에서 애플리케이션을 만들고 Bot 페이지에서 토큰을 복사하세요. 첫 번째 명령은 토큰이 저장될 위치를 보여 주고, 두 번째 명령은 입력 내용이 보이지 않는 프롬프트로 토큰을 받아 확인합니다.

```bash
co discord setup
co discord setup --yes
```

## 3. 서버에 봇 추가하기

출력된 설치 링크를 여세요. 추가 권한은 요청하지 않으므로, 필요한 권한만 Server Settings에서 부여하세요.

```bash
co discord bot
co discord server list
```

## 4. 채널 읽기

아래 ID 대신 내 결과에 나온 ID를 쓰세요.

```bash
co discord channel list <server-id>
co discord channel history <channel-id>
```

## 5. 미리보기 후 메시지 올리기

`--yes`가 없으면 아무것도 보내지 않습니다. 에이전트에게는 이렇게 내가 승인할 미리보기를 보여 달라고 요청하세요.

```bash
co discord channel send <channel-id> "Release 2.1 is out"
co discord channel send <channel-id> "Release 2.1 is out" --yes
```

## 6. Claude Code와 Codex에 스킬 주기

그런 다음 "오늘 support 채널에 올라온 메시지를 요약해 줘"처럼 요청하세요.

```bash
co skills link --only co-discord
```

## 자주 묻는 질문

### 바로 전송되는 명령은 무엇인가요?

`co discord send`와 `co discord reply`입니다. 미리보기가 없습니다. 서버, 채널, 역할, 멤버, 초대 명령은 `--yes`를 붙이기 전까지 미리보기를 보여 줍니다.

### 봇 대신 내 Discord 계정을 쓸 수 있나요?

Discord는 개인 계정 자동화를 금지하며 계정을 폐쇄할 수 있습니다. 봇을 쓰세요.

### 에이전트가 서버를 관리할 수 있나요?

네, 부여한 권한 안에서 가능합니다. 멤버를 나열하고, 역할을 바꾸고, 타임아웃을 걸고, 추방하거나 차단할 수 있습니다. 역할을 바꾸려면 봇의 역할이 그 역할보다 위에 있어야 합니다.

### 공개 주소가 필요한가요?

아니요. 봇이 내 컴퓨터에서 Discord로 연결합니다.

### Discord MCP 서버가 필요한가요?

아니요. `co discord`는 평범한 명령어입니다. 사용법은 `co discord --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Discord용 스킬이 있나요?

네, `co-discord`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co discord`를 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [Discord CLI](/cli/discord)
- [MCP 서버 없이 Claude Code·Codex Slack 연동하기](/guides/claude-code-slack)
- [AI 에이전트 Telegram·Discord·Feishu·SMS 연동](/guides/ai-agent-chat-apps)

2026-12-22 업데이트. 명령어는 ConnectOnion 1.9.8의 도움말과 대조해 확인했습니다.
