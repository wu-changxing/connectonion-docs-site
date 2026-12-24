---
title: "Claude Code·Codex Slack 연동: MCP 서버 없이 연결하기 | ConnectOnion"
description: "클로드 코드(Claude Code)나 Codex를 슬랙(Slack)에 연동하는 방법입니다. co auth slack으로 내 Slack 앱을 만들고, 에이전트가 채널 기록을 읽고, 메시지를 검색하고, 스레드에 답장하게 하세요. 공개 URL이 필요 없습니다."
heading: "MCP 서버 없이 Claude Code나 Codex를 Slack에 연결하기"
lead: "co auth slack으로 내가 소유하는 Slack 앱을 만들고, Claude Code나 Codex가 채널 기록을 읽고, 메시지를 검색하고, 스레드에 답장하게 하세요. 공개 URL이 필요 없습니다."
source: "a8d8d02fc648"
anchors: ["install-connectonion","create-the-slack-app-and-paste-its-tokens","invite-the-bot-and-check-it","read-and-search","ask-your-agent","reply-to-a-message","faq","how-is-this-different-from-the-slack-mcp-server","can-the-bot-read-every-channel","can-it-edit-or-delete-messages-or-send-files","can-claude-answer-slack-messages-on-its-own","is-there-a-skill-for-slack","related"]
---

`co auth slack`을 실행하세요. 설정이 채워진 Slack 앱을 내 워크스페이스에 만드는 링크를 출력한 다음, 앱의 토큰을 붙여 넣으라고 합니다. 봇을 채널에 초대하면 Claude Code나 Codex가 `co slack`으로 기록을 읽고, 검색하고, 답장할 수 있습니다. 내 컴퓨터에서 밖으로 연결하므로 공개 URL이나 서버가 필요 없습니다. `co slack`은 실험 기능이니 먼저 조용한 채널에서 테스트하세요.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. ConnectOnion 설치

Slack 토큰은 내 컴퓨터에만 남고 OpenOnion으로 전송되지 않습니다.

```bash
pip install connectonion
```

## 2. Slack 앱을 만들고 토큰 붙여 넣기

출력된 링크를 열고 워크스페이스를 골라 앱을 만드세요. 그런 다음 Install App에서 봇 토큰(`xoxb-`)을 복사하고, Basic Information에서 `connections:write` 권한이 있는 앱 수준 토큰(`xapp-`)을 생성하세요. 검색에는 사용자 토큰(`xoxp-`)도 필요합니다. Slack이 서드파티 매니페스트와 Socket Mode에 관한 경고 두 가지를 보여 주는데, 둘 다 정상입니다.

```bash
co auth slack
```

## 3. 봇을 초대하고 확인하기

Slack에서 봇이 읽어야 할 채널마다 `/invite @YourBot`을 입력하세요. `check`는 토큰을 테스트하고 빠진 권한을 알려 줍니다.

```bash
co slack check
co slack channels
```

## 4. 읽고 검색하기

이 명령들은 읽기만 합니다. 기록은 봇이 들어가 있는 채널에서만 볼 수 있습니다.

```bash
co slack history ops -n 20
co slack search "deploy failed" --in ops
```

## 5. 에이전트에게 요청하기

스킬을 링크한 다음 Claude Code나 Codex에 "#ops에서 최근 메시지 50개를 읽고 답이 없는 질문을 나열해 줘"처럼 요청하세요.

```bash
co skills link
```

## 6. 메시지에 답장하기

`receive`는 봇에게 온 다음 메시지를 JSON 한 줄로 출력합니다. `reply`는 그 메시지의 스레드에 답합니다.

```bash
co slack receive
co slack reply <message-id> "On it."
```

## 자주 묻는 질문

### Slack MCP 서버와 무엇이 다른가요?

Slack이 직접 제공하는 MCP 서버는 MCP 클라이언트를 통해 연결되며 워크스페이스 관리자의 승인이 필요합니다. `co slack`은 내가 만든 Slack 앱을 쓰고, 에이전트는 이를 셸 명령으로 호출합니다. 다만 워크스페이스에 따라 앱 설치에 승인이 필요할 수 있습니다.

### 봇이 모든 채널을 읽을 수 있나요?

아니요. 초대받은 채널만 읽습니다. 검색은 다릅니다. 사용자 토큰을 쓰므로 내가 Slack에서 볼 수 있는 것을 찾습니다.

### 메시지를 수정·삭제하거나 파일을 보낼 수 있나요?

아직은 안 됩니다. 수정, 삭제, 반응 명령은 거부되며 아무것도 보내지 않습니다. 파일이나 사진으로 답장하는 것도 Slack에서는 지원하지 않습니다.

### Claude가 스스로 Slack 메시지에 답할 수 있나요?

네. `co slack consume -- claude -p`는 봇에게 온 메시지마다 Claude를 실행하고 그 출력을 게시합니다. 이때 봇에게 메시지를 보낼 수 있는 사람은 누구나 Claude에 프롬프트를 넣을 수 있으므로, 그 프로세스에는 필요한 권한만 주세요.

### Slack용 스킬이 있나요?

네, `co-slack`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co slack`을 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [Slack CLI](/cli/slack)
- [AI 에이전트 Telegram·Discord·Feishu·SMS 연동](/guides/ai-agent-chat-apps)
- [CLI와 MCP 비교](/guides/cli-vs-mcp)

2026-12-22 업데이트. 명령어는 ConnectOnion 1.9.8의 도움말과 대조해 확인했습니다.
