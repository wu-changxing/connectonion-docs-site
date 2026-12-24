---
title: "AI 에이전트 Telegram·Discord·Feishu·SMS 연동 | ConnectOnion"
description: "각 채팅 앱이 파일로 된 인박스가 됩니다. 에이전트는 receive로 읽고 reply로 답합니다. co telegram, co discord, co feishu, co lark, co sms를 지원하며, 리스너가 밖으로 연결하므로 공개 웹훅이 필요 없습니다."
heading: "AI 에이전트를 Telegram, Discord, Feishu, SMS에 연결하는 방법"
lead: "각 채팅 앱이 파일로 된 인박스가 됩니다. 에이전트는 receive로 읽고 reply로 답합니다. co telegram, co discord, co feishu, co lark, co sms를 지원하며, 리스너가 밖으로 연결하므로 공개 웹훅이 필요 없습니다."
source: "c7bb41be0828"
anchors: ["telegram","discord-experimental","feishu-or-lark","sms","answer-every-message-with-an-agent","faq","do-i-need-a-server-or-public-url","does-it-use-openonion-credits","which-verbs-are-the-same-across-apps","which-parts-are-experimental","related"]
---

채팅 앱마다 `co` 명령어가 하나씩 있고, 이 명령어가 봇을 파일로 된 인박스로 바꿉니다. `co telegram`, `co discord`, `co feishu`(및 `co lark`), `co sms`입니다. `listen`은 연결을 유지하며 모든 메시지를 `~/.co/inbox/`에 기록하고, `receive`는 다음 메시지를 JSON 한 줄로 에이전트에 넘기고, `reply`는 그 메시지에 답합니다. 리스너가 밖으로 연결하므로 웹훅 서버를 호스팅하거나 공개 엔드포인트를 열 필요가 없습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. Telegram

@BotFather로 봇을 만들고 토큰을 `~/.co/keys.env`에 `TELEGRAM_BOT_TOKEN`으로 넣으세요. 보내기는 안정 기능이고, 수신 대기·받기·답장은 실험 기능입니다.

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram listen
co telegram receive
```

## 2. Discord(실험 기능)

discord.com/developers에서 애플리케이션을 만들고 봇을 추가한 뒤, 토큰을 `~/.co/keys.env`에 `DISCORD_BOT_TOKEN`으로 넣으세요. 리스너는 Discord의 Gateway를 사용하므로 공개 엔드포인트가 필요 없습니다.

```bash
co discord check
co discord listen
co discord receive
```

## 3. Feishu 또는 Lark

`co auth feishu`가 QR 코드를 출력합니다. 스캔하면 내 테넌트에 봇 애플리케이션이 만들어집니다. 공식 SDK의 장기 연결을 사용하므로 NAT 뒤에서도 동작합니다.

```bash
pip install lark-oapi
co auth feishu
co feishu listen
```

## 4. SMS

OpenOnion Messages가 실행 중인 Android 휴대폰을 페어링하세요. 휴대폰은 업로드 전용 자격 증명을 받고, SMS는 로컬에서 복호화됩니다.

```bash
co sms pair
co sms inbox --pending
```

## 5. 에이전트가 모든 메시지에 답하게 하기

모든 인박스는 같은 동사를 씁니다. `consume`은 메시지마다 명령 하나를 실행하고 그 stdout으로 답장합니다.

```bash
co telegram consume -- claude -p
co feishu consume -- claude -p
```

## 자주 묻는 질문

### 서버나 공개 URL이 필요한가요?

아니요. Telegram, Discord, Feishu 리스너는 플랫폼 쪽으로 직접 연결하므로 NAT 뒤의 노트북에서도 실행됩니다.

### OpenOnion 크레딧을 쓰나요?

Telegram, Discord, Feishu는 내 봇으로 플랫폼을 직접 호출하므로 OpenOnion 크레딧이나 자격 증명을 쓰지 않습니다.

### 앱마다 똑같은 동사는 무엇인가요?

`listen`, `receive`, `send`, `reply`, `done`, `check`, `ls`, `chats`, `log`, `consume`입니다. Telegram, Discord, Feishu, Lark(그리고 WhatsApp)에서 같습니다.

### 실험 기능은 어떤 것인가요?

`co discord` 전체와 Telegram의 listen, receive, reply입니다. 둘 다 가짜 서버로만 테스트했고 아직 실제 봇으로는 테스트하지 않았으며, 도움말에도 그렇게 적혀 있습니다.

## 관련 문서

- [Claude Code·Codex용 Telegram 봇](/guides/claude-code-telegram)
- [Claude Code·Codex용 Discord 봇](/guides/claude-code-discord)
- [MCP 서버 없이 Claude Code·Codex Slack 연동하기](/guides/claude-code-slack)
- [Feishu CLI](/cli/feishu)
- [SMS CLI](/cli/sms)
- [AI 에이전트 WhatsApp 연동](/guides/ai-agent-whatsapp)

2026-09-26 업데이트. 명령어는 ConnectOnion 1.8.8에서 확인했습니다.
