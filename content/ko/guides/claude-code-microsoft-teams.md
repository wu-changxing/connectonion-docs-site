---
title: "Claude Code·Codex Microsoft Teams 연동 방법 | ConnectOnion"
description: "Claude Code나 Codex가 터미널에서 Teams 채팅을 읽고 답장 초안을 쓰게 하세요. 회사 또는 학교 계정만 지원하며, 채널 메시지는 포함되지 않습니다."
heading: "Claude Code나 Codex를 Microsoft Teams에 연결하는 방법"
lead: "Claude Code나 Codex가 터미널에서 Teams 채팅을 읽고 답장 초안을 쓰게 하세요. 회사 또는 학교 계정만 지원하며, 채널 메시지는 포함되지 않습니다."
source: "308e5b0883b0"
anchors: ["install-co-and-sign-in","check-your-account","read-a-chat","reply-after-a-preview","ask-your-agent","faq","why-does-my-personal-account-fail","can-it-read-channel-posts","is-this-a-teams-bot","can-it-create-a-teams-meeting","do-i-need-a-microsoft-teams-mcp-server","is-there-a-skill-for-microsoft-teams","related"]
---

`co auth microsoft`로 회사 또는 학교 계정에 로그인한 뒤 `co teams check`를 실행하세요. Claude Code나 Codex는 일대일, 그룹, 회의 채팅을 읽고, 미리보기를 거쳐 내 이름으로 메시지를 보낼 수 있습니다. 중요한 제한이 두 가지 있습니다. 개인 Microsoft 계정은 쓸 수 없고, 팀 채널의 메시지는 읽을 수 없으며 채널 이름만 볼 수 있습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 로그인하기

전체 로그인을 쓰세요. `--core`에는 Teams가 빠져 있습니다.

```bash
pip install connectonion
co init
co skills link
co auth microsoft
```

## 2. 계정 확인하기

계정 유형과 가지고 있는 Teams 권한을 보여 줍니다. 빠진 권한이 있으면 관리자의 승인이 필요할 수 있습니다.

```bash
co teams check
```

## 3. 채팅 읽기

첫 번째 명령은 채팅을 번호와 함께 나열합니다. 메시지는 오래된 것부터 출력됩니다.

```bash
co teams chats --unread --since 7d
co teams read 1 --limit 50
```

![chats, read, send, teams, channels를 나열하고 send는 기본적으로 미리보기라고 안내하는 co teams --help](/guides-img/microsoft-teams.png)

## 4. 미리보기 후 답장하기

`--yes`가 없으면 아무것도 보내지 않습니다. 미리보기에서 채팅 이름을 확인하세요.

```bash
co teams send 1 "The build is green."
co teams send 1 "The build is green." --yes
```

## 5. 에이전트에게 요청하기

예를 들면 이렇게 말하세요. "이번 주에 온 읽지 않은 Teams 채팅을 읽고, 내가 아직 답하지 않은 질문을 나열하고, 각각에 대한 답장 초안을 써 줘."

## 자주 묻는 질문

### 개인 계정은 왜 안 되나요?

Microsoft는 Teams API를 회사와 학교 계정에만 제공합니다. `co teams check`가 이를 알리고 멈춥니다.

### 채널 게시물을 읽을 수 있나요?

아니요. 이 권한은 Microsoft가 테넌트 관리자의 승인을 요구하므로 `co teams channels`는 이름만 나열합니다.

### Teams 봇인가요?

아니요. 나로서 동작하며, 사람들에게는 메시지에 내 이름이 보입니다. 새 메시지를 기다리며 수신하지는 않습니다.

### Teams 회의를 만들 수 있나요?

네, `co outlook calendar teams`를 쓰세요. [Outlook 가이드](/guides/claude-code-outlook)를 참고하세요.

### Microsoft Teams MCP 서버가 필요한가요?

아니요. `co teams`는 평범한 명령어입니다. 사용법은 `co teams --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Microsoft Teams용 스킬이 있나요?

아직 없습니다. 에이전트에게 `co teams --help`를 읽으라고 하세요. 모든 옵션이 설명되어 있습니다.

## 관련 문서

- [co teams 레퍼런스](/cli/teams)
- [Claude Code·Codex Outlook 연동](/guides/claude-code-outlook)
- [Claude Code·Codex OneDrive 연동](/guides/claude-code-onedrive)

2026-12-23 업데이트. 계정 확인은 ConnectOnion 1.9.9a5로 실행했으며, 설명한 대로 개인 계정을 거부했습니다. 나머지 명령어는 도움말과 대조해 확인했습니다.
