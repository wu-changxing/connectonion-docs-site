---
title: "AI 에이전트에 로그인된 브라우저 연결하기 | ConnectOnion"
description: "co browser는 명령 사이에도 실제 Chrome 하나를 계속 열어 둡니다. 2FA를 포함해 한 번만 직접 로그인하면 이후의 모든 명령과 따옴표로 넘긴 co browser 작업이 그 세션에서 실행됩니다. Playwright 스크립트는 필요 없습니다."
heading: "AI 에이전트에 로그인된 실제 브라우저를 연결하는 방법"
lead: "co browser는 명령 사이에도 실제 Chrome 하나를 계속 열어 둡니다. 2FA를 포함해 한 번만 직접 로그인하면 이후의 모든 명령과 따옴표로 넘긴 co browser 작업이 그 세션에서 실행됩니다. Playwright 스크립트는 필요 없습니다."
source: "e38d02f78eac"
anchors: ["open-a-page","log-in-by-hand","read-and-act","hand-over-a-whole-task","share-it-between-agents","faq","which-browser-does-it-use","does-the-login-survive-between-commands","can-claude-code-or-codex-drive-it","can-i-export-the-login","related"]
---

`co browser`를 쓰세요. 명령 사이에도 실제 브라우저 하나를 계속 열어 두며, 기본적으로 시스템에 설치된 Chrome과 유지되는 프로필을 사용합니다. 2FA를 포함해 사이트에 한 번만 직접 로그인하면 이후의 모든 명령이 로그인된 세션에서 실행됩니다. `co browser go_to`, `co browser get_text`, `co browser take_screenshot`을 쓰거나, `co browser "…"`로 작업 전체를 AI 에이전트에 맡길 수 있습니다. Playwright 스크립트를 작성할 필요가 없습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 페이지 열기

첫 명령이 브라우저를 시작합니다. 기본적으로 창이 보이며, 스크립트에서는 `--headless`를 붙이세요.

```bash
pip install connectonion
co browser go_to https://example.com
```

## 2. 직접 로그인하기

비밀번호와 2FA 코드는 창에 직접 입력하세요. 프로필이 유지되므로 이후 명령에서도 로그인이 유효합니다.

## 3. 읽고 조작하기

`co browser help`는 클릭, 입력, 추출, 스크린샷, 업로드, 네트워크, 쿠키 등 40개가 넘는 기능을 나열합니다.

```bash
co browser get_text
co browser click "the Export button"
co browser take_screenshot page.png
```

## 4. 작업 전체 맡기기

지시를 따옴표로 넘기면 ConnectOnion의 브라우저 에이전트가 같은 브라우저에서 이어서 작업합니다. 비용은 OpenOnion 계정에 청구됩니다.

```bash
co browser "export every overdue row to arrears.csv"
```

## 5. 여러 에이전트가 함께 쓰기

에이전트마다 자기 탭을 열고 모든 명령에 `-t`를 넘깁니다. 그러면 여러 에이전트가 충돌 없이 브라우저 하나를 함께 쓸 수 있습니다.

```bash
co browser tab open research --who claude --for "pricing research"
co browser -t research go_to https://example.com
co browser tab ls
```

## 자주 묻는 질문

### 어떤 브라우저를 사용하나요?

기본적으로 Patchright를 통해 시스템 Chrome을 무료로 사용합니다. `--engine wtf`로 유료 엔진을 선택할 수도 있습니다.

### 명령 사이에 로그인이 유지되나요?

네. 데몬이 브라우저를 관리하고 프로필이 유지되므로 쿠키와 로그인이 이후 명령으로 이어집니다.

### Claude Code나 Codex가 조작할 수 있나요?

네. `co skills link`가 co-browser 스킬을 둘 다에 링크하며, 각각 자기 셸에서 `co browser`를 실행합니다.

### 로그인을 내보낼 수 있나요?

네. `co browser save_state <path>`는 다른 곳에서도 쓸 수 있는 Playwright storage_state JSON을 저장하고, `co browser cookies save`는 현재 사이트의 쿠키를 저장합니다.

## 관련 문서

- [co browser 레퍼런스](/cli/browser-command)
- [co proxy(내 네트워크 사용)](/cli/proxy)

2026-09-26 업데이트. 명령어는 ConnectOnion 1.8.8에서 확인했습니다.
