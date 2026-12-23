---
title: "Claude Code·Codex Outlook 연동 방법 | ConnectOnion"
description: "co auth microsoft로 로그인한 뒤, Claude Code나 Codex가 명령줄에서 아웃룩(Outlook) 메일을 읽고, 검색하고, 초안을 쓰고, 보내고, 캘린더를 확인하게 하세요."
heading: "Claude Code나 Codex를 Outlook에 연결하는 방법"
lead: "co auth microsoft로 로그인한 뒤, Claude Code나 Codex가 명령줄에서 Outlook 메일을 읽고, 검색하고, 초안을 쓰고, 보내고, 캘린더를 확인하게 하세요."
source: "9becb00c3a7b"
anchors: ["install-connectonion-and-sign-in","connect-your-microsoft-account","read-one-message-yourself","link-the-skills-then-ask-your-agent","let-it-draft-and-send-it-yourself","schedule-a-message-or-cancel-it","use-the-calendar","faq","does-it-work-with-a-personal-outlookcom-account","my-company-blocks-new-apps-what-happens","can-i-stop-the-agent-from-sending-mail","where-is-the-sign-in-stored","how-is-this-different-from-outlook39s-mcp-server","is-there-a-skill-for-outlook","related"]
---

`co auth microsoft`를 한 번 실행하고 브라우저에서 Microsoft 계정에 로그인하세요. 그러면 Claude Code나 Codex가 `co outlook`을 실행해 메일을 읽고 검색하고, 내가 마무리할 초안을 저장하고, 메시지를 보내거나 예약하고, 캘린더를 다룰 수 있습니다. Azure에 앱을 등록할 필요가 없습니다. 초안부터 시작하세요. `co outlook send --draft`는 메시지를 Outlook에 저장할 뿐 아무것도 보내지 않습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. ConnectOnion을 설치하고 로그인하기

이 컴퓨터에서 `co init`을 이미 실행한 적이 있다면 건너뛰세요.

```bash
pip install connectonion
co init
```

## 2. Microsoft 계정 연결하기

기본 로그인은 OneNote, OneDrive, Teams, To Do 권한도 요청합니다. 메일, 캘린더, 연락처, 사람 정보만 필요하면 `--core`를 붙이세요.

```bash
co auth microsoft --core
```

## 3. 메시지 하나를 직접 읽어 보기

받은편지함은 번호가 붙은 행과 목록 ID를 출력합니다. `read`에 둘 다 넘기세요. `--mark-read`를 붙이지 않으면 읽어도 읽지 않음 상태로 남습니다.

```bash
co outlook inbox
co outlook read 1 --listing <listing-id>
```

## 4. 스킬을 링크하고 에이전트에게 요청하기

`co skills link`는 ConnectOnion의 번들 스킬을 Claude Code와 Codex에 추가합니다. 그런 다음 "Outlook에서 Example Pty Ltd가 보낸 마지막 청구서 이메일을 찾아 요약해 줘"처럼 결과를 확인할 수 있는 일을 요청하세요.

```bash
co skills link
```

## 5. 초안은 에이전트가 쓰고, 보내기는 직접 하기

`--draft`를 쓰면 메시지가 Outlook 임시 보관함에 저장되고, 명령이 그 메시지를 여는 링크를 출력합니다. `--draft`가 없으면 내 이름으로 발송됩니다.

```bash
co outlook send sam@example.com "Quote for June" "Hi Sam, here is the quote." --draft
co outlook drafts
```

## 6. 메시지를 예약하거나 취소하기

`--at`에는 지연 시간이나 UTC 시각을 넣을 수 있습니다. 예약한 메시지는 나가기 전까지 취소할 수 있습니다.

```bash
co outlook send sam@example.com "Reminder" "See you tomorrow." --at +2h
co outlook scheduled
co outlook cancel <number>
```

## 7. 캘린더 사용하기

Teams 회의를 만들 때는 `--yes`를 붙이기 전까지 미리보기를 보여 줍니다. Teams 회의에는 회사나 학교 계정이 필요합니다.

```bash
co outlook calendar
co outlook calendar teams "Design review" 2027-01-12T00:00:00Z 2027-01-12T01:00:00Z --attendees sam@example.com
```

## 자주 묻는 질문

### 개인 Outlook.com 계정에서도 되나요?

네, 메일과 캘린더는 됩니다. Teams 회의는 예외입니다. Microsoft가 회사나 학교 계정에만 허용하므로, 명령은 아무것도 만들지 않고 멈춥니다.

### 회사에서 새 앱을 차단하면 어떻게 되나요?

일부 Microsoft 365 테넌트는 누군가 로그인하기 전에 관리자가 앱을 승인해야 합니다. 승인 화면이 보이면 관리자가 먼저 허용해야 합니다.

### 에이전트가 메일을 보내지 못하게 할 수 있나요?

`--draft`를 쓰라고 하고, Claude Code나 Codex의 명령 승인을 켜 두세요. 그러면 `co outlook send`가 실행되기 전에 매번 확인할 수 있습니다.

### 로그인 정보는 어디에 저장되나요?

내 컴퓨터의 env 파일에 저장됩니다. `--env-file`로 다른 파일을 고르지 않으면 `~/.co/keys.env`입니다.

### Outlook의 MCP 서버와 무엇이 다른가요?

MCP 서버는 클라이언트마다 설정합니다. `co outlook`은 셸이 있는 에이전트라면 무엇이든 실행할 수 있는 명령어 하나입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Outlook용 스킬이 있나요?

네, `co-mail-and-drive`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co outlook`을 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [Outlook CLI](/cli/outlook)
- [Claude Code·Codex Gmail 연동](/guides/claude-code-gmail)
- [co auth 레퍼런스](/cli/auth)

2026-12-22 업데이트. 명령어는 ConnectOnion 1.9.8의 도움말과 대조해 확인했습니다.
