---
title: "co ai: CLI 코딩 에이전트와 단발성 명령 실행 | ConnectOnion"
description: "ConnectOnion 코딩 에이전트를 O Chat에서 쓰거나 명령 한 번으로 실행하세요. ConnectOnion에서 co ai를 사용하는 방법을 Python 예제와 설정 안내로 설명합니다."
heading: "co ai"
lead: "ConnectOnion 코딩 에이전트를 O Chat에서 쓰거나 명령 한 번으로 실행하세요."
source: "8033831c18d6"
anchors: ["web-chat-over-oip","one-shot-mode","native-coding-adapters"]
---

## OIP를 통한 웹 채팅

```bash
co ai
```

```text
Starting AI coding agent...
Open https://chat.openonion.ai/0x...
```

Host는 인증된 `/ws` 연결에서 OIP 0.1을 제공합니다. 온보딩, 재연결, 승인, 권한 프로필, 계획, 제공자 카드는 React 클라이언트가 담당합니다.

새로 설치하면 비공개 소유자 초대가 하나 만들어집니다. 시작 로그에는 절대 출력되지 않으므로, 필요할 때 `co keys --reveal`로 직접 확인하세요.

## 단발성 모드

```bash
co ai "Fix the failing tests" --json
```

```text
{"session_id":"...","result":"...","error":null}
```

같은 프로젝트 대화를 이어 가려면 반환된 세션 ID를 `--resume`에 넘기세요.

## 네이티브 코딩 어댑터

Codex와 Claude Code는 백엔드의 네이티브 제공자 어댑터로 실행됩니다. 제공자 인증과 세션 동작 방식은 설치된 각 CLI가 그대로 유지하고, 정규화된 활동 내역은 하나의 OIP 브라우저 연결로 스트리밍됩니다.

Codex를 실행, 사용, 시작하거나 열어 달라고 명시적으로 요청하면 `codex()`가 호출됩니다. 셸 명령이나 백그라운드 명령이 이 경로를 몰래 대신할 수는 없습니다. Codex를 직접 실행하려는 시도는 승인 단계나 프로세스 생성 이전에 거부됩니다. 작업을 지정하지 않으면 어댑터는 모델 턴을 임의로 만들지 않고 제공자 스레드와 Work Room만 엽니다.
