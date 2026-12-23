---
title: "WebSocket 세션 재연결 | ConnectOnion"
description: "WebSocket 연결은 끊겨도 에이전트는 계속 실행됩니다. 재연결이 어떻게 동작하는지 설명합니다. ConnectOnion에서 세션 재연결을 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "세션 재연결"
lead: "WebSocket 연결은 끊겨도 에이전트는 계속 실행됩니다. 재연결이 어떻게 동작하는지 설명합니다."
source: "35e950ba6b29"
anchors: ["architecture","session-lifecycle","reconnection-flow","io-queue-bridge","keep-alive","session-cleanup","recovery-without-reconnect","session-merge","server-console-output","key-files"]
---

**핵심:** 에이전트 스레드와 IO 큐는 WebSocket이 끊겨도 살아 있습니다. 클라이언트가 다시 연결하면 같은 큐가 새 연결에 다시 붙습니다. 에이전트는 차이를 전혀 알아채지 못합니다.

## 아키텍처

두 계층이 세션을 유지합니다.

2계층 세션 저장소

```
┌─────────────────────────────────────┐
│ In-Memory (ActiveSessionRegistry)   │
│ Running agents, IO queues, threads  │
│ Cleaned after 10min idle            │
└──────────────┬──────────────────────┘
               │ save on completion
┌──────────────▼──────────────────────┐
│ Disk (.co/session_results.jsonl)    │
│ Final results for polling recovery  │
│ Expires after 24h                   │
└─────────────────────────────────────┘
```

메모리

에이전트 스레드와 IO 큐를 살려 두어, 다시 연결한 클라이언트가 실행 도중부터 이어 갈 수 있게 합니다.

디스크(JSONL)

최종 결과를 저장해, 다시 연결하지 않는 클라이언트도 나중에 폴링으로 조회할 수 있게 합니다.

## 세션 라이프사이클

상태 전환

```
register()
    │
    ▼
 RUNNING ──────────────────────► COMPLETED
    │            agent finishes       │
    │                                 │
    ▼ client disconnects              │ 10min idle
 SUSPENDED                           ▼
    │                              REMOVED
    │ client reconnects
    ▼
 RUNNING (same IO queues)
```

| 전환 | 계기 | 일어나는 일 |
| --- | --- | --- |
| → RUNNING | register() | 에이전트 스레드 시작, IO 큐 생성 |
| → SUSPENDED | 클라이언트 WebSocket이 끊김 | 에이전트는 계속 실행되고 큐가 이벤트를 버퍼에 저장 |
| → RUNNING | 클라이언트가 다시 연결(같은 session_id) | 같은 IO 큐가 새 WebSocket에 다시 연결됨 |
| → COMPLETED | 에이전트가 완료 | 결과를 JSONL에 저장, 세션은 메모리에 유지 |
| → REMOVED | 10분간 유휴(클라이언트 핑 없음) | 메모리에서 해제 |

## 재연결 흐름

타임라인: 연결 → 연결 끊김 → 재연결 → 완료

```
Time   Client              WebSocket Handler    Agent Thread
────   ──────              ─────────────────    ────────────
T+0    INPUT ─────────────► accept
                            register()
                            spawn thread ───────► agent.input() starts

T+5                        ◄─────────────────── io.send(thinking)
       ◄── thinking ────────

T+15                       ◄─────────────────── io.send(approval_needed)
       ◄── approval_needed─                     io.receive() BLOCKS
                                                 waiting for response...

T+20   ✕ DISCONNECT         (status stays running)
                            (queues stay alive)   (still blocked)

T+25   RECONNECT ──────────► registry.get() → FOUND
                             drain queued events
       ◄── queued events ───
                             update_ping()
                             pump same IO queues
       approve ────────────► io._incoming.put() ► io.receive() unblocks
                                                   agent continues...

T+35                        ◄─────────────────── agent finishes
                             mark_completed()
                             save to JSONL
       ◄── OUTPUT ──────────
```

**무슨 일이 있었나요?** T+15에 에이전트가 승인을 요청하고 대기하며 멈췄습니다. T+20에 클라이언트 연결이 끊겼습니다. 에이전트는 멈춘 상태를 유지했고 이벤트는 버퍼에 쌓였습니다. T+25에 클라이언트가 다시 연결해 쌓인 이벤트를 받고 승인을 보냈습니다. 에이전트는 다시 움직여 정상적으로 완료했습니다.

## IO 큐 브리지

에이전트는 동기 스레드에서 실행됩니다. WebSocket 핸들러는 비동기입니다. 스레드 안전한 큐 두 개가 이 둘을 이어 줍니다.

WebSocketIO: 비동기/동기 브리지

```
┌───────────────────┐          ┌───────────────────┐
│  Agent Thread      │          │  WebSocket Handler │
│  (sync Python)     │          │  (async ASGI)      │
│                    │          │                    │
│  io.send(event) ──►│─outgoing─│►── ws.send(event)  │
│                    │  queue   │                    │
│  io.receive()  ◄──│─incoming─│◄── ws.receive()    │
│  (blocks)          │  queue   │                    │
└───────────────────┘          └───────────────────┘
```

연결이 끊길 때

`io.close()`는 `_closed = True`로 설정하고 수신 큐에 종료 신호(sentinel)를 넣어, 대기 중인 `receive()`를 풀어 줍니다. 닫힌 뒤에는 `io.send()`가 이벤트를 아무 알림 없이 버립니다.

