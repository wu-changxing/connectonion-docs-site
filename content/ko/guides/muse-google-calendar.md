---
title: "Muse와 구글 캘린더로 다음 정기 회의를 확인하려면? | ConnectOnion"
description: "Muse는 Google Calendar와 연동됩니다. 사내 일정표를 만드는 스크립트에는 일정 ID로 한 회차를 지정하는 CLI가 유용합니다."
heading: "Muse와 구글 캘린더로 다음 정기 회의를 확인하려면?"
lead: "Muse는 Google Calendar와 연동됩니다. 사내 일정표를 만드는 스크립트에는 일정 ID로 한 회차를 지정하는 CLI가 유용합니다."
source: "376498580dbe"
anchors: ["install-connectonion","check-todays-schedule","verify-the-next-meeting","do-i-need-mcp-or-a-muse-skill","faq","can-i-use-the-row-number","related"]
---

## 1. ConnectOnion 설치하기

Python 3.11 이상이 설치된 PC에서 직접 실행하거나 이 PC의 터미널을 쓸 수 있는 에이전트에게 맡기세요. 일반 Muse 채팅에서 co를 실행할 수 있는지는 확인하지 못했습니다. [Muse Code](https://dev.meta.ai/docs/muse-code)는 별도의 터미널 코딩 에이전트입니다.

```bash
pip install connectonion
co init
co commands
```

## 2. 기본 캘린더 확인하기

업무 계정으로 인증하고 오늘 일정이 맞는지 확인하세요.

```bash
co auth google
co gcalendar today
```

## 3. 다음 회차 열기

2주 치 일정을 보고 EVENT_ID에 해당 회차 ID를 넣어 두 번째 줄을 실행하세요. 시작 시간과 시간대를 대조하세요.

```bash
co gcalendar list --days 14
co gcalendar read EVENT_ID
```

## 4. MCP 서버나 전용 스킬이 필요한가요?

CLI만으로 실행할 수 있습니다. Muse와 Muse Code는 [연동 안내](/guides/muse-integrations)에 따라 공통 스킬 `connectonion-cli`를 `~/.muse/skills/`에 복사하세요. 스킬 자체는 권한을 부여하지 않습니다. `co skills link`는 Claude Code와 Codex용입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)

## 자주 묻는 질문

### 행 번호를 써도 되나요?

새 회의가 잡히면 순서가 바뀝니다. 일정 ID를 사용하세요.

## 관련 문서

- [Google Calendar CLI](/cli/gcalendar)
- [Muse × Gmail](/guides/muse-gmail)
