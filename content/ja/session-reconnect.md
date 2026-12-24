---
title: "WebSocket 切断後のセッション再接続の仕組み | ConnectOnion"
description: "WebSocket の接続は切れても、エージェントは動き続けます。再接続の仕組みを説明します。ConnectOnion でのセッションの再接続を、Python の例と設定方法とあわせて紹介します。"
heading: "セッションの再接続"
lead: "WebSocket の接続は切れても、エージェントは動き続けます。再接続の仕組みを説明します。"
source: "35e950ba6b29"
anchors: ["architecture","session-lifecycle","reconnection-flow","io-queue-bridge","keep-alive","session-cleanup","recovery-without-reconnect","session-merge","server-console-output","key-files"]
---

**重要なポイント：** エージェントのスレッドと IO キューは、WebSocket が切れても残ります。クライアントが再接続すると、同じキューが新しい接続につなぎ直されます。エージェントは違いに気付きません。

## アーキテクチャ

セッションの維持は 2 つの層が担います。

2 層のセッション保存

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

メモリ内

エージェントのスレッドと IO キューを維持し、再接続したクライアントが実行の途中から再開できるようにします。

ディスク（JSONL）

最終結果を保存し、再接続しなかったクライアントがあとからポーリングで取得できるようにします。

## セッションのライフサイクル

状態の遷移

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

| 遷移 | きっかけ | 起きること |
| --- | --- | --- |
| → RUNNING | register() | エージェントのスレッドが起動し、IO キューが作られる |
| → SUSPENDED | クライアントの WebSocket が切れる | エージェントは動き続け、キューがイベントをためる |
| → RUNNING | クライアントが再接続（同じ session_id） | 同じ IO キューが新しい WebSocket につなぎ直される |
| → COMPLETED | エージェントが完了 | 結果が JSONL に保存され、セッションはメモリに残る |
| → REMOVED | 10 分間アイドル（クライアントの ping なし） | メモリから解放される |

## 再接続の流れ

タイムライン：接続 → 切断 → 再接続 → 完了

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

**何が起きたのか：** T+15 にエージェントが承認を求め、待機に入りました。T+20 にクライアントが切断されましたが、エージェントは待機したままで、イベントはバッファにたまりました。T+25 にクライアントが再接続し、たまっていたイベントを受け取って承認を送りました。エージェントは待機を抜け、正常に完了しました。

## IO キューのブリッジ

エージェントは同期スレッドで動き、WebSocket のハンドラーは非同期です。この 2 つを、スレッドセーフな 2 つのキューがつなぎます。

WebSocketIO：非同期と同期のブリッジ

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

切断時

`io.close()` は `_closed = True` を設定し、受信キューに番兵を入れて、待機中の `receive()` のブロックを解きます。クローズ後の `io.send()` は、イベントを黙って破棄します。

再接続時

**同じ io オブジェクト**を使い回します。新しい WebSocket のハンドラーが、同じキューを処理します。**注意：** エージェントが再び送信するには、IO を開き直す（`_closed = False`）必要があります。

## キープアライブ

サーバーは 30 秒ごとに PING を送り、クライアントは PONG を返します。メッセージのたびに、レジストリの `last_ping` が更新されます。

PING/PONG のハートビート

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

## セッションの後片付け

しきい値は、状態に応じて 2 種類あります。

後片付けのルール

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

実際に動いているセッションには、接続しているだけでアイドルのセッションよりも、ずっと長い猶予があります。

- **特別扱いはなし。** 接続しているだけの場合も、同じルールです。
- **結果はすでにディスクにある。** 最終結果は JSONL に保存されています。
- **クライアントはポーリングもできる。** GET /sessions/{id} は 24 時間使えます。
- **バックグラウンドジョブ。** 60 秒ごとに動き、期限切れのセッションを片付けます。

## 再接続せずに結果を取り戻す

クライアントが戻ってこなかった場合：

切断後のポーリングによる復旧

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

データは失われません。JSONL ファイルが永続的な記録です。

## セッションのマージ

クライアントが再接続し、両方がセッションの状態を持っている場合は、`merge_sessions()` がイテレーション数（LLM の呼び出しごとに増える）を使って競合を解決します。

イテレーションにもとづく競合の解決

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

| 状況 | 解決方法 |
| --- | --- |
| サーバーが先に進んだ（イテレーション 10 対 5） | サーバーを採用 |
| クライアントのほうが新しい（イテレーション 8 対 3） | クライアントを採用 |
| 同点（イテレーションが同じ） | タイムスタンプの大きいほうを採用 |

## サーバーのコンソール出力

WebSocket のハンドラーは、整形した状態の行をサーバーのコンソールに出力します。ひと目で追えるように、定型のメッセージは短く、データの流れに関するイベントは字下げした行で表示します。

接続のライフサイクル

```
⚡ ws+ 127.0.0.1 (0 active)        # new WebSocket, show session count
✓ CONNECT identity=0x2f3d... session=aad5... status=new
✓ INPUT identity=0x2f3d... session=aad5... prompt=hello world...
⚡ ws- (1 active)                    # disconnect, remaining sessions
```

データの流れの可視化：クライアントのデータが使われるとき

```
✓ CONNECT identity=0x2f3d... session=aad5... status=connected
  ↑ client session: 4 messages       # client sent history
  ↕ merged sessions (server newer)   # server had newer data

✓ CONNECT identity=0x2f3d... session=aad5... status=running
  ↻ reattaching to running agent     # reconnecting mid-execution

✓ INPUT identity=0x2f3d... session=aad5... prompt=analyze this...
  ↑ 2 images, 1 files                # client sent attachments
```

表示しないもの

CONNECT、INPUT、SESSION_STATUS、PONG には、それぞれ専用の状態の行があります。

引き続き記録するもの

ADMIN_*、ONBOARD_SUBMIT、想定外の種類は、`← WS recv:` と表示されます。

## 主なファイル

| ファイル | 役割 |
| --- | --- |
| network/host/session/active.py | ActiveSessionRegistry：メモリ内のセッションの追跡 |
| network/io/websocket.py | WebSocketIO：非同期と同期をつなぐキューのブリッジ |
| network/host/session/storage.py | SessionStorage：JSONL への永続化 |
| network/host/session/merge.py | セッションのマージ時の競合解決 |
| network/asgi/websocket.py | WebSocket のハンドラー：再接続の全体を制御 |
