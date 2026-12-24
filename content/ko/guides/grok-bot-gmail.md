---
title: "Grok Bot Gmail 연동 방법 | ConnectOnion"
description: "Grok Bot에는 자체 지메일(Gmail) 앱이 있습니다. co gmail은 별도의 CLI 방식입니다. co auth google로 로그인한 뒤 메일을 나열하고, 읽고, 검색하고, 초안을 쓰세요. 무엇이든 보내기 전에 초안부터 만드는 편이 좋습니다."
heading: "Grok Bot을 Gmail에 연결하는 방법"
lead: "Grok Bot에는 자체 Gmail 앱이 있습니다. co gmail은 별도의 CLI 방식입니다. co auth google로 로그인한 뒤 메일을 나열하고, 읽고, 검색하고, 초안을 쓰세요. 무엇이든 보내기 전에 초안부터 만드는 편이 좋습니다."
source: "5a22cc3b09d1"
anchors: ["choose-the-gmail-path","install-co-and-connect-google","list-and-read","draft-review-then-send","ask-the-bot-for-a-read-not-a-send","faq","does-grok-bot-already-have-a-gmail-integration","can-co-gmail-send-mail","do-i-need-a-google-cloud-project","can-the-bot-use-gmail-from-its-cloud-computer","related"]
---

Grok Bot 문서에 따르면 Grok Bot의 Gmail 앱은 한 번에 메일함 하나에서 메일을 검색하고 읽고, 초안을 쓰고 보내고, 라벨을 붙일 수 있습니다. Bot의 자체 커넥터를 쓰고 싶다면 그 방법으로 Grok Bot을 Gmail에 연결하세요. `co gmail`은 다른 방식입니다. `co auth google`을 마치면 명령을 실행할 수 있는 에이전트는 무엇이든 메일함을 나열하고, 읽고, 검색하고, 초안을 만들 수 있습니다. `co gmail send`는 바로 발송합니다. 사람이 먼저 메시지를 검토해야 한다면 `co gmail draft`를 쓰세요. Grok Bot은 허용한 경우에만 내 컴퓨터에서 명령을 실행합니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. Gmail 연결 방식 고르기

Grok Bot의 [컴퓨터와 앱](https://docs.grok.com/grok-bot/computer-and-apps) 페이지는 Gmail 앱을 설명합니다. 검색, 읽기, 초안, 보내기, 라벨을 지원하며 한 번에 메일함 하나만 연결됩니다. 그 커넥터는 Grok Bot의 것입니다. 이 페이지는 CLI를 다룹니다. Bot이나 내가 Google에 로그인된 컴퓨터에서 `co`를 실행할 수 있을 때 쓰세요. [FAQ](https://docs.grok.com/grok-bot/faq)에 따르면 Bot은 Execution on this computer를 허용한 경우에만 내 데스크톱에서 명령을 실행합니다.

## 2. co를 설치하고 Google 연결하기

동의 절차는 OpenOnion의 Google 앱으로 진행됩니다. Google Cloud 프로젝트를 만들지 않아도 됩니다. 자격 증명은 명령을 실행한 컴퓨터에 남습니다.

```bash
pip install connectonion
co init
co auth google
```

## 3. 나열하고 읽기

행 번호는 행 위에 출력된 목록 ID와 함께 써야만 동작합니다. `--mark-read`를 붙이지 않으면 읽어도 메시지가 읽지 않음 상태로 남습니다.

```bash
co gmail inbox --unread
co gmail read 1 --listing <listing-id>
co gmail search "from:billing@example.com newer_than:7d"
```

## 4. 초안을 쓰고, 검토한 뒤 보내기

`co gmail send`는 바로 발송합니다. 초안 방식은 `draft send`가 검토 토큰이나 터미널 확인을 받기 전까지 보내지 않습니다.

```bash
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## 5. Bot에게 보내기가 아니라 읽기를 요청하기

예를 들면 이렇게 말하세요. "co gmail inbox --unread를 실행하고 답장이 필요한 메일을 요약해 줘. 아무것도 보내지 마." 명령 승인 설정은 켜 두세요.

## 자주 묻는 질문

### Grok Bot에 이미 Gmail 연동이 있나요?

네. Grok Bot 문서는 메일함 하나를 검색하고, 읽고, 초안을 쓰고, 보내고, 라벨을 붙일 수 있는 Gmail 앱을 설명합니다. `co gmail`은 ConnectOnion CLI이며 그 앱이 아닙니다.

### co gmail로 메일을 보낼 수 있나요?

네. `co gmail send`는 바로 발송합니다. `co gmail draft create`로 초안을 만들고, 검토한 다음, `co gmail draft send`로 보내는 편이 좋습니다.

### Google Cloud 프로젝트가 필요한가요?

아니요. `co auth google`은 OpenOnion의 Google 앱을 씁니다.

### Bot이 클라우드 컴퓨터에서 Gmail을 쓸 수 있나요?

명령을 실행하는 컴퓨터에 `co`가 설치되어 있고 Google에 로그인되어 있을 때만 가능합니다. 내 노트북에서 로그인했다고 클라우드 컴퓨터에도 자동으로 로그인되지는 않습니다.

## 관련 문서

- [Claude Code나 Codex를 Gmail에 연결하기](/guides/claude-code-gmail)
- [AI 에이전트 Gmail·Outlook 연동](/guides/ai-agent-gmail)
- [co gmail 레퍼런스](/cli/gmail)
- [中文版：Grok Bot 接入 Gmail](/zh/guides/grok-bot-gmail)

2026-12-23 업데이트. Gmail 명령어는 public/cli/gmail.md를 기준으로 확인했습니다. Grok Bot의 Gmail 앱에 관한 설명은 공개된 computer-and-apps 페이지를 바탕으로 합니다. 이 페이지를 위해 Grok Bot에서 co gmail을 실행해 보지는 않았습니다.
