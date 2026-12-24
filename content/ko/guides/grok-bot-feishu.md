---
title: "Grok Bot Feishu·Lark 연동 방법 | ConnectOnion"
description: "Grok Bot의 공개 문서에서 페이슈(Feishu)나 라크(Lark) 앱은 찾지 못했습니다. co feishu와 co lark로 봇을 만들고, 메시지를 받고, 답장할 수 있습니다. 리스너는 연결을 유지하는 컴퓨터에서 실행됩니다."
heading: "Grok Bot을 Feishu나 Lark에 연결하는 방법"
lead: "Grok Bot의 공개 문서에서 Feishu나 Lark 앱은 찾지 못했습니다. co feishu와 co lark로 봇을 만들고, 메시지를 받고, 답장할 수 있습니다. 리스너는 연결을 유지하는 컴퓨터에서 실행됩니다."
source: "caa9cf6097ad"
anchors: ["check-what-grok-bot-documents","create-the-bot","listen-receive-reply","let-a-command-answer-one-message","use-co-lark-for-lark","faq","does-grok-bot-have-a-native-feishu-connector","do-i-need-a-public-url","can-it-edit-feishu-docs","can-the-bot-run-this-on-its-cloud-computer","related"]
---

확인한 Grok Bot 앱 문서에서 Feishu나 Lark는 찾지 못했습니다. 문서에는 Gmail, Slack, Notion, Google Drive, Teams 같은 앱이 나옵니다. `co feishu`는 Feishu 봇을 위한 ConnectOnion CLI입니다. `co auth feishu`는 QR 코드를 출력하고, `co feishu listen`은 연결을 유지하고, `receive`는 다음 메시지를 출력하고, `reply`는 그 메시지에 답합니다. `co lark`는 Lark용으로 쓰는 같은 도구이며 자격 증명은 따로 씁니다. 에이전트가 이 명령을 쓰려면 봇이 로그인되어 있고 리스너를 계속 켜 둘 수 있는 컴퓨터에서 명령을 실행할 수 있어야 합니다. Feishu 문서, 캘린더, 결재는 읽지 않습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. Grok Bot 문서에 나온 내용 확인하기

Grok Bot의 [개요](https://docs.grok.com/grok-bot/overview)와 [컴퓨터와 앱](https://docs.grok.com/grok-bot/computer-and-apps) 페이지는 연결된 앱과 클라우드 컴퓨터를 설명합니다. 여기에 Feishu와 Lark는 나오지 않습니다. 이 페이지는 사용자 지정 커넥터를 추가하지 않습니다. CLI를 보여 주며, CLI에는 `co`를 실행하는 컴퓨터의 셸이 필요합니다.

## 2. 봇 만들기

Feishu나 Lark로 QR 코드를 스캔하세요. 내 테넌트에 앱이 만들어집니다. 이미 있는 봇을 다시 쓰려면 `--app-id cli_…`를 붙이세요. 중국 밖에서 쓰는 Lark라면 같은 인증 과정이 Lark로 넘어갈 수 있으며, 이후 명령에는 `co lark`를 씁니다.

```bash
pip install connectonion
co init
co auth feishu
co feishu check
```

## 3. 수신 대기하고, 받고, 답장하기

봇을 그룹에 추가해 멘션하거나 다이렉트 메시지를 보내세요. `listen`은 연결을 유지합니다. 컴퓨터가 잠자기 상태가 되면 안 됩니다. `receive`는 JSON 한 줄을 출력합니다. 메시지의 `id`로 답장하세요.

```bash
co feishu listen
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. 명령 하나로 메시지 하나에 답하기

`consume --once`는 메시지 하나를 받아 명령을 실행하고, 명령이 출력한 내용을 답장으로 보냅니다. 봇에 메시지를 보낼 수 있는 사람은 누구나 그 명령을 실행시킬 수 있으므로, 그 사람들이 가져도 되는 접근 권한만 주세요.

```bash
co feishu consume --once -- ./answer.sh
```

## 5. Lark에는 co lark 쓰기

`co lark`는 같은 동사를 쓰고 `LARK_APP_ID`와 `LARK_APP_SECRET`을 따로 씁니다. Feishu와 Lark에서는 수정, 삭제, 반응이 구현되지 않았습니다.

```bash
co lark check
co lark receive
```

## 자주 묻는 질문

### Grok Bot에 Feishu 기본 커넥터가 있나요?

이 페이지를 위해 확인한 Grok Bot 공개 문서에서는 찾지 못했습니다. `co feishu`는 별도의 CLI입니다.

### 공개 URL이 필요한가요?

아니요. 리스너가 밖으로 연결합니다. 그 컴퓨터가 꺼지거나 잠자기 상태가 되면 리스너도 멈춥니다.

### Feishu 문서를 편집할 수 있나요?

아니요. `co feishu`는 봇 메시지용입니다. 문서, 시트, 캘린더에는 Lark가 직접 만든 도구를 쓰세요.

### Bot이 클라우드 컴퓨터에서 이걸 실행할 수 있나요?

ConnectOnion이 그곳에 설치되어 있고, 봇이 그곳에서 인증되어 있고, 리스너가 그곳에서 계속 실행될 수 있을 때만 가능합니다. 내 노트북의 로그인은 Bot을 따라가지 않습니다.

## 관련 문서

- [Claude Code나 Codex를 Feishu 또는 Lark에 연결하기](/guides/claude-code-feishu)
- [co feishu와 co lark 레퍼런스](/cli/feishu)
- [Grok Bot을 Gmail에 연결하기](/guides/grok-bot-gmail)
- [中文版：Grok Bot 接入飞书和 Lark](/zh/guides/grok-bot-feishu)

2026-12-23 업데이트. Feishu와 Lark 명령어는 public/cli/feishu.md를 기준으로 확인했습니다. 이 페이지를 위해 Grok Bot에서 co feishu를 실행해 보지는 않았습니다.
