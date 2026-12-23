---
title: "Claude Code·Codex용 Telegram 봇: 알림 보내기와 메시지 답장 | ConnectOnion"
description: "BotFather로 텔레그램(Telegram) 봇을 만들고 토큰을 저장하세요. Claude Code나 Codex가 co telegram으로 내 컴퓨터에서 알림을 보내거나 메시지에 답할 수 있습니다."
heading: "Claude Code·Codex용 Telegram 봇: 알림 보내기와 메시지 답장"
lead: "BotFather로 Telegram 봇을 만들고 토큰을 저장하세요. Claude Code나 Codex가 co telegram으로 내 컴퓨터에서 알림을 보내거나 메시지에 답할 수 있습니다."
source: "924d5effb313"
anchors: ["install-connectonion","create-a-bot-and-save-its-token","check-the-bot","find-your-chat-id","send-a-message","let-claude-answer-messages","faq","do-i-need-a-server-or-a-webhook","why-does-the-bot-ignore-messages-in-a-group","what-if-my-computer-is-off","is-it-safe-to-let-claude-answer-everyone","do-i-need-a-telegram-mcp-server","is-there-a-skill-for-telegram","related"]
---

Telegram에서 @BotFather로 봇을 만들고, 토큰을 `~/.co/keys.env`에 `TELEGRAM_BOT_TOKEN`으로 넣은 뒤 `co telegram check`를 실행하세요. 그러면 Claude Code나 Codex가 `co telegram send`로 메시지를 보낼 수 있습니다. 봇에게 메시지를 보낸 사람들에게 Claude가 답하게 하려면 `co telegram consume -- claude -p`를 실행하세요. 보내기는 안정 기능이고, 받기와 답장은 실험 기능입니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. ConnectOnion 설치

Telegram 호출은 내 봇으로 Telegram에 직접 가므로 OpenOnion 크레딧을 쓰지 않습니다.

```bash
pip install connectonion
```

## 2. 봇을 만들고 토큰 저장하기

@BotFather에게 `/newbot`을 보내고 질문에 답하세요. 받은 토큰을 env 파일에 추가하고, 비밀번호처럼 다루세요.

```bash
# ~/.co/keys.env
TELEGRAM_BOT_TOKEN=123456789:your-token
```

## 3. 봇 확인하기

토큰을 테스트하며 아무것도 보내지 않습니다.

```bash
co telegram check
```

## 4. 채팅 ID 찾기

봇은 대화를 먼저 시작할 수 없습니다. 내 Telegram 계정으로 봇에게 메시지를 먼저 보낸 다음, 그 메시지를 대기열에서 꺼내세요. `chat` 필드가 메시지를 보낼 때 쓸 ID입니다.

```bash
co telegram receive
# {"id":"4242.7","chat":"4242","sender_name":"Ellis Yew","text":"hello",...}
```

## 5. 메시지 보내기

코딩 에이전트에게 처음 맡기기 좋은 일입니다. 긴 작업이 끝나면 메시지로 알려 달라고 하세요.

```bash
co telegram send 4242 "The tests passed."
```

## 6. Claude가 메시지에 답하게 하기

`consume`은 메시지마다 명령 하나를 실행하면서 메시지를 표준 입력으로 넘기고, 명령이 출력한 내용을 답장으로 보냅니다. `--once`는 메시지 하나만 처리하고 멈추므로 첫 테스트에 더 안전합니다.

```bash
co telegram consume --once claude -p
co telegram consume -- claude -p
```

## 자주 묻는 질문

### 서버나 웹훅이 필요한가요?

아니요. 리스너가 내 컴퓨터에서 Telegram에 새 메시지를 요청합니다. 봇에 이미 웹훅이 있거나 다른 리스너가 같은 토큰을 쓰고 있으면 Telegram이 이 리스너를 거부합니다.

### 봇이 그룹 메시지를 왜 무시하나요?

기본적으로 Telegram은 명령, 멘션, 봇에 대한 답장만 봇에게 전달합니다. BotFather에서 `/setprivacy`로 바꾼 다음 봇을 그룹에 다시 추가하세요.

### 컴퓨터가 꺼져 있으면 어떻게 되나요?

Telegram은 읽지 않은 업데이트를 하루 동안 보관합니다. 그보다 짧게 멈췄다면 리스너가 밀린 메시지를 따라잡지만, 더 오래된 것은 사라집니다.

### Claude가 모든 사람에게 답하게 해도 안전한가요?

봇을 찾은 사람은 누구나 프롬프트를 보낼 수 있습니다. `--once`로 테스트하고, 낯선 사람이 접근하면 안 되는 파일이나 계정의 접근 권한을 그 명령에 주지 마세요.

### Telegram MCP 서버가 필요한가요?

아니요. `co telegram`은 평범한 명령어입니다. 사용법은 `co telegram --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Telegram용 스킬이 있나요?

아직 없습니다. 에이전트에게 `co telegram --help`를 읽으라고 하세요. 모든 옵션이 설명되어 있습니다.

## 관련 문서

- [Telegram CLI](/cli/telegram)
- [AI 에이전트 WhatsApp 연동](/guides/ai-agent-whatsapp)
- [AI 에이전트 Telegram·Discord·Feishu·SMS 연동](/guides/ai-agent-chat-apps)

2026-12-22 업데이트. 명령어는 ConnectOnion 1.9.8의 도움말과 대조해 확인했습니다.
