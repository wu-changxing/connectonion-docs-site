---
title: "Claude Duet WeChat 연동: Mac에서 채팅 읽기 | ConnectOnion"
description: "Claude Duet의 공개 페이지에는 이메일, 캘린더, 파일 같은 연결 앱이 나오지만 위챗(WeChat)은 없습니다. Mac에서는 co wechat으로 내 채팅을 읽을 수 있습니다. 읽기 전용입니다."
heading: "Claude Duet을 WeChat에 연결할 수 있나요?"
lead: "Claude Duet의 공개 페이지에는 이메일, 캘린더, 파일 같은 연결 앱이 나오지만 WeChat은 없습니다. Mac에서는 co wechat으로 내 채팅을 읽을 수 있습니다. 읽기 전용입니다."
source: "4853af29aa29"
anchors: ["read-duets-own-description","do-not-treat-duet-as-claude-code","install-co-on-the-mac-with-wechat","read-only-after-key-capture","if-duet-cannot-run-the-command","faq","can-claude-duet-connect-to-wechat","can-duet-send-a-wechat-message-with-this","is-this-the-same-as-claude-code-and-wechat","does-it-work-on-windows","related"]
---

Claude Duet의 공개 페이지는 앱에 연결되고, 클라우드 컴퓨터를 쓰고, 내가 허용한 앱과 폴더를 쓸 수 있는 Mac 앱을 갖춘 능동적인 업무 에이전트를 설명합니다. 그 페이지들에서 WeChat 기본 커넥터는 찾지 못했습니다. `co wechat`은 터미널에서 Mac용 WeChat의 내 채팅을 읽습니다. 목록 보기, 읽기, 검색, 연락처 찾기를 할 수 있습니다. 읽기 전용입니다. 보내기, 답장, 삭제는 할 수 없고 macOS에서만 동작합니다. Claude Duet 도움말에 따르면 Mac 앱은 내가 허용한 앱을 쓰고 폴더를 읽을 수 있습니다. `co wechat`을 실행할 터미널에 대한 설명은 없습니다. Duet이 그 명령을 실행할 수 있는지는 확인하지 못했습니다. Claude Code는 다른 앱입니다. 내 컴퓨터에서 명령을 실행할 수 있으며, [Claude Code WeChat 가이드](/guides/claude-code-wechat)가 그 방법을 다룹니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. Duet의 공식 설명 읽기

[Claude Duet 제품 페이지](https://claude.com/product/claude-duet)에 따르면 Duet은 이메일, 캘린더, 채팅, 파일처럼 내가 연결한 앱에서 일하고 웹을 탐색할 수 있습니다. [Claude Duet 시작하기](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet)에는 Gmail, Google Calendar, Google Drive, Slack 등의 커넥터가 나오며, Duet이 클라우드에 있는 자체 컴퓨터에서 실행된다고 되어 있습니다. 두 목록 모두에 WeChat은 없습니다.

## 2. Duet을 Claude Code로 여기지 않기

Claude Code는 터미널에서 실행되며 Mac에서 `co wechat`을 실행할 수 있습니다. Duet은 별개의 앱입니다. 도움말에는 Duet이 Claude Code 세션을 시작할 수 있다고 나옵니다. 그렇다고 Duet 자체에 WeChat 커넥터가 들어 있다는 뜻은 아닙니다.

## 3. WeChat이 있는 Mac에 co 설치하기

`co wechat`은 터미널에서 Mac용 WeChat의 내 채팅을 읽습니다. 목록 보기, 읽기, 검색, 연락처 찾기를 할 수 있습니다. 읽기 전용입니다. 보내기, 답장, 삭제는 할 수 없고 macOS에서만 동작합니다.

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. 키를 추출한 뒤에만 읽기

`co wechat key capture`를 실행하기 전에 [WeChat CLI 가이드](/guides/claude-code-wechat)의 위험 안내를 따르세요. 그런 다음 목록을 보고, 읽고, 검색하세요.

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts
```

## 5. Duet이 명령을 실행할 수 없다면

명령을 직접 실행하거나, 그 Mac에서 이미 셸을 쓸 수 있는 에이전트에게 부탁하세요. Duet의 클라우드 컴퓨터가 Mac용 WeChat 파일을 볼 수 있을 것이라고 기대하지 마세요.

## 자주 묻는 질문

### Claude Duet을 WeChat에 연결할 수 있나요?

확인한 Claude Duet 페이지에 따르면 WeChat 기본 커넥터로는 안 됩니다. 내 채팅을 읽는 것은 다른 일이며, Mac에서 `co wechat`을 써야 합니다.

### 이걸로 Duet이 WeChat 메시지를 보낼 수 있나요?

아니요. `co wechat`으로는 보내기, 답장, 삭제를 할 수 없습니다.

### Claude Code와 WeChat을 연결하는 것과 같은가요?

CLI는 같지만 에이전트가 다릅니다. Claude Code는 터미널 명령을 실행할 수 있습니다. Claude Duet도 할 수 있는지는 확인하지 못했습니다.

### Windows에서도 되나요?

아니요. `co wechat`은 macOS에서만 동작합니다.

## 관련 문서

- [Claude Code나 Codex로 WeChat 읽기](/guides/claude-code-wechat)
- [Grok Bot과 WeChat](/guides/grok-bot-wechat)
- [Muse와 WeChat](/guides/muse-wechat)
- [中文版：Claude Duet 如何接入微信](/zh/guides/claude-duet-wechat)

2026-12-23 업데이트. ConnectOnion 명령어는 이 사이트의 public/cli(WeChat, Drive, Outlook)와 안정 버전 1.9.8의 도움말을 기준으로 확인했습니다. Grok Bot, Muse, Claude Duet에 관한 설명은 이 페이지에 링크한 각 제품의 공개 페이지를 바탕으로 합니다. 이 페이지를 위해 그 에이전트들에서 co를 실행해 보지는 않았습니다. 이 페이지는 가격, 속도, 답변 품질을 비교하지 않습니다.
