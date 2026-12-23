---
title: "AI 에이전트 Gmail·Outlook 연동 방법 | ConnectOnion"
description: "co auth google로 Gmail을, co auth microsoft로 Outlook을 AI 에이전트에 연결하세요. OAuth 앱을 등록할 필요가 없으며, 에이전트는 co gmail과 co outlook으로 메일을 읽고, 검색하고, 보내고, 답장합니다."
heading: "AI 에이전트를 Gmail과 Outlook에 연결하는 방법"
lead: "co auth google로 Gmail을, co auth microsoft로 Outlook을 AI 에이전트에 연결하세요. OAuth 앱을 등록할 필요가 없으며, 에이전트는 co gmail과 co outlook으로 메일을 읽고, 검색하고, 보내고, 답장합니다."
source: "f1b79e9ab246"
anchors: ["install-and-sign-in","connect-the-account","read-and-search-mail","send-and-reply","use-the-calendar","faq","do-i-need-to-register-an-oauth-app","can-the-agent-draft-without-sending","how-does-an-agent-written-in-python-use-it","can-i-use-more-than-one-google-account","related"]
---

Gmail은 `co auth google`, Outlook은 `co auth microsoft`를 실행하세요. 동의 절차는 OpenOnion의 OAuth 앱으로 진행되므로 직접 앱을 등록하지 않아도 되고, 자격 증명은 내 컴퓨터에만 저장됩니다. 그다음부터는 셸을 실행할 수 있는 에이전트라면 무엇이든 `co gmail`이나 `co outlook`으로 메일을 나열하고, 읽고, 검색하고, 보내고, 답장할 수 있습니다. 둘 다 캘린더도 지원합니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 설치하고 로그인하기

패키지를 설치하고 에이전트의 ID를 만드세요.

```bash
pip install connectonion
co init
```

## 2. 계정 연결하기

서비스를 고르세요. 각 명령은 해당 서비스의 동의 페이지를 한 번 엽니다.

```bash
co auth google       # Gmail, Calendar, Drive, YouTube
co auth microsoft    # Outlook mail, contacts, calendar
```

## 3. 메일 읽고 검색하기

목록에는 번호가 붙습니다. 행 번호를 쓰려면 옆에 출력된 목록 ID를 함께 넘기세요.

```bash
co gmail inbox --unread
co gmail search "from:billing@example.com newer_than:7d"
co gmail read 2 --listing <listing-id>
co outlook inbox
co outlook search "invoice"
```

## 4. 보내고 답장하기

Outlook은 `--at`으로 발송을 예약하고, 나가기 전에 취소할 수 있습니다.

```bash
co gmail send alice@example.com "Weekly report" "Attached." --attach report.pdf
co gmail reply <message-id> "Thanks, on it."
co outlook send bob@example.com "Tomorrow" "See you at 10." --at +2h
```

## 5. 캘린더 사용하기

같은 로그인으로 Google Calendar(Meet 링크 포함)와 Outlook 캘린더(Teams 회의 포함)도 쓸 수 있습니다.

```bash
co gcalendar today
co gcalendar free 2026-09-28 --minutes 30
co outlook calendar today
```

## 자주 묻는 질문

### OAuth 앱을 등록해야 하나요?

아니요. `co auth google`과 `co auth microsoft`는 OpenOnion의 OAuth 앱을 사용합니다. 자격 증명은 CLI가 생성한 일회용 키로 암호화되어 돌아오며 내 컴퓨터에만 저장됩니다.

### 보내지 않고 초안만 쓰게 할 수 있나요?

네. `co gmail draft create`는 보내지 않은 초안을 만들고, `co gmail draft send`는 검토 토큰이나 대화형 확인을 요구합니다.

### Python으로 만든 에이전트는 어떻게 쓰나요?

셸 도구로 같은 `co` 명령을 호출하거나, Python SDK에서 ConnectOnion의 Gmail과 Outlook 도구를 쓰면 됩니다.

### Google 계정을 여러 개 쓸 수 있나요?

네. 자격 증명은 선택한 env 파일에 저장됩니다. 프로젝트 전용 파일을 쓰려면 명령 앞에 `--env-file /absolute/path/.env`를 붙이세요.

## 관련 문서

- [co gmail 레퍼런스](/cli/gmail)
- [co outlook 레퍼런스](/cli/outlook)
- [co gcalendar 레퍼런스](/cli/gcalendar)
- [Claude Code Gmail 연동](/guides/claude-code-gmail)

2026-09-26 업데이트. 명령어는 ConnectOnion 1.8.8에서 확인했습니다.
