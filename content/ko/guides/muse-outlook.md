---
title: "Muse에 전달할 Outlook 메일을 읽지 않음으로 유지하려면? | ConnectOnion"
description: "Meta 공개 자료에서 Muse의 Outlook 기본 커넥터를 찾지 못했습니다. 인수인계 메일은 CLI로 미확인 상태를 유지하면서 열어 볼 수 있습니다."
heading: "Muse에 전달할 Outlook 메일을 읽지 않음으로 유지하려면?"
lead: "Meta 공개 자료에서 Muse의 Outlook 기본 커넥터를 찾지 못했습니다. 인수인계 메일은 CLI로 미확인 상태를 유지하면서 열어 볼 수 있습니다."
source: "40a7bcc5155f"
anchors: ["install-connectonion","select-the-work-account","read-one-message","do-i-need-mcp-or-a-muse-skill","faq","will-my-team-see-the-message-as-read","related"]
---

## 1. ConnectOnion 설치하기

Python 3.11 이상이 설치된 PC에서 직접 실행하거나 이 PC의 터미널을 쓸 수 있는 에이전트에게 맡기세요. 일반 Muse 채팅에서 co를 실행할 수 있는지는 확인하지 못했습니다. [Muse Code](https://dev.meta.ai/docs/muse-code)는 별도의 터미널 코딩 에이전트입니다.

```bash
pip install connectonion
co init
co commands
```

## 2. 회사 계정 선택하기

Microsoft 동의 화면의 권한을 확인하고 날짜와 보낸 사람으로 메일을 찾으세요.

```bash
co auth microsoft
co outlook inbox --unread
```

## 3. 본문 한 건 확인하기

MESSAGE_ID를 전체 메일 ID로 바꾸세요. 서명과 고객 정보를 지운 뒤 필요한 부분만 전달하세요.

```bash
co outlook read MESSAGE_ID
```

## 4. MCP 서버나 전용 스킬이 필요한가요?

CLI만으로 실행할 수 있습니다. Muse와 Muse Code는 [연동 안내](/guides/muse-integrations)에 따라 공통 스킬 `connectonion-cli`를 `~/.muse/skills/`에 복사하세요. 스킬 자체는 권한을 부여하지 않습니다. `co skills link`는 Claude Code와 Codex용입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)

## 자주 묻는 질문

### 계속 안 읽은 상태로 남나요?

이 명령은 상태를 바꾸지 않지만 다른 메일 앱에서 바뀔 수 있습니다.

## 관련 문서

- [Outlook CLI](/cli/outlook)
- [Muse × Google Calendar](/guides/muse-google-calendar)
