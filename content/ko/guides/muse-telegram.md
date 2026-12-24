---
title: "Muse와 텔레그램 봇 수신함을 함께 쓰려면? | ConnectOnion"
description: "Meta 공개 문서에서 Muse의 Telegram 기본 커넥터를 찾지 못했습니다. 직접 관리하는 봇으로 실험 단계인 수신 기능을 시험하세요."
heading: "Muse와 텔레그램 봇 수신함을 함께 쓰려면?"
lead: "Meta 공개 문서에서 Muse의 Telegram 기본 커넥터를 찾지 못했습니다. 직접 관리하는 봇으로 실험 단계인 수신 기능을 시험하세요."
source: "d5fb206eec37"
anchors: ["install-connectonion","prepare-a-test-bot","check-a-direct-message","do-i-need-mcp-or-a-muse-skill","faq","will-muse-reply-automatically","related"]
---

## 1. ConnectOnion 설치하기

Python 3.11 이상이 설치된 PC에서 직접 실행하거나 이 PC의 터미널을 쓸 수 있는 에이전트에게 맡기세요. 일반 Muse 채팅에서 co를 실행할 수 있는지는 확인하지 못했습니다. [Muse Code](https://dev.meta.ai/docs/muse-code)는 별도의 터미널 코딩 에이전트입니다.

```bash
pip install connectonion
co init
co commands
```

## 2. 봇 준비하기

BotFather에서 봇을 만들고 CLI 안내에 따라 TELEGRAM_BOT_TOKEN을 PC에 저장하세요. 토큰은 채팅에 올리지 마세요.

```bash
co telegram check
co telegram listen
```

## 3. 봇에 쪽지 보내기

수신 창은 열어 두고 봇에 테스트 문구를 보내세요. 다른 터미널에서 문구와 발신자 ID를 확인하세요.

```bash
co telegram ls
```

## 4. MCP 서버나 전용 스킬이 필요한가요?

CLI만으로 실행할 수 있습니다. Muse와 Muse Code는 [연동 안내](/guides/muse-integrations)에 따라 공통 스킬 `connectonion-cli`를 `~/.muse/skills/`에 복사하세요. 스킬 자체는 권한을 부여하지 않습니다. `co skills link`는 Claude Code와 Codex용입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)

## 자주 묻는 질문

### 자동으로 답장하나요?

목록 조회는 답장을 보내지 않습니다. 봇으로 개인 계정의 다른 대화를 볼 수도 없습니다.

## 관련 문서

- [Telegram CLI](/cli/telegram)
- [Muse × Feishu/Lark](/guides/muse-feishu)
