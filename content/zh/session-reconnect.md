---
title: "会话重连：WebSocket 断线后继续 | ConnectOnion"
description: "WebSocket 连接会断，智能体继续运行。这里说明重连的原理，附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用会话重连。"
heading: "会话重连"
lead: "WebSocket 连接会断，智能体继续运行。这里说明重连是怎么实现的。"
source: "35e950ba6b29"
anchors: ["architecture","session-lifecycle","reconnection-flow","io-queue-bridge","keep-alive","session-cleanup","recovery-without-reconnect","session-merge","server-console-output","key-files"]
---

**关键点**：WebSocket 断开后，智能体线程和它的 IO 队列仍然存在。客户端重连时，同样的队列会重新接到新连接上。智能体完全感觉不到区别。

## 架构

由两层机制保证会话存活：

两层会话存储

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

内存

让智能体线程和 IO 队列保持存活，客户端重连后可以从执行中途继续。

磁盘（JSONL）

保存最终结果，这样一直没有重连的客户端以后也能轮询获取。

## 会话生命周期

状态转换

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

| 转换 | 触发条件 | 会发生什么 |
| --- | --- | --- |
| → RUNNING | register() | 启动智能体线程，创建 IO 队列 |
| → SUSPENDED | 客户端 WebSocket 断开 | 智能体继续运行，队列缓存事件 |
| → RUNNING | 客户端重连（相同的 session_id） | 同样的 IO 队列重新接到新的 WebSocket |
| → COMPLETED | 智能体完成 | 结果保存到 JSONL，会话留在内存里 |
| → REMOVED | 空闲 10 分钟（没有客户端 ping） | 从内存中释放 |

## 重连流程

时间线：连接 → 断开 → 重连 → 完成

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

**发生了什么**：智能体在 T+15 请求批准，并阻塞等待。客户端在 T+20 断开，智能体保持阻塞，事件被缓存。客户端在 T+25 重连，收到缓存的事件并发送批准。智能体解除阻塞，正常完成。

## IO 队列桥接

智能体在同步线程里运行，WebSocket 处理程序是异步的。两个线程安全的队列把它们连接起来：

WebSocketIO：异步/同步桥接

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

断开时

`io.close()` 会设置 `_closed = True`，并在传入队列里放一个哨兵值，让正在等待的 `receive()` 解除阻塞。关闭之后，`io.send()` 会静默丢弃事件。

重连时

重复使用**同一个 io 对象**，新的 WebSocket 处理程序继续处理同样的队列。**注意**：必须重新打开 IO（`_closed = False`），智能体才能再次发送。

## 保持连接

服务器每 30 秒发送一次 PING，客户端用 PONG 回应。每条消息都会更新注册表里的 `last_ping`。

PING/PONG 心跳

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

## 会话清理

根据状态使用两个不同的阈值：

清理规则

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

正在运行的会话，宽限期比只是连着但空闲的会话长得多。

- **没有特例**。仅连接的会话也是同一条规则。
- **结果已经在磁盘上**。JSONL 存储里有最终结果。
- **客户端仍可轮询**。GET /sessions/{id} 在 24 小时内可用。
- **后台任务**。每 60 秒运行一次，清理过期会话。

## 不重连也能找回结果

如果客户端一直没有回来：

断线后用轮询找回结果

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

数据不会丢失，JSONL 文件就是持久的记录。

## 会话合并

客户端重连时，如果两边都有会话状态，`merge_sessions()` 会根据迭代次数（每次调用 LLM 加一）解决冲突：

基于迭代次数的冲突解决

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

| 情况 | 处理结果 |
| --- | --- |
| 服务器继续运行过（迭代次数 10 对 5） | 以服务器为准 |
| 客户端更新（迭代次数 8 对 3） | 以客户端为准 |
| 平局（迭代次数相同） | 以时间戳更晚的为准 |

## 服务器控制台输出

WebSocket 处理程序会在服务器控制台打印结构化的状态行，方便快速浏览：常规消息很简短，数据流事件是缩进的子行。

连接生命周期

```
⚡ ws+ 127.0.0.1 (0 active)        # new WebSocket, show session count
✓ CONNECT identity=0x2f3d... session=aad5... status=new
✓ INPUT identity=0x2f3d... session=aad5... prompt=hello world...
⚡ ws- (1 active)                    # disconnect, remaining sessions
```

数据流可见性：什么时候使用了客户端数据

```
✓ CONNECT identity=0x2f3d... session=aad5... status=connected
  ↑ client session: 4 messages       # client sent history
  ↕ merged sessions (server newer)   # server had newer data

✓ CONNECT identity=0x2f3d... session=aad5... status=running
  ↻ reattaching to running agent     # reconnecting mid-execution

✓ INPUT identity=0x2f3d... session=aad5... prompt=analyze this...
  ↑ 2 images, 1 files                # client sent attachments
```

不显示

CONNECT、INPUT、SESSION_STATUS、PONG：它们有自己的状态行。

仍然记录

ADMIN_*、ONBOARD_SUBMIT 和意料之外的类型会打印 `← WS recv:`。

## 关键文件

| 文件 | 作用 |
| --- | --- |
| network/host/session/active.py | ActiveSessionRegistry：在内存中跟踪会话 |
| network/io/websocket.py | WebSocketIO：异步/同步之间的队列桥接 |
| network/host/session/storage.py | SessionStorage：JSONL 持久化 |
| network/host/session/merge.py | 会话合并时的冲突解决 |
| network/asgi/websocket.py | WebSocket 处理程序：协调重连 |
