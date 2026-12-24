---
title: "Claude Code·Codex Google Calendar 연동 방법 | ConnectOnion"
description: "Claude Code나 Codex가 구글 캘린더(Google Calendar)를 읽고, 빈 시간을 찾고, 일정이나 Meet 링크를 만들게 하세요. 모든 변경은 확인하기 전까지 미리보기만 보여 줍니다."
heading: "Claude Code나 Codex를 Google Calendar에 연결하는 방법"
lead: "Claude Code나 Codex가 Google Calendar를 읽고, 빈 시간을 찾고, 일정이나 Meet 링크를 만들게 하세요. 모든 변경은 확인하기 전까지 미리보기만 보여 줍니다."
source: "781012be1678"
anchors: ["install-co-and-connect-google","read-your-calendar","preview-an-event","create-it","ask-your-agent","faq","why-does-free-time-look-wrong","can-it-see-other-people39s-calendars","can-it-delete-events","does-it-support-outlook-calendars","how-is-this-different-from-google-calendar39s-mcp-server","is-there-a-skill-for-google-calendar","related"]
---

`co auth google`을 한 번 실행하세요. 그러면 Claude Code나 Codex가 `co gcalendar`로 오늘 일정을 읽고, 빈 시간을 찾고, Google Meet 링크가 있는 일정을 만들 수 있습니다. 만들기, 변경, 삭제는 명령에 `--yes`를 넣기 전까지 미리보기만 보여 주므로 날짜와 시간대를 먼저 확인할 수 있습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 Google 연결하기

같은 로그인으로 Gmail, Drive, YouTube도 쓸 수 있습니다.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. 캘린더 읽기

이 명령들은 아무것도 바꾸지 않습니다. `co gcalendar`는 기본 캘린더에서만 동작합니다.

```bash
co gcalendar today
co gcalendar list --days 7
```

## 3. 일정 미리보기

오프셋이 없는 시각은 UTC로 처리됩니다. 여름철 시드니라면 `+11:00`처럼 내 오프셋을 붙이세요. 그러지 않으면 일정이 엉뚱한 시각에 잡힙니다.

```bash
co gcalendar create "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00
```

![제목과 UTC 시각이 담긴 미리보기를 출력하고 변경된 것이 없다고 알려 주는 co gcalendar create](/guides-img/google-calendar.png)

## 4. 일정 만들기

같은 명령에 `--yes`를 붙여 실행하세요. 화상 회의에는 `meet`를 쓰세요. 모든 참석자에게 초대 이메일을 보냅니다.

```bash
co gcalendar meet "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00 --attendees sam@example.com --yes
```

## 5. 에이전트에게 요청하기

요청할 때 시간대를 밝히세요. "시드니 시간으로 화요일 오후에 비는 30분을 찾고, 일정을 만들기 전에 보여 줘."

## 자주 묻는 질문

### 빈 시간이 왜 이상하게 나오나요?

`co gcalendar free`는 UTC 09:00부터 17:00까지를 확인합니다. 시드니에서는 저녁과 밤에 해당합니다. 현지 업무 시간을 보려면 에이전트에게 그날의 일정을 나열하고 빈 시간을 계산하게 하세요.

### 다른 사람의 캘린더를 볼 수 있나요?

아니요. 내 기본 캘린더만 읽으므로 참석자가 비어 있는지는 알 수 없습니다.

### 일정을 삭제할 수 있나요?

네, `co gcalendar delete`에 `--yes`를 붙이면 됩니다. `--yes`가 없으면 미리보기가 나옵니다.

### Outlook 캘린더도 지원하나요?

`co outlook calendar`를 쓰세요. [Outlook 가이드](/guides/claude-code-outlook)를 참고하세요.

### Google Calendar의 MCP 서버와 무엇이 다른가요?

MCP 서버는 클라이언트마다 설정합니다. `co gcalendar`는 셸이 있는 에이전트라면 무엇이든 실행할 수 있는 명령어 하나입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Google Calendar용 스킬이 있나요?

네, `co-google`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co gcalendar`를 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [Google Calendar CLI](/cli/gcalendar)
- [Claude Code·Codex Gmail 연동](/guides/claude-code-gmail)
- [Claude Code·Codex Outlook 연동](/guides/claude-code-outlook)

2026-12-22 업데이트. 스크린샷은 Mac의 ConnectOnion 1.9.9a5에서 찍었습니다. 명령어는 안정 버전 1.9.8의 도움말과 대조해 확인했습니다.
