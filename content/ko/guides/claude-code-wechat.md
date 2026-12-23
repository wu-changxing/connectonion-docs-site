---
title: "Codex·Claude Code용 WeChat CLI: Mac에서 채팅 읽기"
description: "Claude Code, Codex, OpenCode, Hermes로 Mac용 위챗(WeChat)의 내 채팅 기록을 읽고 요약하세요. Mac에서 읽기 전용으로 동작합니다. 메시지를 보내거나 답장할 수 없고, WeChat 봇으로 쓸 수도 없습니다."
heading: "Mac에서 Claude Code나 Codex가 WeChat 채팅을 읽게 하는 방법"
lead: "Claude Code, Codex, OpenCode, Hermes로 Mac용 WeChat의 내 채팅 기록을 읽고 요약하세요. Mac에서 읽기 전용으로 동작합니다. 메시지를 보내거나 답장할 수 없고, WeChat 봇으로 쓸 수도 없습니다."
source: "a181b58f3e34"
anchors: ["install-co","give-your-terminal-access","capture-the-database-keys","read-and-search-yourself-first","ask-your-agent","summarise-a-group-chat","faq","can-i-control-codex-or-claude-code-from-wechat-with-this","can-my-account-be-banned-for-this","does-it-work-on-windows-iphone-or-android","why-are-some-messages-missing","do-my-chats-go-to-openonion","do-i-need-a-wechat-mcp-server","is-there-a-skill-for-wechat","related"]
---

Mac에서 `co wechat`은 WeChat이 컴퓨터에 보관하는 파일에서 내 WeChat 채팅 기록을 읽습니다. 그러면 Claude Code, Codex 등의 에이전트가 기록을 검색하고, 채팅을 읽고, 요약할 수 있습니다. 읽기 전용이므로 메시지를 보내거나 자동으로 답장할 수 없고, WeChat에서 Claude Code를 제어할 수도 없습니다. 설정하려면 전체 디스크 접근 권한과 키 추출 한 번이 필요합니다. 키 추출은 다시 서명한 WeChat 사본을 실행하므로, 시작하기 전에 그 단계를 읽어 보세요.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co 설치

Mac용 WeChat이 설치되어 있고 로그인되어 있어야 합니다.

```bash
pip install connectonion
co init
co skills link
```

![read, search, contacts를 나열하고 아무것도 보내지 않는다고 안내하는 co wechat --help](/guides-img/wechat.png)

## 2. 터미널에 접근 권한 주기

macOS는 WeChat 폴더를 보호합니다. 시스템 설정에서 개인정보 보호 및 보안 → 전체 디스크 접근 권한을 열고 터미널 앱을 켜세요. 아직 빠진 것이 있으면 `doctor`가 알려 줍니다.

```bash
co wechat doctor
```

## 3. 데이터베이스 키 추출하기

WeChat은 채팅 데이터베이스를 각각 암호화합니다. 이 명령은 먼저 물어본 다음, WeChat을 종료하고 다시 서명한 임시 사본을 Apple 디버거 아래에서 엽니다. 휴대폰으로 그 사본에 로그인하면 키가 `~/.co/wechat/keys.json`에 저장되고 사본은 삭제됩니다. **Tencent는 이 방법을 지원하지 않으며, 약관에서 허용하지 않을 수 있습니다.** 내 계정에 그 위험을 감수할지 직접 판단하세요.

```bash
co wechat key capture
```

## 4. 먼저 직접 읽고 검색하기

첫 번째 명령은 최근 채팅을 번호와 함께 나열합니다. 번호는 15분 동안 유효하며, 채팅 이름을 써도 됩니다.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
```

## 5. 에이전트에게 요청하기

예를 들면 이렇게 말하세요. "co wechat으로 Project Lantern이라는 그룹의 최근 메시지 100개를 읽고 남은 할 일을 나열해 줘." 에이전트가 읽은 내용은 사용 중인 AI 모델로 전송되므로, 공유해도 되는 채팅만 고르세요.

## 6. 그룹 채팅 요약하기

이름을 지정해 채팅 하나를 요약해 달라고 하세요. 예를 들면 "Project Lantern의 오늘 메시지를 요약하고 아직 답이 없는 질문을 나열해 줘"라고 하면 됩니다. 에이전트가 `co wechat`으로 그 기록을 읽고 요약을 씁니다. 그래도 요약을 WeChat에 다시 올릴 수는 없습니다.

## 자주 묻는 질문

### 이걸로 WeChat에서 Codex나 Claude Code를 제어할 수 있나요?

아니요. `co wechat`은 읽기만 하고 절대 답장하지 않습니다. WeChat에서 에이전트에 메시지를 보내려면 [WeChat을 Codex, Claude Code, Hermes, OpenClaw에 연결하는 방법](/guides/wechat-ai-agent)을 참고하세요.

### 이것 때문에 계정이 정지될 수 있나요?

그런 일이 없다고 약속할 수는 없습니다. `co wechat`은 Mac의 파일을 읽을 뿐 아무것도 보내지 않습니다. 위험한 부분은 키 추출입니다. Tencent가 지원하지 않는, 다시 서명한 WeChat 사본을 실행하기 때문입니다.

### Windows, iPhone, Android에서도 되나요?

아니요. Mac용 WeChat의 파일을 읽습니다.

### 일부 메시지가 왜 없나요?

`co wechat`은 키가 있는 데이터베이스만 읽으므로 검색 결과가 완전하지 않을 수 있습니다. WeChat은 휴대폰에서 기록을 옮긴 뒤처럼 새 데이터베이스를 추가할 때가 있습니다. 목록의 마지막 줄에 몇 개를 열 수 있었는지 나옵니다. 키가 없는 것이 있으면 `co wechat key capture`를 다시 실행하세요.

### 내 채팅이 OpenOnion으로 전송되나요?

파일은 Mac에서 읽습니다. 에이전트가 읽은 텍스트는 그 에이전트의 AI 모델로 전송되며, `co/` 모델을 쓸 때만 그 모델이 OpenOnion의 서비스입니다.

### WeChat MCP 서버가 필요한가요?

아니요. `co wechat`은 평범한 명령어입니다. 사용법은 `co wechat --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### WeChat용 스킬이 있나요?

아직 없습니다. 에이전트에게 `co wechat --help`를 읽으라고 하세요. 모든 옵션이 설명되어 있습니다.

## 관련 문서

- [中文版：让 Codex、Claude Code 读取微信聊天记录](/zh/guides/claude-code-wechat)
- [Claude Code·Codex 세션 핸드오프](/guides/claude-code-codex-handoff)
- [WorkBuddy와 WeChat 채팅 기록](/guides/workbuddy-wechat)
- [WeChat을 Codex, Claude Code, Hermes, OpenClaw에 연결하기](/guides/wechat-ai-agent)
- [AI 에이전트 WhatsApp 연동](/guides/ai-agent-whatsapp)
- [WeChat CLI](/cli/wechat)

2026-12-22 업데이트. 명령어와 동작은 ConnectOnion 1.9.8과 1.9.9a5의 도움말과 대조해 확인했습니다. 이 페이지를 위해 키 추출을 다시 해 보지는 않았습니다.
