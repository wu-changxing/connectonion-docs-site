---
title: "WorkBuddy WeChat 연동: Mac에서 채팅 기록 읽기 | ConnectOnion"
description: "위챗(WeChat)에서 일을 맡기려면 Claw를 쓰세요. Mac에서 내 채팅을 읽는 데 필요한 것, 계정에 미칠 위험, 승인한 채팅을 REM이 다루는 방식을 알아보세요."
heading: "WorkBuddy와 WeChat: 일 맡기기 또는 채팅 기록 읽기"
lead: "WeChat에서 일을 맡기려면 Claw를 쓰세요. Mac에서 내 채팅을 읽는 데 필요한 것, 계정에 미칠 위험, 승인한 채팅을 REM이 다루는 방식을 알아보세요."
source: "da2f235146a7"
anchors: ["scan-the-qr-code-to-assign-tasks","install-connectonion","check-access-in-your-local-terminal","consider-the-account-risk-before-capturing-missing-keys","check-the-group-and-message-range-yourself","ask-workbuddy-for-a-group-summary","rem-and-wechat","update-notes-on-demand","faq","why-is-wechat-missing-when-i-try-to-add-a-source","why-are-messages-from-my-phone-missing","related"]
---

**WeChat에서 일을 맡기려면** WorkBuddy 데스크톱의 Claw(微信助理)에서 QR 코드를 스캔하세요. 이 설정은 저희가 직접 해 보지 않았습니다. 이 채널은 내가 어시스턴트에게 보낸 메시지만 봅니다.

**기존 채팅을 읽으려면** 별도의 도구가 필요합니다. WorkBuddy에는 개인 WeChat 기록을 읽는 기본 기능이 없습니다. 서드파티 도구는 대부분 Windows용 MCP 도구나 스킬입니다. macOS에서는 WorkBuddy가 그 Mac에서 터미널 명령을 실행할 수 있다면 읽기 전용 `co wechat` CLI를 쓸 수 있습니다. 실제로 실행할 수 있는지는 테스트하지 않았습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. QR 코드를 스캔해 일 맡기기

WorkBuddy 데스크톱에서 왼쪽 아래의 아바타를 클릭하고, Claw 설정을 열고, WeChat 채널을 고르세요. WeChat으로 코드를 스캔하세요. [Tencent의 출시 튜토리얼](https://ithome.com/0/931/431.htm)은 iOS용 WeChat 8.0.70 이상이 필요하다고 명시했고, ClawBot 플러그인이 단계적으로 배포되고 있다고 했습니다. 일을 맡기기만 하려면 여기서 멈추세요.

## 2. ConnectOnion 설치하기

채팅 기록을 읽으려면 내 Mac에서 WeChat에 로그인하세요. `co wechat`은 터미널에서 Mac용 WeChat의 내 채팅을 읽습니다. 목록 보기, 읽기, 검색, 연락처 찾기를 할 수 있습니다. 읽기 전용입니다. 보내기, 답장, 삭제는 할 수 없고 macOS에서만 동작합니다. 이 Mac에 저장된 메시지만 읽을 수 있습니다. 에이전트가 읽은 텍스트는 모두 그 에이전트가 쓰는 모델로 전송됩니다. 공유할 권한이 있는 자료만 고르세요.

```bash
pip install connectonion
```

## 3. 로컬 터미널에서 접근 권한 확인하기

먼저 REM을 포함해 [co init이 설정하는 것](/cli/init)을 살펴보세요. 시스템 설정 → 개인정보 보호 및 보안 → 전체 디스크 접근 권한에서 터미널을 켜세요. `doctor`로 접근 권한과 저장된 키를 확인하세요.

```bash
co init
co skills link
co wechat doctor
```

## 4. 없는 키를 추출하기 전에 계정 위험 따져 보기

키 추출은 WeChat을 종료하고 다시 서명한 임시 사본을 실행합니다. Tencent는 이 방법을 지원하지 않으며, 약관에서 금지할 수도 있습니다. 먼저 [계정 위험에 관한 자세한 내용](/guides/claude-code-wechat)을 읽으세요. 위험을 감수하기로 했다면, 안내가 나올 때 휴대폰으로 그 사본에 로그인하세요. 휴대폰에서 기록을 옮긴 뒤에는 키를 다시 추출해야 할 수 있습니다.

```bash
co wechat key capture
```

## 5. 그룹과 메시지 범위를 직접 확인하기

명령을 한 번에 하나씩 실행하세요. 최근 채팅을 나열한 다음, 1을 그룹 번호로 바꿔 최근 메시지 50개를 읽으세요. 번호는 15분 동안 유효합니다. 마지막 명령은 모든 채팅에서 合同(계약)을 검색합니다. 그룹 하나 안에서만 보려면 건너뛰세요.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search 合同
```

## 6. WorkBuddy에게 그룹 요약 요청하기

WorkBuddy가 이 Mac에서 명령을 실행할 수 있다면 이렇게 요청해 보세요. “Contract Review에서 최근 메시지 50개만 읽어 줘. 합의된 수정 사항, 담당자, 마감일을 나열해 줘. 메시지 시각을 함께 적고, 빠진 정보는 미확인으로 표시해 줘.” 그렇지 않다면 출력을 직접 검토하고, 권한이 있고 민감한 내용을 가린 발췌문만 공유하세요.

## 7. REM과 WeChat

실험 기능인 [REM](https://rem.openonion.ai/zh/)(`co rem`)은 WeChat을 소스로 써서 연락처마다 페이지를 만듭니다. 밤에 또는 요청할 때 승인된 채팅을 읽고, 원본 메시지로 이어지는 참조와 함께 로컬 노트를 저장합니다. 내가 직접 골라 승인한 그룹만, 그리고 이 Mac에 동기화된 메시지만 포함합니다.

먼저 소스를 확인하세요. WeChat이 이미 승인되어 있다면 두 번째 명령으로 대기 중인 메시지의 메타데이터를 미리 보세요. 이 미리보기는 메시지 본문을 읽지 않고, 모델을 호출하지 않으며, 노트를 쓰지 않습니다.

```bash
co rem sources
co rem collect --source wechat --dry-run
```

## 8. 원할 때 노트 업데이트하기

권한을 검토한 뒤 하룻밤 분량의 작업을 실행하세요. WeChat 외에 승인된 다른 소스도 함께 처리하고, 설정된 모델을 호출하고, 노트를 저장합니다.

```bash
co rem catchup --nights 1
```

## 자주 묻는 질문

### 소스를 추가하려는데 왜 WeChat이 없나요?

REM 명령은 버전마다 다릅니다. 확인한 `co rem sources --help` 출력에는 WeChat이 나오지만 `co rem sources add --help`에는 빠져 있습니다. 설치된 버전에서 지원하는 소스와 승인 옵션을 확인하세요.

### 휴대폰의 메시지가 왜 없나요?

메시지가 Mac용 WeChat에 동기화되었는지 확인하세요. 기록을 옮긴 뒤에는 [WeChat CLI 레퍼런스](/cli/wechat)를 보고 키가 없는 새 데이터베이스가 있는지 확인하세요.

## 관련 문서

- [WeChat을 AI 에이전트에 연결하는 방법들](/guides/wechat-ai-agent)
- [Claude Code나 Codex로 WeChat 읽기](/guides/claude-code-wechat)
- [REM 명령어 레퍼런스](/cli/rem)

2026-12-23 업데이트. 명령어는 ConnectOnion 문서와 REM 도움말을 기준으로 확인했습니다. WorkBuddy로 QR 페어링이나 로컬 명령 실행을 테스트하지는 않았습니다.
