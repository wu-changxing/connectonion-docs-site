---
title: "에이전트 결과를 WebSocket UI로 스트리밍 | ConnectOnion"
description: "에이전트의 완료 요약을 WebSocket UI 클라이언트로 스트리밍합니다. host()와 함께 써서 웹 채팅 인터페이스를 실시간으로 업데이트하세요."
heading: "ui_stream"
lead: "에이전트의 완료 요약을 WebSocket UI 클라이언트로 스트리밍합니다. host()와 함께 써서 웹 채팅 인터페이스를 실시간으로 업데이트하세요."
source: "c76d86fea857"
anchors: ["quick-start","completion-event-payload","other-streaming-events","events-used"]
---

에이전트가 턴을 끝내면 WebSocket 클라이언트로 완료 이벤트를 보냅니다. 사용한 도구, LLM 호출 횟수, 총 반복 횟수가 담깁니다.

## 빠른 시작

```python
from connectonion import Agent, host
from connectonion.useful_plugins import ui_stream

agent = Agent("assistant", plugins=[ui_stream])
host(agent, port=8000)  # WebSocket clients receive completion events
```

## 완료 이벤트 페이로드

각 턴이 끝날 때 WebSocket 클라이언트로 보냅니다.

```json
{
  "type": "complete",
  "tools_used": ["read_file", "edit", "bash"],
  "llm_calls": 3,
  "iterations": 3
}
```

## 다른 스트리밍 이벤트

개별 이벤트는 각 소스에서 직접 내보냅니다. `ui_stream`은 마지막 요약만 추가합니다.

| 이벤트 유형 | 내보내는 곳 | 시점 |
| --- | --- | --- |
| thinking | agent.py | 각 LLM 호출 전 |
| tool_result | tool_executor.py | 각 도구 호출 후 |
| assistant | agent.py | 에이전트가 응답할 때 |
| complete | ui_stream 플러그인 | 턴이 끝날 때 |

WebSocket 연결 없이 에이전트를 로컬에서 실행하면 아무 일도 하지 않습니다(`if not agent.io: return`).

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `on_complete` | stream_complete | 완료 요약을 WebSocket으로 전송 |
