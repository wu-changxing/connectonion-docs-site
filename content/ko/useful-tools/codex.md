---
title: "Python 에이전트 OpenAI Codex CLI 연동 | ConnectOnion"
description: "Codex를 네이티브 app-server 프로토콜로 구동하세요. 세션 이어 하기, 단계별 실시간 스트리밍, 동작별 승인을 지원합니다."
heading: "codex"
lead: "OpenAI의 Codex CLI를 네이티브 app-server 프로토콜로 구동하세요. 세션 이어 하기, 단계별 실시간 스트리밍, 동작별 승인을 지원합니다."
source: "9f29f829d2b1"
anchors: ["installation","quick-start","why-app-server","api","native-route-and-work-room","return-value","resuming-a-session","approval-modes","sandbox-levels","frontend-contract"]
---

## 설치

`codex` CLI와 Codex 인증이 필요합니다.

```bash
npm install -g @openai/codex
codex login   # or your usual Codex auth flow
```

필요하면 `$CODEX_CMD`를 설정해 바이너리 경로나 명령을 바꾸세요.

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_tools import codex

agent = Agent("architect", tools=[codex])
agent.input("Ask Codex to fix the failing tests in ./myrepo")
```

## 왜 app-server인가요?

ConnectOnion은 Codex에 내장된 `app-server`(OpenAI의 네이티브 JSON-RPC 2.0 프로토콜)를 Python에서 직접 구동합니다. 자체 클라이언트가 어댑터 역할을 하므로 필요한 것은 `codex` 바이너리뿐이며, 외부 Node 어댑터는 필요 없습니다.

이 방식으로 세션과 이어 하기(`thread/start`, `thread/resume`), Codex 내부 단계의 실시간 스트리밍, **동작별 승인**을 쓸 수 있습니다. 서버는 민감한 단계마다 먼저 승인을 요청하며, 이는 `agent.io.request_approval`로 연결됩니다.

## API

```python
codex(
    prompt: str = "",                # Omit to open a thread without submitting a turn
    session_id: str = "",            # Thread id from a previous call, to resume it
    cwd: str = "",                   # Directory Codex works in (default: cwd)
    sandbox: str = "workspace-write",  # "read-only" | "workspace-write" | "danger-full-access"
    model: str = "",                 # Codex model override (e.g. "gpt-5-codex"); empty = default
    timeout: int = 600,              # Seconds before timeout
    approval: str = "manual",        # "manual" (ask via agent.io) or "auto" (approve automatically)
) -> str  # JSON envelope
```

물어볼 프런트엔드가 없으면 `manual` 승인은 요청을 상위로 넘기지 않고 모두 **거부**합니다.

프롬프트가 비어 있으면 어댑터는 네이티브 스레드를 초기화해 새로 만들거나 이어 받고, `opened: true`와 함께 세션 ID를 반환하며, `account/read`나 `turn/start`는 호출하지 않습니다. Codex는 첫 턴이 끝난 뒤에야 롤아웃을 저장하므로, 열기만 한 새 app-server는 크기가 제한되고 만료되는 레지스트리에 살아 있습니다. 덕분에 Work Room의 첫 메시지가 정확히 같은 세션 ID를 사용합니다.

## 네이티브 라우트와 Work Room

`co ai`에서 Codex를 실행, 사용, 시작, 열기, 질문하라고 명시적으로 요청하면 항상 이 어댑터로 연결됩니다. 셸 명령 체인, 명령 치환, 패키지 러너, 백그라운드 래퍼에 숨긴 Codex 실행 명령은 승인과 프로세스 생성 전에 거부합니다. Codex를 언급하기만 하는 검색이나 글은 막지 않습니다.

O Chat은 상위 실행을 바로 표시합니다. Open Work Room을 누르면 제공자와의 대화, 연관된 활동, 파일이 나옵니다. 승인, 중지, 실패, 완료, 재연결, 상위로 돌아가기는 모두 같은 인증된 OIP 세션을 사용합니다. Codex로 보내는 입력창은 이 과정 내내 계속 보입니다. 현재 상태에서 입력을 받을 수 없으면 Work Room을 읽기 전용 상태 페이지로 바꾸는 대신, 이유를 분명히 표시하며 입력창을 비활성화합니다.

## 반환값

JSON 문자열 엔벨로프(envelope):

```json
{
  "provider": "codex",
  "session_id": "<thread id>",
  "resumed": false,
  "last_message": "...",
  "usage": { /* token/cost info, if reported */ },
  "exit_code": 0
  // "error": "..." — present only when something went wrong
}
```

## 세션 이어 하기

```python
import json
from connectonion.useful_tools import codex

result = json.loads(codex("Start refactoring the auth module"))
session_id = result["session_id"]

# Later, continue the same Codex thread
result2 = json.loads(codex("Now add tests for it", session_id=session_id))
print(result2["resumed"])  # True
```

## 승인 모드

| 모드 | 동작 |
| --- | --- |
| manual | 기본값. `agent.io`를 통해 사람에게 물어보며 승인 카드로 표시됩니다. 연결된 프런트엔드가 없으면 요청을 상위로 넘기지 않고 거부합니다. |
| auto | 모든 요청을 자동으로 승인합니다. 사람이 개입하지 않습니다. |

## 샌드박스 수준

| 값 | 의미 |
| --- | --- |
| read-only | Codex가 코드베이스를 살펴볼 수 있지만 쓸 수는 없습니다 |
| workspace-write | 기본값. Codex가 작업 디렉터리 안의 파일을 편집할 수 있습니다 |
| danger-full-access | 샌드박스 제한이 없습니다. 주의해서 사용하세요 |

## 프런트엔드 규약

Codex의 내부 단계는 `@connectonion/react`에 포함된 연결 계층이 채팅 항목으로 바꾸는 것과 **같은 OIP 이벤트**로 스트리밍됩니다. 상위 `provider_invocation` 하나와 이에 연관된 `tool_call`, `tool_result` 활동입니다. 이전 클라이언트는 일반 도구 카드로 대신 표시합니다.
