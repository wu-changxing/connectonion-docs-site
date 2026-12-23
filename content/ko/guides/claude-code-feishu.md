---
title: "Claude Code·Codex Feishu·Lark 연동 방법 | ConnectOnion"
description: "QR 코드 하나를 스캔해 Feishu나 Lark 봇을 만들고, Claude Code나 Codex가 내 컴퓨터에서 메시지를 받고 답하게 하세요. 공개 URL이 필요 없습니다."
heading: "Claude Code나 Codex를 Feishu 또는 Lark에 연결하는 방법"
lead: "QR 코드 하나를 스캔해 Feishu나 Lark 봇을 만들고, Claude Code나 Codex가 내 컴퓨터에서 메시지를 받고 답하게 하세요. 공개 URL이 필요 없습니다."
source: "de26a2614c5a"
anchors: ["install-co-and-create-the-bot","add-the-bot-to-a-group-and-check-it","receive-and-reply","let-an-agent-answer","faq","do-i-need-a-server-or-a-public-address","should-i-use-co-feishu-or-lark-cli","can-it-edit-or-delete-messages","who-can-make-the-agent-do-things","related"]
---

`co auth feishu`를 실행하고 QR 코드를 스캔하세요. 그러면 내 Feishu나 Lark 워크스페이스에 봇이 만들어지고 자격 증명이 내 컴퓨터에 저장됩니다. 봇을 그룹에 추가하면 Claude Code나 Codex가 `co feishu`로 메시지를 받고 답장할 수 있습니다. 이 명령은 봇과의 대화를 위한 것입니다. 문서, 캘린더, 결재에는 Lark가 직접 만든 [lark-cli](https://github.com/larksuite/cli)가 더 많은 일을 합니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 봇 만들기

Feishu나 Lark로 코드를 스캔하고 승인하세요. 이미 있는 봇을 쓰려면 `--app-id cli_…`를 붙이세요.

```bash
pip install connectonion
co init
co skills link
co auth feishu
```

![listen, receive, send, reply, consume을 나열하고 edit, delete, react는 구현되지 않았다고 안내하는 co feishu --help](/guides-img/feishu.png)

## 2. 봇을 그룹에 추가하고 확인하기

그룹에서 봇을 멘션하거나 다이렉트 메시지를 보내세요. 빠진 것이 있으면 `check`가 알려 줍니다.

```bash
co feishu check
```

## 3. 받고 답장하기

`receive`는 다음 메시지를 JSON 한 줄로 출력합니다. 그 `id`를 쓰면 같은 채팅에 답장할 수 있습니다.

```bash
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. 에이전트가 답하게 하기

`consume`은 메시지마다 명령 하나를 실행하고 그 출력을 답장으로 보냅니다. 메시지 하나만 처리하는 `--once`로 시작하세요.

```bash
co feishu consume --once claude -p
co feishu consume -- codex exec -
```

## 자주 묻는 질문

### 서버나 공개 주소가 필요한가요?

아니요. 봇이 내 컴퓨터에서 밖으로 연결합니다. 그래서 컴퓨터가 꺼지거나 잠자기 상태가 되면 답하지 않습니다.

### co feishu와 lark-cli 중 무엇을 써야 하나요?

에이전트가 WhatsApp, Slack, Telegram에 쓰는 것과 같은 명령으로 대화하게 하려면 `co feishu`를 쓰세요. 문서, 시트, 캘린더, 작업을 다루려면 lark-cli를 쓰세요.

### 메시지를 수정하거나 삭제할 수 있나요?

Feishu와 Lark에서는 아직 안 됩니다. 이 명령들은 거부하고 아무것도 보내지 않습니다.

### 누가 에이전트에게 일을 시킬 수 있나요?

봇에게 메시지를 보낼 수 있는 사람이면 누구나 가능합니다. `consume`에는 그 사람들에게 허용해도 되는 권한만 가진 에이전트를 쓰세요.

## 관련 문서

- [中文版：Codex、Claude Code 怎么接入飞书](/zh/guides/claude-code-feishu)
- [co feishu·co lark 레퍼런스](/cli/feishu)
- [Claude Code·Codex Slack 연동](/guides/claude-code-slack)

2026-12-22 업데이트. 스크린샷은 Mac의 ConnectOnion 1.9.9a5에서 찍었습니다. 명령어는 안정 버전 1.9.8의 도움말과 대조해 확인했습니다.
