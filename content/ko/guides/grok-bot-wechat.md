---
title: "Grok Bot WeChat 연동: Mac에서 채팅 읽기 | ConnectOnion"
description: "Grok Bot의 공개 문서에는 위챗(WeChat) 커넥터가 없습니다. Mac에서는 co wechat으로 내 WeChat 채팅을 나열하고, 읽고, 검색할 수 있습니다. 읽기 전용이라 보내기, 답장, 삭제는 할 수 없습니다."
heading: "Grok Bot을 WeChat에 연결할 수 있나요?"
lead: "Grok Bot의 공개 문서에는 WeChat 커넥터가 없습니다. Mac에서는 co wechat으로 내 WeChat 채팅을 나열하고, 읽고, 검색할 수 있습니다. 읽기 전용이라 보내기, 답장, 삭제는 할 수 없습니다."
source: "20550e31c1f5"
anchors: ["separate-the-two-wechat-jobs","install-co-on-the-mac-that-has-wechat","allow-the-bot-to-run-a-command-on-this-mac","prepare-wechat-for-reading","list-read-and-search","faq","can-grok-bot-connect-to-wechat","can-grok-bot-reply-on-wechat-with-this","does-it-work-on-windows-or-a-phone","can-the-cloud-computer-read-my-wechat","related"]
---

Grok Bot의 공개 문서에는 WeChat 커넥터가 나오지 않습니다. 지금 할 수 있는 일은 더 제한적입니다. `co wechat`은 터미널에서 Mac용 WeChat의 내 채팅을 읽습니다. 목록 보기, 읽기, 검색, 연락처 찾기를 할 수 있습니다. 읽기 전용입니다. 보내기, 답장, 삭제는 할 수 없고 macOS에서만 동작합니다. Grok Bot FAQ에 따르면 Bot은 Execution on this computer를 허용한 경우에만 내 데스크톱에서 명령을 실행합니다. Bot의 클라우드 컴퓨터는 다른 컴퓨터이므로 Mac용 WeChat 파일을 볼 수 없습니다. 이 방법은 WeChat에서 Grok Bot에 메시지를 보내는 방법이 아니며, WeChat 봇도 아닙니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 두 가지 WeChat 작업 구분하기

“Grok Bot WeChat 연동”은 WeChat에서 Bot에 메시지를 보내는 것일 수도 있고, Bot이 이미 있는 채팅을 읽게 하는 것일 수도 있습니다. Grok Bot의 [개요](https://docs.grok.com/grok-bot/overview)에는 Slack, Notion, Google Drive, Teams와 사용자 지정 도구가 나옵니다. 여기서 WeChat은 찾지 못했습니다. 서드파티 WeChat 브리지는 Grok Bot 문서에 나온 커넥터가 아니며, 이 페이지에서는 설정하지 않습니다. Mac에서 내 기록을 읽으려면 `co wechat`을 쓰세요.

## 2. WeChat이 있는 Mac에 co 설치하기

Mac용 WeChat이 설치되어 있고 로그인되어 있어야 합니다. Python 3.11 이상이 필요합니다.

```bash
pip install connectonion
co init
```

## 3. Bot이 이 Mac에서 명령을 실행하도록 허용하기

Grok Bot의 [FAQ](https://docs.grok.com/grok-bot/faq)에 따르면 Bot은 자신의 클라우드 컴퓨터에서 일하며, Settings → Computer → Your computer에서 허용한 경우에만 내 데스크톱에서 명령을 실행합니다. 기본값은 매번 묻는 것입니다. 이 승인 설정을 켜 두세요. 채팅 텍스트를 클라우드 컴퓨터에 붙여 넣고 그곳의 `co wechat`이 내 Mac을 볼 것이라고 기대하지 마세요.

## 4. WeChat을 읽을 준비하기

macOS는 WeChat 폴더를 보호합니다. 터미널에 전체 디스크 접근 권한을 준 다음 데이터베이스 키를 추출하세요. 키 추출은 WeChat을 종료하고 다시 서명한 임시 사본을 엽니다. Tencent는 이 단계를 지원하지 않습니다. 실행하기 전에 [WeChat CLI의 위험](/guides/claude-code-wechat)을 읽으세요.

```bash
co wechat doctor
co wechat key capture
```

## 5. 나열하고, 읽고, 검색하기

행 번호는 15분 동안 유효합니다. 채팅 이름을 써도 됩니다. Bot에게 이 명령들을 실행하고 출력된 텍스트를 요약해 달라고 하세요. 텍스트는 그 Bot이 쓰는 모델로 전송됩니다.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts --search Ada
```

## 자주 묻는 질문

### Grok Bot을 WeChat에 연결할 수 있나요?

확인한 Grok Bot 공개 문서에 따르면 WeChat 기본 커넥터로는 안 됩니다. Bot이 내 Mac에서 명령을 실행하도록 허용하면 `co wechat`을 실행해 채팅을 읽을 수 있습니다. 그래도 보내기, 답장, 삭제는 할 수 없습니다.

### 이걸로 Grok Bot이 WeChat에서 답장할 수 있나요?

아니요. `co wechat`으로는 보내기, 답장, 삭제를 할 수 없습니다.

### Windows나 휴대폰에서도 되나요?

아니요. `co wechat`은 macOS에서만 동작하며 Mac용 WeChat을 대상으로 합니다.

### 클라우드 컴퓨터가 내 WeChat을 읽을 수 있나요?

아니요. 채팅은 내 Mac의 Mac용 WeChat에 있습니다. 클라우드 컴퓨터에는 그 폴더가 없습니다.

## 관련 문서

- [Grok Bot과 Muse 비교](/guides/grok-bot-vs-muse)
- [Claude Code나 Codex로 WeChat 읽기](/guides/claude-code-wechat)
- [co wechat 레퍼런스](/cli/wechat)
- [中文版：Grok Bot 如何接入微信](/zh/guides/grok-bot-wechat)

2026-12-23 업데이트. ConnectOnion 명령어는 이 사이트의 public/cli(WeChat, Drive, Outlook)와 안정 버전 1.9.8의 도움말을 기준으로 확인했습니다. Grok Bot, Muse, Claude Duet에 관한 설명은 이 페이지에 링크한 각 제품의 공개 페이지를 바탕으로 합니다. 이 페이지를 위해 그 에이전트들에서 co를 실행해 보지는 않았습니다. 이 페이지는 가격, 속도, 답변 품질을 비교하지 않습니다.
