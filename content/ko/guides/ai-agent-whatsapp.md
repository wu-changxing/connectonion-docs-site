---
title: "Codex·Claude Code WhatsApp 연동: QR 코드로 연결 | ConnectOnion"
description: "왓츠앱(WhatsApp) 번호에 QR 코드로 연결하는 방법입니다. co whatsapp은 내 번호의 연결된 기기로 등록되어 모든 메시지를 ~/.co/inbox/whatsapp/에 기록하며, 에이전트가 명령줄에서 메시지를 받고, 답장하고, 보내게 합니다."
heading: "Codex, Claude Code 등 AI 에이전트를 WhatsApp에 연결하는 방법"
lead: "co whatsapp은 QR 코드를 스캔해 내 번호의 연결된 기기로 등록되고, 모든 메시지를 ~/.co/inbox/whatsapp/에 기록하며, 에이전트가 명령줄에서 메시지를 받고, 답장하고, 보내게 합니다."
source: "5444002be1e5"
anchors: ["install-the-whatsapp-extra","link-the-number","check-the-setup","receive-and-reply","let-an-agent-answer-every-message","faq","does-the-agent-answer-in-groups","is-this-the-official-whatsapp-business-api","can-it-edit-or-delete-what-it-sent","can-it-create-groups","do-i-need-a-whatsapp-mcp-server","is-there-a-skill-for-whatsapp","related"]
---

`pip install 'connectonion[whatsapp]'`으로 WhatsApp 추가 패키지를 설치한 다음, `co whatsapp listen`을 실행하고 WhatsApp에서 QR 코드를 스캔하세요(설정 → 연결된 기기 → 기기 연결). 모든 메시지는 `~/.co/inbox/whatsapp/`에 기록됩니다. 에이전트는 `co whatsapp receive`로 다음 메시지를 가져오고 `co whatsapp reply`로 답합니다. 연결된 기기는 그 번호의 모든 채팅을 볼 수 있으므로 에이전트 전용 번호를 쓰세요.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. WhatsApp 추가 패키지 설치

시스템 라이브러리 libmagic이 필요합니다. 없으면 처음 실행한 `co whatsapp listen`이 멈추고 내 플랫폼에 맞는 설치 명령을 알려 줍니다.

```bash
pip install 'connectonion[whatsapp]'
```

## 2. 번호 연결하기

터미널에 QR 코드가 나타납니다. 휴대폰에서 설정 → 연결된 기기 → 기기 연결로 이동하세요. 페어링 정보는 `~/.co/inbox/whatsapp/session.db`에 저장됩니다.

```bash
co whatsapp listen
```

## 3. 설정 확인하기

`check`는 빠진 것을 알려 줍니다. 추가 패키지가 없는지, 기기가 연결되지 않았는지, 리스너가 없는지 확인합니다.

```bash
co whatsapp check
```

## 4. 받고 답장하기

`receive`는 다음 메시지를 JSON 한 줄로 출력하고 대기열에서 꺼냅니다.

```bash
co whatsapp receive
co whatsapp reply <message-id> "On it."
co whatsapp send <chat> "Deploy finished."
```

## 5. 에이전트가 모든 메시지에 답하게 하기

`consume`은 메시지마다 명령 하나를 실행하면서 메시지를 stdin으로 넘기고, 그 stdout으로 답장합니다.

```bash
co whatsapp consume -- claude -p
# or with Codex
co whatsapp consume -- codex exec -
```

## 자주 묻는 질문

### 에이전트가 그룹에서도 답하나요?

그룹 메시지가 연결된 번호를 @로 멘션하거나, 그 번호가 한 말에 답장하거나, 그 번호를 포함하면 에이전트에게 보낸 메시지로 봅니다. 채널에 `mention_only`를 설정하면 에이전트는 그런 메시지에만 답하고, 설정하지 않으면 그룹의 모든 메시지에 답합니다.

### 공식 WhatsApp Business API인가요?

아니요. WhatsApp Web과 같은 방식으로 기기를 추가 연결합니다. 그래서 그 번호가 속한 모든 채팅을 볼 수 있습니다. 에이전트 전용 번호를 쓰세요.

### 보낸 메시지를 수정하거나 삭제할 수 있나요?

네. `co whatsapp edit`는 이 계정이 보낸 메시지의 텍스트를 바꾸고, `co whatsapp delete`는 메시지를 모두에게서 삭제하며, `co whatsapp react`는 어떤 메시지에든 반응을 남깁니다.

### 그룹을 만들 수 있나요?

네. `co whatsapp group create`는 지정한 사람들로 그룹을 만들고, `co whatsapp group add`는 이 계정이 관리자인 그룹에 사람을 추가합니다.

### WhatsApp MCP 서버가 필요한가요?

아니요. `co whatsapp`은 평범한 명령어입니다. 사용법은 `co whatsapp --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### WhatsApp용 스킬이 있나요?

아직 없습니다. 에이전트에게 `co whatsapp --help`를 읽으라고 하세요. 모든 옵션이 설명되어 있습니다.

## 관련 문서

- [WhatsApp CLI](/cli/whatsapp)
- [AI 에이전트 Telegram·Discord·Feishu·SMS 연동](/guides/ai-agent-chat-apps)

2026-12-23 업데이트. 명령어는 ConnectOnion 1.8.8에서 확인했습니다.
