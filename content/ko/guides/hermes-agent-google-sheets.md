---
title: "Hermes Agent에서 Google Sheets 연결하기 | ConnectOnion"
description: "먼저 Hermes Agent에 주문표를 읽어 달라고 하세요. 1.9.9 미리보기 버전의 co gsheet로 대기 중인 주문을 찾고 수정 전에 행 번호를 확인하세요."
heading: "Hermes Agent에서 Google Sheets 연결하기"
lead: "먼저 Hermes Agent에 주문표를 읽어 달라고 하세요. 1.9.9 미리보기 버전의 co gsheet로 대기 중인 주문을 찾고 수정 전에 행 번호를 확인하세요."
source: "c5593c4cba97"
anchors: ["sign-in-once","read-pending-orders","try-this-request-in-hermes-agent","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Hermes Agent에 정기 집계를 맡길 때 조회 실패를 주문 없음으로 오해하지 않도록 오류를 보고해 달라고 하세요.

## 1. Google에 로그인하기

에이전트가 쓰는 터미널에서 아래 명령을 실행하고 브라우저에서 승인하세요. 기본 권한은 Gmail, 캘린더, 드라이브, YouTube에 적용됩니다. 스프레드시트는 드라이브 로그인을 공유하며 1.9.9 미리보기 버전이 필요합니다.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 2. 대기 중인 주문 읽기

주문표 사본의 이름을 `Orders`로 지정하고 첫 행에 `order`와 `status`를 넣으세요. Hermes Agent에 아래 조회만 요청하세요. JSON의 `_row`는 원래 행 번호입니다.

```bash
co gsheet read "Orders" --where status=pending
```

## 3. Hermes Agent에 보낼 요청 예시

대기 중인 주문을 수정 없이 요약해 줘. 예약 실행할 때도 조회만 하고 오류가 나면 중단해 줘.

## 자주 묻는 질문

### 스프레드시트에 다시 로그인해야 하나요?

ConnectOnion에서는 `co auth google`을 실행하고 브라우저에서 승인하세요. `co gdrive`와 같은 로그인을 사용합니다.

### 어떤 명령이 시트를 변경하나요?

`append`와 `update`는 미리보기 없이 즉시 저장합니다. 승인 전에 주문 번호와 `_row`를 다시 확인하세요.

## 관련 문서

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Sheets CLI](/cli/gsheet)
- [Hermes Agent × Google Drive](/guides/hermes-agent-google-drive)
- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
