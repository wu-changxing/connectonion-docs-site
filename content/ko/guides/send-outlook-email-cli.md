---
title: "CLI로 Outlook 이메일 보내는 방법 | ConnectOnion"
description: "co auth microsoft로 로그인한 뒤 co outlook으로 아웃룩(Outlook) 메일을 보내고, 초안을 쓰고, 예약하고, 답장하세요. AI 에이전트도 같은 명령을 씁니다. 직접 보내고 싶다면 --draft부터 시작하세요."
heading: "CLI나 AI 에이전트로 Outlook 이메일을 보내는 방법"
lead: "co auth microsoft로 로그인한 뒤 co outlook으로 메일을 보내고, 초안을 쓰고, 예약하고, 답장하세요. AI 에이전트도 같은 명령을 씁니다. 직접 보내고 싶다면 --draft부터 시작하세요."
source: "5575ffe9d4b5"
anchors: ["install-co-and-sign-in","send-a-message","save-a-draft-instead","schedule-or-cancel","reply-in-the-thread","let-an-agent-draft-and-keep-send-behind-approval","faq","how-do-i-send-outlook-email-from-the-terminal","can-an-ai-agent-send-the-mail","how-do-i-send-a-saved-draft","does-a-personal-outlookcom-account-work","related"]
---

`co auth microsoft`를 실행한 다음, 받는 사람, 제목, 본문을 넣어 `co outlook send`를 실행하세요. `--draft`를 붙이면 메시지를 보내지 않고 Outlook 임시 보관함에 저장합니다. `--at`은 발송을 예약합니다. `co outlook reply`는 스레드 안에서 답장합니다. 터미널 명령을 실행할 수 있는 AI 에이전트도 같은 명령을 씁니다. `--draft` 없이 `co outlook send`를 실행하면 내 이름으로 발송됩니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 로그인하기

`--core`는 메일, 캘린더, 연락처, 사람 권한만 요청합니다. 전체 로그인은 OneNote, OneDrive, Teams, To Do 권한도 요청합니다. 초안이나 예약 메시지를 보내려면 `co auth microsoft`가 요청하는 Mail.ReadWrite 스코프가 필요합니다.

```bash
pip install connectonion
co init
co auth microsoft --core
```

## 2. 메시지 보내기

받는 사람, 제목, 본문 세 인자가 모두 필요합니다. `--cc`와 `--bcc`에는 주소를 쉼표로 구분해 넣으세요. `--attach`는 여러 번 쓸 수 있습니다. Graph의 발송 한도는 첨부 파일을 모두 합쳐 약 3 MB입니다.

```bash
co outlook send bob@example.com "Subject line" "Body text"
co outlook send bob@example.com "Report" "See attached." --attach report.pdf
```

## 3. 대신 초안으로 저장하기

`--draft`는 메시지를 Outlook 임시 보관함에 넣고 링크를 출력합니다. 이 명령으로는 절대 발송되지 않습니다. `--draft`와 `--at`을 함께 쓰면 거부됩니다. 초안을 나열한 다음, `co outlook drafts`에 나온 번호로 보내거나 삭제하세요.

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook drafts
co outlook send-draft 1
co outlook delete-draft 2
```

## 4. 예약하거나 취소하기

`--at`에는 `+30m`, `+2h` 또는 UTC ISO 시각을 넣을 수 있습니다. 메시지는 취소하거나 Exchange가 보낼 때까지 예약 발송 목록에서 대기합니다.

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook scheduled
co outlook cancel 1
```

## 5. 스레드 안에서 답장하기

행 번호를 쓰려면 `inbox`나 `search`가 출력한 목록 ID가 필요합니다. `--all`은 원래 메일의 받는 사람과 참조에 있는 모두에게 답장합니다. `reply --draft`는 답장을 보내지 않고 남겨 둡니다.

```bash
co outlook inbox
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
```

## 6. 에이전트에게는 초안을 맡기고, 보내기에는 승인을 요구하기

에이전트에게 `--draft`를 쓰고 실행할 명령을 보여 달라고 하세요. 긴 본문은 `-`로 넘기면 명령이 stdin에서 읽습니다: `co outlook send alice@example.com "Weekly update" - < body.txt`.

## 자주 묻는 질문

### 터미널에서 Outlook 이메일을 어떻게 보내나요?

`co auth microsoft`를 마친 뒤 받는 사람, 제목, 본문을 넣어 `co outlook send`를 실행하세요. `--draft`나 `--at`을 붙이지 않으면 바로 발송됩니다.

### AI 에이전트가 메일을 보낼 수 있나요?

네, `co outlook send`를 실행할 수 있다면 가능합니다. 메일은 로그인한 계정으로 나갑니다. 본문을 확인하기 전까지는 `--draft`를 쓰는 편이 좋습니다.

### 저장한 초안은 어떻게 보내나요?

`co outlook drafts`는 보내지 않은 초안을 나열합니다. `co outlook send-draft 1`은 1번 초안을 현재 Outlook에 있는 내용 그대로 보냅니다. 그 초안을 예약하려면 `--at +2h`를 붙이세요.

### 개인 Outlook.com 계정으로도 되나요?

네, 메일은 됩니다. Teams 회의는 예외이며 회사나 학교 계정이 필요합니다. [Outlook 가이드](/guides/claude-code-outlook)를 참고하세요.

## 관련 문서

- [Claude Code나 Codex를 Outlook에 연결하기](/guides/claude-code-outlook)
- [co outlook 레퍼런스](/cli/outlook)
- [AI 에이전트 Gmail·Outlook 연동](/guides/ai-agent-gmail)
- [中文版：命令行发送 Outlook 邮件](/zh/guides/send-outlook-email-cli)

2026-12-23 업데이트. 명령어는 public/cli/outlook.md와 이 사이트의 Outlook 가이드를 기준으로 확인했습니다. 이 페이지를 위해 실제 메시지를 보내지는 않았습니다.
