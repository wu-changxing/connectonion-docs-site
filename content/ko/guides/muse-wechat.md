---
title: "Muse WeChat 연동: Mac에서 채팅 읽기 | ConnectOnion"
description: "Meta의 Muse 페이지에는 WhatsApp이 나오지만 위챗(WeChat)은 없습니다. Mac에서는 co wechat으로 내 채팅을 나열하고, 읽고, 검색할 수 있습니다. 읽기 전용이라 보내기, 답장, 삭제는 할 수 없습니다."
heading: "Muse를 WeChat에 연결할 수 있나요?"
lead: "Meta의 Muse 페이지에는 WhatsApp이 나오지만 WeChat은 없습니다. Mac에서는 co wechat으로 내 채팅을 나열하고, 읽고, 검색할 수 있습니다. 읽기 전용이라 보내기, 답장, 삭제는 할 수 없습니다."
source: "87372d48ecd8"
anchors: ["check-what-muse-documents","know-the-limit-of-co-wechat","install-co-on-that-mac","capture-keys-only-after-you-accept-the-risk","use-a-terminal-agent-if-muse-cannot-run-the-command","faq","can-muse-connect-to-wechat","what-is-a-muse-wechat-link-skill","can-muse-reply-on-wechat-with-co-wechat","does-this-work-without-a-mac","related"]
---

Meta의 공개 Muse 페이지에 따르면 Muse 앱이나 WhatsApp에서 Muse와 채팅할 수 있습니다. 그 페이지들에서 WeChat 기본 커넥터는 찾지 못했습니다. 커뮤니티의 “Muse WeChat link” 스킬은 Meta 문서에 나온 커넥터가 아니며, 이 페이지에서는 설치하지 않습니다. `co wechat`은 터미널에서 Mac용 WeChat의 내 채팅을 읽습니다. 목록 보기, 읽기, 검색, 연락처 찾기를 할 수 있습니다. 읽기 전용입니다. 보내기, 답장, 삭제는 할 수 없고 macOS에서만 동작합니다. Muse의 Mac 도움말은 파일, 로컬 앱, 클릭과 입력을 설명합니다. 터미널에 대한 설명은 없습니다. Muse가 `co wechat`을 실행할 수 있는지는 확인하지 못했습니다. Mac용 WeChat에 로그인된 Mac에서 그 명령을 실행할 수 있는 에이전트라면 같은 읽기 전용 CLI를 쓸 수 있습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. Muse 문서에 나온 내용 확인하기

Muse의 [제품 페이지](https://ai.meta.com/muse/)에 따르면 모바일이나 데스크톱의 Muse 앱 또는 WhatsApp에서 채팅합니다. [Muse가 Mac과 함께 동작하는 방식](https://www.meta.com/help/superintelligence/1126304576638594/)에는 파일, Apple 메시지, 메모, 미리 알림, Mail, 캘린더와 함께 클릭과 입력이 나옵니다. 두 페이지 모두 WeChat은 나오지 않습니다. “muse wechat link skill”을 검색하면 커뮤니티 프로젝트가 나옵니다. 저희가 확인한 Muse 커넥터는 아닙니다.

## 2. co wechat의 한계 알기

`co wechat`은 터미널에서 Mac용 WeChat의 내 채팅을 읽습니다. 목록 보기, 읽기, 검색, 연락처 찾기를 할 수 있습니다. 읽기 전용입니다. 보내기, 답장, 삭제는 할 수 없고 macOS에서만 동작합니다. Muse를 WeChat 연락처로 만들어 주지 않으며, iPhone의 채팅은 읽지 않습니다.

## 3. 그 Mac에 co 설치하기

Mac용 WeChat이 설치되어 있고 로그인되어 있어야 합니다.

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. 위험을 감수하기로 한 뒤에만 키 추출하기

처음 읽으려면 전체 디스크 접근 권한과 `co wechat key capture`가 필요합니다. 이 명령은 다시 서명한 WeChat 사본을 실행합니다. Tencent는 이 방법을 지원하지 않습니다. 전체 단계는 [Mac에서 WeChat 채팅 읽기](/guides/claude-code-wechat)에 있습니다.

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
```

## 5. Muse가 명령을 실행할 수 없으면 터미널 에이전트 쓰기

Claude Code, Codex 등 그 Mac에서 셸을 쓸 수 있는 에이전트라면 같은 명령을 실행할 수 있습니다. 다른 일은 계속 Muse와 대화하며 해도 됩니다. 내 컴퓨터에서 실제로 그렇게 하는 것을 본 적이 없다면, Muse Mac 앱이 터미널에 `co wechat`을 입력할 것이라고 가정하지 마세요.

## 자주 묻는 질문

### Muse를 WeChat에 연결할 수 있나요?

확인한 Meta의 공개 Muse 페이지에는 WhatsApp이 나오고 WeChat은 없습니다. Mac에서 명령을 실행할 수 있다면 `co wechat`으로 그 Mac의 Mac용 WeChat 기록을 읽을 수 있습니다. 보낼 수는 없습니다.

### Muse WeChat link 스킬이란 무엇인가요?

Muse를 WeChat에 연결해 준다고 내세우는 커뮤니티 스킬과 브리지입니다. Meta의 제품 페이지에 Muse 기본 커넥터로 나와 있지 않으며, 저희는 테스트하지 않았습니다.

### Muse가 co wechat으로 WeChat에서 답장할 수 있나요?

아니요. `co wechat`으로는 보내기, 답장, 삭제를 할 수 없습니다.

### Mac이 없어도 되나요?

아니요. `co wechat`은 macOS에서만 동작합니다.

## 관련 문서

- [Muse 연동](/guides/muse-integrations)
- [Muse와 WhatsApp](/guides/muse-whatsapp)
- [Grok Bot과 Muse 비교](/guides/grok-bot-vs-muse)
- [Grok Bot과 WeChat](/guides/grok-bot-wechat)
- [Claude Code나 Codex로 WeChat 읽기](/guides/claude-code-wechat)
- [中文版：Muse 如何接入微信](/zh/guides/muse-wechat)

2026-12-23 업데이트. ConnectOnion 명령어는 이 사이트의 public/cli(WeChat, Drive, Outlook)와 안정 버전 1.9.8의 도움말을 기준으로 확인했습니다. Grok Bot, Muse, Claude Duet에 관한 설명은 이 페이지에 링크한 각 제품의 공개 페이지를 바탕으로 합니다. 이 페이지를 위해 그 에이전트들에서 co를 실행해 보지는 않았습니다. 이 페이지는 가격, 속도, 답변 품질을 비교하지 않습니다.
