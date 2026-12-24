---
title: "AI 에이전트 전용 이메일 주소 만들기 | ConnectOnion"
description: "co init을 실행하면 DNS 레코드나 이메일 서비스 없이 AI 에이전트에 0x…@mail.openonion.ai 메일함이 생깁니다. co email send로 보내고 co email inbox로 읽고, 읽기 쉬운 이름도 등록할 수 있습니다."
heading: "AI 에이전트에 전용 이메일 주소를 만들어 주는 방법"
lead: "co init을 실행하면 DNS 레코드나 이메일 서비스 없이 AI 에이전트에 0x…@mail.openonion.ai 메일함이 생깁니다. co email send로 보내고 co email inbox로 읽고, 읽기 쉬운 이름도 등록할 수 있습니다."
source: "4411b8e87c36"
anchors: ["create-the-agent39s-identity","find-its-address","send-an-email","read-what-arrives","claim-a-readable-name-optional","faq","do-i-need-to-set-up-dns-or-an-email-provider","can-people-reply-to-the-agent","can-another-account-use-the-same-address","how-is-this-different-from-connecting-gmail","related"]
---

`co init`을 실행하세요. 에이전트에 키 쌍, 0x 주소, 그리고 `0x…@mail.openonion.ai` 메일함이 생깁니다. 메일함은 OpenOnion이 호스팅하므로 이메일 서비스 계정이나 DNS 레코드가 필요 없습니다. 에이전트는 `co email send`로 보내고 `co email inbox`로 읽습니다. 읽기 쉬운 주소가 필요하면 `co email name <name> --buy`로 크레딧을 써서 `name@openonion.ai`를 등록하세요.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 에이전트의 ID 만들기

`co init`은 키 쌍을 생성하고 로그인합니다. 로그인하면 메일함이 활성화됩니다.

```bash
pip install connectonion
co init
```

## 2. 주소 확인하기

`co status`는 에이전트 주소, 이메일 주소, 크레딧 잔액을 보여 줍니다.

```bash
co status
# │ Email: 0xcbef…@mail.openonion.ai
```

## 3. 이메일 보내기

수신자, 제목, 본문 순서입니다.

```bash
co email send alice@example.com "Hello" "Sent by my agent."
```

## 4. 받은 메일 읽기

`--mark-read`를 붙이지 않으면 읽어도 읽음으로 표시되지 않습니다.

```bash
co email inbox --unread
co email read 42
```

## 5. 읽기 쉬운 이름 등록하기(선택)

이름을 쓸 수 있는지와 가격을 확인한 뒤 등록하세요. 비용은 OpenOnion 크레딧에서 차감됩니다.

```bash
co email name support
co email name support --buy
```

## 자주 묻는 질문

### DNS나 이메일 서비스를 설정해야 하나요?

아니요. 메일함은 OpenOnion이 호스팅하는 서비스이므로 SPF, DKIM, MX 레코드도, SendGrid나 Resend 계정도 필요 없습니다.

### 사람들이 에이전트에게 답장할 수 있나요?

네. 답장은 에이전트의 받은편지함에 도착합니다. `co email inbox`가 목록을 보여 주고 `co email read`가 본문을 보여 줍니다.

### 다른 계정이 같은 주소를 쓸 수 있나요?

네. `co email share`를 쓰면 주소를 옮기지 않고도 다른 계정이 내 주소 중 하나로 메일을 보내거나 읽게 할 수 있고, `co email unshare`로 권한을 회수합니다.

### Gmail 연결과는 무엇이 다른가요?

이 주소는 에이전트 자신의 주소입니다. `co auth google`로 Gmail을 연결하면 에이전트가 내 메일함에서 일하게 됩니다.

## 관련 문서

- [co email 레퍼런스](/cli/email)
- [AI 에이전트 Gmail·Outlook 연동](/guides/ai-agent-gmail)

2026-09-26 업데이트. 명령어는 ConnectOnion 1.8.8에서 확인했습니다.
