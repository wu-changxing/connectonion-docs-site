---
title: "Muse WhatsApp 연동: 채팅과 인박스 설정 | ConnectOnion"
description: "왓츠앱(WhatsApp)에서 Muse와 채팅하는 것과 인박스를 읽는 것은 서로 다른 일입니다. co whatsapp이 전용 번호를 연결하는 방법과 먼저 확인할 위험을 알아보세요."
heading: "Muse를 WhatsApp에 어떻게 연결하나요?"
lead: "WhatsApp에서 Muse와 채팅하는 것과 인박스를 읽는 것은 서로 다른 일입니다. co whatsapp이 전용 번호를 연결하는 방법과 먼저 확인할 위험을 알아보세요."
source: "bbe2e69fa479"
anchors: ["decide-whether-to-link-a-number","link-the-dedicated-phone","check-one-incoming-message","do-i-need-a-muse-mcp-server-or-skill","faq","will-muse-answer-my-whatsapp-messages-automatically","can-i-link-only-one-group","related"]
---

Muse와 채팅하려면 [Meta의 Muse 페이지](https://ai.meta.com/muse/)에서 시작하세요. ConnectOnion은 필요하지 않습니다. 들어오는 WhatsApp 메시지를 터미널에서 읽으려면 `co whatsapp`으로 번호에 연결된 기기를 추가하세요. 이 명령은 메시지를 Muse로 전달하지 않습니다. Muse가 CLI를 실행할 수 있는지는 확인하지 못했습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 번호를 연결할지 결정하기

전용 번호를 쓰고, 개인 번호나 직원이 주로 쓰는 번호는 절대 쓰지 마세요. 연결된 기기는 그 계정의 모든 채팅을 볼 수 있습니다. 소비자용 클라이언트를 자동화하는 것은 WhatsApp의 Business Messaging Policy를 위반하며, Meta가 번호를 차단할 수 있습니다. 연결하기 전에 [WhatsApp CLI 경고](/cli/whatsapp)를 읽으세요. 고객에게 메시지를 보내는 용도라면 공식 WhatsApp Cloud API를 쓰는 편이 좋습니다.

## 2. 전용 휴대폰 연결하기

먼저 libmagic을 설치하세요(macOS는 `brew install libmagic`, Debian이나 Ubuntu는 `apt install libmagic1`). WhatsApp 추가 패키지를 설치하고 리스너를 시작하세요. 전용 휴대폰에서 연결된 기기를 열고 기기 연결을 고른 다음 터미널의 QR 코드를 스캔하세요. 리스너는 켜 두세요.

```bash
pip install 'connectonion[whatsapp]'
co whatsapp listen
```

## 3. 들어온 메시지 하나 확인하기

전용 번호로 테스트 메시지를 보내세요. 같은 컴퓨터의 다른 터미널에서 연결을 확인하고, 대기열의 다음 메시지를 JSON으로 가져오세요. 에이전트와 무엇이든 공유하기 전에 보낸 사람과 텍스트를 확인하세요. 두 명령 모두 답장을 보내지 않습니다.

```bash
co whatsapp check
co whatsapp receive
```

## 4. Muse용 MCP 서버나 스킬이 필요한가요?

필요한 앱의 CLI부터 시작하세요. 셸을 쓸 수 있는 에이전트는 CLI를 직접 실행할 수 있습니다. `co skills link`는 ConnectOnion의 번들 스킬을 Claude Code와 Codex에 링크합니다. Muse를 설정하지는 않습니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

## 자주 묻는 질문

### Muse가 내 WhatsApp 메시지에 자동으로 답하나요?

아니요. 리스너는 메시지를 로컬 대기열에 넣습니다. 메시지를 읽고 어떻게 답할지 정하는 일은 별도의 프로그램이 해야 합니다.

### 그룹 하나만 연결할 수 있나요?

연결하면 연결된 기기가 그 계정의 채팅에 접근할 수 있습니다. 대기열에 그룹 필터를 걸어도 그 접근 범위는 제한되지 않습니다.

## 관련 문서

- [WhatsApp CLI](/cli/whatsapp)
- [Muse 연동](/guides/muse-integrations)
- [Muse와 WeChat](/guides/muse-wechat)

2026-12-23 업데이트. 명령어는 ConnectOnion CLI 도움말과 앱 가이드를 기준으로 확인했습니다. Muse에서 co를 실행하는 것은 테스트하지 않았습니다.
