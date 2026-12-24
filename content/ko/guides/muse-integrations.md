---
title: "Muse 연동: 앱별 CLI 명령어 | ConnectOnion"
description: "위챗(WeChat), 왓츠앱(WhatsApp), Gmail, Outlook, Slack, Telegram, Feishu 또는 Lark, Google Drive에 쓸 ConnectOnion 명령어를 찾으세요. 각 명령을 어디서 실행할 수 있는지도 확인할 수 있습니다."
heading: "Muse와 ConnectOnion으로 어떤 앱을 쓸 수 있나요?"
lead: "WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu 또는 Lark, Google Drive에 쓸 ConnectOnion 명령어를 찾으세요. 각 명령을 어디서 실행할 수 있는지도 확인할 수 있습니다."
source: "3e937684db7a"
anchors: ["check-where-the-command-will-run","choose-a-chat-account","find-mail-or-files","check-a-team-inbox","do-i-need-a-muse-mcp-server-or-skill","choose-an-app","linux-and-muse-skills","faq","does-installing-co-give-muse-access-to-my-accounts","can-a-cloud-agent-read-my-macs-wechat-history","related"]
---

Muse 연동을 하려면 먼저 앱에 접근할 수 있는 컴퓨터에서 에이전트가 터미널 명령을 실행할 수 있는지 확인하세요. Muse에서 셸을 쓸 수 있는지는 확인하지 못했습니다. 아래 명령은 ConnectOnion에서 실행되며, Muse에 기본 커넥터를 추가하지 않습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 명령이 어디서 실행될지 확인하기

내가 관리하는 컴퓨터에 설치하세요. `co commands`를 직접 실행한 다음, 에이전트에게 같은 요청을 해 보세요. 에이전트가 명령어 목록을 돌려주지 못하면 터미널이나 셸을 쓸 수 있는 에이전트를 쓰세요. 계정에 접근하기 전에 각 앱의 설정 가이드를 따르세요.

```bash
pip install connectonion
co init
co commands
```

## 2. 채팅 계정 고르기

[Muse와 WeChat](/guides/muse-wechat)은 macOS에서만 동작하는 [`co wechat`](/cli/wechat)을 다룹니다. 로컬 채팅을 나열하고, 읽고, 검색하고, 연락처를 찾을 수 있습니다. 보내기, 답장, 삭제는 할 수 없습니다.

[Muse와 WhatsApp](/guides/muse-whatsapp)은 `co whatsapp`이 번호에 연결된 기기를 추가하는 방법을 설명합니다. 전용 번호를 쓰고, 개인 번호나 직원이 주로 쓰는 번호는 절대 쓰지 마세요. 연결된 기기는 그 계정의 모든 채팅을 볼 수 있습니다. 소비자용 클라이언트를 자동화하는 것은 WhatsApp의 Business Messaging Policy를 위반하며, Meta가 번호를 차단할 수 있습니다. 연결하기 전에 [WhatsApp CLI 경고](/cli/whatsapp)를 읽으세요.

## 3. 메일이나 파일 찾기

영수증을 찾으려면 [Gmail](/cli/gmail)(`co gmail inbox`)이나 [Outlook](/cli/outlook)(`co outlook inbox`)에서 최근 메시지를 나열하세요. 영수증이 공유 파일이라면 `co gdrive`로 최근 [Google Drive](/cli/gdrive) 파일을 나열하세요.

## 4. 팀 인박스 확인하기

봇을 설정한 뒤 [Slack](/cli/slack)(`co slack ls`), [Telegram](/cli/telegram)(`co telegram ls`), [Feishu](/cli/feishu)(`co feishu ls`)의 읽지 않은 메시지를 나열하세요. Lark에는 `co lark ls`를 쓰세요.

## 5. Muse용 MCP 서버나 스킬이 필요한가요?

필요한 앱의 CLI부터 시작하세요. 셸을 쓸 수 있는 에이전트는 CLI를 직접 실행할 수 있습니다. `co skills link`는 ConnectOnion의 번들 스킬을 Claude Code와 Codex에 링크합니다. Muse를 설정하지는 않습니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

## 6. 앱별 연동 방법

[Feishu/Lark](/guides/muse-feishu) · [Google Drive](/guides/muse-google-drive) · [Gmail](/guides/muse-gmail) · [브라우저](/guides/muse-browser) · [Google Calendar](/guides/muse-google-calendar) · [Outlook](/guides/muse-outlook) · [Telegram](/guides/muse-telegram) · [Slack](/guides/muse-slack) · [Notion](/guides/muse-notion)

## 7. Linux에서 Muse 스킬 준비하기

Linux에서는 터미널 작업을 맡길 PC에 co를 설치하세요. Muse와 Muse Code용 스킬은 아래처럼 복사하거나 Muse 채팅에 스킬 폴더 링크를 붙여 넣고 설치를 요청하세요. 셸 권한은 별개입니다.

```bash
git clone https://github.com/openonion/connectonion.git
mkdir -p ~/.muse/skills
cp -R connectonion/skills/connectonion-cli ~/.muse/skills/
```

## 자주 묻는 질문

### co를 설치하면 Muse가 내 계정에 접근할 수 있나요?

아니요. 여전히 앱을 인증하고, 에이전트가 그 컴퓨터에서 명령을 실행하도록 허용해야 합니다.

### 클라우드 에이전트가 내 Mac의 WeChat 기록을 읽을 수 있나요?

로그인된 Mac에서 명령을 실행할 수 있을 때만 가능합니다. 클라우드 컴퓨터에 co를 설치하는 것만으로는 그 파일을 얻을 수 없습니다.

## 관련 문서

- [Muse와 WhatsApp](/guides/muse-whatsapp)
- [Muse와 WeChat](/guides/muse-wechat)
- [Grok Bot과 Muse 비교](/guides/grok-bot-vs-muse)

2026-12-24 업데이트. 명령어는 ConnectOnion CLI 도움말과 앱 가이드를 기준으로 확인했습니다. Muse에서 co를 실행하는 것은 테스트하지 않았습니다.
