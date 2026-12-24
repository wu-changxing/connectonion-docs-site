---
title: "Google Workspace CLI 로그인 한 번으로 Gmail, 드라이브, 캘린더, 스프레드시트 사용하기 | ConnectOnion"
description: "co auth google 한 번으로 Gmail, 드라이브, 캘린더, 스프레드시트를 연결하세요. 에이전트에 권한을 주기 전에 gws 및 gwscli 설정과 비교해 보세요."
heading: "Google Workspace CLI 로그인 한 번으로 Gmail, 드라이브, 캘린더, 스프레드시트 사용하기"
lead: "co auth google 한 번으로 Gmail, 드라이브, 캘린더, 스프레드시트를 연결하세요. 에이전트에 권한을 주기 전에 gws 및 gwscli 설정과 비교해 보세요."
source: "d5f130e6af8f"
anchors: ["sign-in-once","commands-by-app","how-setup-compares-with-gws-and-gwscli","which-google-workspace-cli-is-best-for-you","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

ConnectOnion에서는 `co auth google`을 실행하고 브라우저에서 승인하세요. `co gdrive`와 같은 로그인을 사용합니다.

## 1. Google에 로그인하기

에이전트가 쓰는 터미널에서 아래 명령을 실행하고 브라우저에서 승인하세요. 기본 권한은 Gmail, 캘린더, 드라이브, YouTube에 적용됩니다. 스프레드시트는 드라이브 로그인을 공유하며 1.9.9 미리보기 버전이 필요합니다.

```bash
pip install --pre connectonion
co auth google
```

## 2. 앱별 명령어

| 앱 | 예시 | 에이전트 가이드 |
|---|---|---|
| [Gmail](/cli/gmail) | `co gmail` | [Claude Code × Gmail](/guides/claude-code-gmail) |
| [Google Drive](/cli/gdrive) | `co gdrive` | [Claude Code × Google Drive](/guides/claude-code-google-drive) |
| [Google Calendar](/cli/gcalendar) | `co gcalendar` | [Claude Code × Google Calendar](/guides/claude-code-google-calendar) |
| [Google Sheets](/cli/gsheet) | `co gsheet list` | [Claude Code × Google Sheets](/guides/claude-code-google-sheets) |

## 3. gws 및 gwscli 설정 비교

커뮤니티 버전 `gws`는 OAuth용 Google Cloud 프로젝트가 필요합니다. `gws auth setup`을 쓰려면 gcloud CLI가 필요합니다. 직접 설정할 경우 동의 화면과 OAuth 클라이언트를 구성하고 `client_secret.json`을 받은 뒤 자신을 테스트 사용자로 추가하세요.

공식 `gwscli`는 Google Cloud 프로젝트와 앱별 필수 프로젝트 서비스를 요구합니다.

## 4. 어떤 Google Workspace CLI를 선택할까요?

gws 대안을 찾을 때는 누가 Cloud 프로젝트를 만들 수 있는지, 설정 단계가 얼마나 되는지 확인하세요. 에이전트가 셸을 쓸 수 있는지, 저장 전에 대상 행을 검토할 수 있는지도 살펴보세요.

## 자주 묻는 질문

### 스프레드시트에 다시 로그인해야 하나요?

ConnectOnion에서는 `co auth google`을 실행하고 브라우저에서 승인하세요. `co gdrive`와 같은 로그인을 사용합니다.

### 어떤 명령이 시트를 변경하나요?

`append`와 `update`는 미리보기 없이 즉시 저장합니다. 승인 전에 주문 번호와 `_row`를 다시 확인하세요.

## 관련 문서

- [Codex × Google Sheets](/guides/codex-google-sheets)
- [Hermes Agent × Google Sheets](/guides/hermes-agent-google-sheets)
- [OpenCode × Google Sheets](/guides/opencode-google-sheets)
- [Grok Bot × Google Sheets](/guides/grok-bot-google-sheets)