다시 연결할 때

**같은 io 객체**를 다시 씁니다. 새 WebSocket 핸들러가 같은 큐를 처리합니다. **주의:** 에이전트가 다시 보내려면 IO를 다시 열어야 합니다(`_closed = False`).

## 연결 유지

서버는 30초마다 PING을 보냅니다. 클라이언트는 PONG으로 응답합니다. 메시지가 올 때마다 레지스트리의 `last_ping`이 갱신됩니다.

PING/PONG 하트비트

```
Client                    Server
  │                         │
  │◄──── PING ──────────────│  every 30s
  │───── PONG ─────────────►│  update last_ping
  │                         │
  │◄──── PING ──────────────│
  │───── PONG ─────────────►│  update last_ping
  │                         │
  │  ✕ disconnect            │
  │                         │  last_ping freezes
  │                         │  idle timer starts
  │                         │  ...
  │                         │  10min idle → cleanup
```

## 세션 정리

상태에 따라 기준이 두 가지입니다.

정리 규칙

```
  status == 'connected'  AND idle > 10min   ─┐
  status == 'running'    AND idle > 1hr     ─┤
                                              ▼
                                   ┌────────────────┐
                                   │ REMOVE from    │
                                   │ registry       │
                                   │ (memory freed) │
                                   └────────────────┘
```

실제로 실행 중인 세션은 연결만 된 채 유휴 상태인 세션보다 유예 시간이 훨씬 깁니다.

- **예외가 없습니다.** connected only도 같은 규칙을 따릅니다.
- **결과는 이미 디스크에 있습니다.** JSONL 저장소에 최종 결과가 있습니다.
- **클라이언트는 계속 폴링할 수 있습니다.** GET /sessions/{id}가 24시간 동안 동작합니다.
- **백그라운드 작업입니다.** 60초마다 실행되어 만료된 세션을 정리합니다.

## 재연결하지 않고 복구하기

클라이언트가 끝내 돌아오지 않는다면:

연결이 끊긴 뒤 폴링으로 복구하기

```
Client gone                 Server
                              │
                              │  agent finishes
                              │  save result to .co/session_results.jsonl
                              │  mark_completed()
                              │
                              │  ... 10min idle ...
                              │
                              │  cleanup_expired() → removed from memory
                              │
                              │  (result still on disk for 24h)
                              │
Client returns (hours later)  │
  │                           │
  │── GET /sessions/{id} ────►│  read from JSONL
  │◄── result ────────────────│
```

데이터는 사라지지 않습니다. JSONL 파일이 영구 기록입니다.

## 세션 병합

클라이언트가 다시 연결했는데 양쪽 모두 세션 상태가 있으면, `merge_sessions()`가 반복 횟수(LLM을 호출할 때마다 증가)를 기준으로 충돌을 해결합니다.

반복 횟수 기반 충돌 해결

```
Client (stale)              Server (continued)
iteration: 5                iteration: 10
    │                           │
    └───────────┬───────────────┘
                │ merge_sessions()
                ▼
          server wins (higher iteration)
          → use server session state
```

| 상황 | 해결 |
| --- | --- |
| 서버가 계속 진행함(반복 10 대 5) | 서버 쪽 채택 |
| 클라이언트가 더 최신(반복 8 대 3) | 클라이언트 쪽 채택 |
| 동점(같은 반복) | 타임스탬프가 더 큰 쪽 채택 |

## 서버 콘솔 출력

WebSocket 핸들러는 서버 콘솔에 구조화된 상태 줄을 출력합니다. 빠르게 훑어볼 수 있도록 일상적인 메시지는 짧게, 데이터 흐름 이벤트는 들여쓴 하위 줄로 표시합니다.

연결 라이프사이클

```
⚡ ws+ 127.0.0.1 (0 active)        # new WebSocket, show session count
✓ CONNECT identity=0x2f3d... session=aad5... status=new
✓ INPUT identity=0x2f3d... session=aad5... prompt=hello world...
⚡ ws- (1 active)                    # disconnect, remaining sessions
```

데이터 흐름 표시: 클라이언트 데이터가 쓰일 때

```
✓ CONNECT identity=0x2f3d... session=aad5... status=connected
  ↑ client session: 4 messages       # client sent history
  ↕ merged sessions (server newer)   # server had newer data

✓ CONNECT identity=0x2f3d... session=aad5... status=running
  ↻ reattaching to running agent     # reconnecting mid-execution

✓ INPUT identity=0x2f3d... session=aad5... prompt=analyze this...
  ↑ 2 images, 1 files                # client sent attachments
```

출력하지 않는 것

CONNECT, INPUT, SESSION_STATUS, PONG은 자체 상태 줄이 따로 있습니다.

계속 기록하는 것

ADMIN_*, ONBOARD_SUBMIT, 예상하지 못한 유형은 `← WS recv:`를 출력합니다.

## 주요 파일

| 파일 | 역할 |
| --- | --- |
| network/host/session/active.py | ActiveSessionRegistry: 메모리에서 세션 추적 |
| network/io/websocket.py | WebSocketIO: 비동기/동기 사이의 큐 브리지 |
| network/host/session/storage.py | SessionStorage: JSONL 영구 저장 |
| network/host/session/merge.py | 세션 병합 충돌 해결 |
| network/asgi/websocket.py | WebSocket 핸들러: 재연결 조율 |
