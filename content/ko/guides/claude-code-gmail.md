---
title: "Claude Code·Codex Gmail 연동 방법 | ConnectOnion"
description: "클로드 코드(Claude Code)나 Codex를 지메일(Gmail)에 연동하는 방법입니다. ConnectOnion을 설치하고 로그인한 뒤 Google을 인증하고 Gmail 스킬을 링크하세요. 먼저 메시지 하나를 직접 읽어 보고, 그다음 에이전트가 받은편지함을 쓰게 하면 됩니다."
heading: "Claude Code나 Codex를 Gmail에 연결하는 방법"
lead: "ConnectOnion을 설치하고 로그인한 뒤 Google을 인증하고 Gmail 스킬을 링크하세요. 먼저 메시지 하나를 직접 읽어 보고, 그다음 Claude Code나 Codex가 받은편지함을 쓰게 하면 됩니다."
source: "b1f41157bdeb"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","link-the-skills-into-claude-code-and-codex","list-your-inbox-and-copy-the-listing-line","read-that-message","if-the-listing-has-expired","ask-your-agent","optional-send-mail","faq","does-this-work-with-outlook-too","where-are-the-gmail-credentials-stored","can-i-limit-what-the-agent-can-access","does-it-also-work-with-google-calendar-and-drive","do-i-need-a-google-cloud-project-or-oauth-client","how-is-this-different-from-gmail39s-mcp-server-or-connector","is-there-a-skill-for-gmail","related"]
---

처음 설치한다면 명령 네 개면 됩니다. `pip install connectonion`으로 설치하고, `co init`으로 OpenOnion에 로그인하고, `co auth google`로 Google 계정을 연결하고, `co skills link`로 co-google을 포함한 ConnectOnion의 번들 스킬을 Claude Code와 Codex에 링크합니다. 그런 다음 `co gmail inbox`와 `co gmail read`로 메시지 하나를 직접 읽어 보세요. 에이전트가 쓰기 전에 연결이 잘 되는지 확인할 수 있습니다. Google Cloud 프로젝트를 만들 필요가 없고, 자격 증명은 내 컴퓨터에만 저장됩니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. ConnectOnion을 설치하고 로그인하기

`co init`은 ID를 만들고 OpenOnion에 로그인합니다. Google 연결에 필요한 단계입니다. 이 컴퓨터에서 이미 실행한 적이 있다면 건너뛰세요.

```bash
pip install connectonion
co init
```

## 2. Google 계정 연결하기

동의 절차는 OpenOnion의 Google 앱으로 진행됩니다. 자격 증명은 CLI가 생성한 일회용 키로 암호화되어 돌아옵니다. 기본적으로 Gmail, Calendar, Drive, YouTube 권한을 요청하며, 더 적게 요청하려면 `--scopes`를 넘기세요. 스코프 목록과 다시 연결하는 방법은 [co auth 레퍼런스](/cli/auth)에 있습니다.

```bash
co auth google
# Opening Google consent. Credentials will be saved only on this computer.
# Google connected. Actual granted scopes saved locally. Next: co status
```

## 3. Claude Code와 Codex에 스킬 링크하기

번들 스킬을 두 에이전트에 모두 링크합니다. co-google은 Google 계정과 관련된 작업을 Gmail, Drive, Calendar, YouTube 명령으로 이어 줍니다.

```bash
co skills link
```

## 4. 받은편지함을 나열하고 Listing 줄 복사하기

`co gmail inbox`는 행 위에 `Listing:` 줄을 출력합니다. 행 번호는 그 목록 ID와 함께 써야만 동작합니다. 아래 출력은 예시이며, 실제 행과 ID는 다릅니다.

```bash
co gmail inbox --unread
# Listing: 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 (expires in 15 minutes; use --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3 with a row number)
#  #  From                 Subject              Received
#  1  Alice <alice@…>      ● Notes from today   Dec 21 09:14
```

## 5. 그 메시지 읽기

행 번호와 방금 복사한 줄의 목록 ID를 넘기세요. 읽어도 메일함은 바뀌지 않습니다. `--mark-read`를 붙이지 않으면 메시지는 읽지 않음 상태로 남습니다. 메시지가 출력되면 Gmail이 연결된 것입니다.

```bash
co gmail read 1 --listing 4f2a9c0e8b7d4e61a3c5b2d9e0f1a7c3
```

## 6. 목록이 만료되었다면

목록은 15분 동안 유효합니다. 그 뒤에는 `read`가 목록을 쓸 수 없거나 만료되었다고 알려 줍니다. `co gmail inbox`를 다시 실행해 새 목록에서 행을 고르거나, 목록이 필요 없는 메시지의 전체 ID를 쓰세요. 이전 목록의 행 번호를 다시 쓰지 마세요.

```bash
co gmail inbox --unread
co gmail read <message-id>
```

## 7. 에이전트에게 요청하기

Claude Code나 Codex에 "오늘 온 읽지 않은 Gmail을 요약해 줘"처럼 요청하세요. 에이전트는 평소 쓰는 셸 도구로 `co gmail`을 실행하므로 원래의 명령 승인 설정이 그대로 적용됩니다.

## 8. 선택: 메일 보내기

보내기는 처음 읽어 보는 단계와 별개입니다. 초안을 만들어 살펴보고, 검토를 마친 뒤에만 보내세요. 초안, 검토, 발송의 전체 과정은 [co gmail 레퍼런스](/cli/gmail)에서 다룹니다.

```bash
co gmail draft create alice@example.com "Hello" "Thanks for today."
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## 자주 묻는 질문

### Outlook에서도 되나요?

네. `co auth microsoft`를 실행한 뒤 [Outlook 가이드](/guides/claude-code-outlook)를 따라 하세요.

### Gmail 자격 증명은 어디에 저장되나요?

기본적으로 내 컴퓨터의 전역 `~/.co/keys.env`에 저장됩니다. 프로젝트별로 분리하려면 명령 앞에 `--env-file /absolute/path/.env`를 붙이세요.

### 에이전트가 접근할 수 있는 범위를 제한할 수 있나요?

네. `co auth google --scopes`에 기본값인 Gmail, Calendar, Drive, YouTube 대신 제한된 스코프를 쉼표로 구분해 넘기세요.

### Google Calendar와 Drive에서도 되나요?

네. 같은 로그인으로 `co gcalendar`(일정과 Meet 링크)와 `co gdrive`(나열, 검색, 다운로드, 업로드)도 쓸 수 있습니다.

### Google Cloud 프로젝트나 OAuth 클라이언트가 필요한가요?

아니요. 동의 절차는 OpenOnion의 Google 앱으로 진행되므로 직접 클라우드 프로젝트나 동의 화면을 만들거나 검증 심사를 받을 필요가 없습니다.

### Gmail의 MCP 서버나 커넥터와 무엇이 다른가요?

MCP 서버나 커넥터는 클라이언트마다 설정합니다. `co gmail`은 셸이 있는 에이전트라면 무엇이든 실행할 수 있는 명령어 하나입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Gmail용 스킬이 있나요?

네, `co-google`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co gmail`을 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [Claude Code·Codex로 매일 이메일 요약 받기](/guides/daily-email-summary-claude-code)
- [Gmail CLI](/cli/gmail)
- [AI 에이전트 Gmail·Outlook 연동](/guides/ai-agent-gmail)

2026-09-26 업데이트. 명령어는 ConnectOnion 1.8.8에서 확인했습니다.
