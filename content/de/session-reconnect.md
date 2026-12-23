---
title: "Sitzung nach WebSocket-Abbruch wieder verbinden | ConnectOnion"
description: "WebSocket-Verbindungen brechen ab. Agenten laufen weiter. So funktioniert das Wiederverbinden von Sitzungen in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "Sitzung wieder verbinden"
lead: "WebSocket-Verbindungen brechen ab. Agenten laufen weiter. So funktioniert das Wiederverbinden."
source: "35e950ba6b29"
anchors: ["architecture","session-lifecycle","reconnection-flow","io-queue-bridge","keep-alive","session-cleanup","recovery-without-reconnect","session-merge","server-console-output","key-files"]
---

**Der Kern der Sache:** Der Thread des Agenten und seine IO-Queues überleben den WebSocket. Wenn sich ein Client wieder verbindet, werden dieselben Queues an die neue Verbindung gehängt. Der Agent merkt davon nichts.

## Architektur

Zwei Ebenen sorgen dafür, dass eine Sitzung überlebt:

Speicherung der Sitzung auf zwei Ebenen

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

Im Arbeitsspeicher

Hält den Thread des Agenten und die IO-Queues am Leben, damit ein wieder verbundener Client mitten in der Ausführung weitermachen kann.

Auf der Festplatte (JSONL)

Speichert Endergebnisse, damit ein Client, der sich nie wieder verbindet, sie später abfragen kann.

## Lebenszyklus einer Sitzung

Zustandsübergänge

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

| Übergang | Auslöser | Was passiert |
| --- | --- | --- |
| → RUNNING | register() | Agent-Thread gestartet, IO-Queues erstellt |
| → SUSPENDED | WebSocket des Clients bricht ab | Agent läuft weiter, Queues puffern Events |
| → RUNNING | Client verbindet sich wieder (gleiche session_id) | Dieselben IO-Queues werden an den neuen WebSocket gehängt |
| → COMPLETED | Agent ist fertig | Ergebnis in JSONL gespeichert, Sitzung bleibt im Arbeitsspeicher |
| → REMOVED | 10 min inaktiv (kein Ping vom Client) | Aus dem Arbeitsspeicher entfernt |

## Ablauf beim Wiederverbinden

Zeitachse: verbinden → Abbruch → wieder verbinden → fertig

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

**Was passiert ist:** Bei T+15 bat der Agent um eine Freigabe und wartete blockiert. Bei T+20 brach die Verbindung des Clients ab. Der Agent blieb blockiert, Events wurden gepuffert. Bei T+25 verband sich der Client wieder, bekam die gepufferten Events und sendete die Freigabe. Der Agent lief weiter und wurde normal fertig.

## Brücke über IO-Queues

Der Agent läuft in einem synchronen Thread. Der WebSocket-Handler ist asynchron. Zwei thread-sichere Queues verbinden beide:

WebSocketIO: Brücke zwischen async und sync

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

Beim Abbruch

`io.close()` setzt `_closed = True` und legt ein Endesignal in die Eingangs-Queue. Damit kommt jedes wartende `receive()` frei. Nach dem Schließen verwirft `io.send()` Events stillschweigend.

Beim Wiederverbinden

**Dasselbe io-Objekt** wird wiederverwendet. Ein neuer WebSocket-Handler bedient dieselben Queues. **Achtung:** IO muss wieder geöffnet werden (`_closed = False`), damit der Agent wieder senden kann.

## Keep-Alive

Der Server sendet alle 30s ein PING. Der Client antwortet mit PONG. Jede Nachricht aktualisiert `last_ping` in der Registry.

Heartbeat mit PING/PONG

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

## Sitzungen aufräumen

Zwei verschiedene Schwellen, je nach Status:

Regel zum Aufräumen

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

Eine Sitzung, die gerade läuft, bekommt eine viel längere Schonfrist als eine, die nur verbunden, aber untätig ist.

- **Keine Sonderfälle.** Nur connected, dieselbe Regel.
- **Ergebnisse liegen schon auf der Festplatte.** Das Endergebnis steht im JSONL-Speicher.
- **Der Client kann weiterhin abfragen.** GET /sessions/{id} funktioniert 24 h lang.
- **Hintergrundjob.** Läuft alle 60s und räumt abgelaufene Sitzungen weg.

## Wiederherstellen ohne neue Verbindung

Wenn der Client nie zurückkommt:

Wiederherstellen durch Abfragen nach einem Abbruch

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

Keine Daten gehen verloren. Die JSONL-Datei ist der dauerhafte Nachweis.

## Sitzungen zusammenführen

Wenn sich ein Client wieder verbindet und beide Seiten einen Sitzungszustand haben, löst `merge_sessions()` den Konflikt anhand der Iterationszahl (sie steigt mit jedem LLM-Aufruf):

Konflikte anhand der Iterationen lösen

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

| Fall | Lösung |
| --- | --- |
| Server hat weitergemacht (Iteration 10 gegen 5) | Server gewinnt |
| Client ist neuer (Iteration 8 gegen 3) | Client gewinnt |
| Gleichstand (gleiche Iteration) | Der spätere Zeitstempel gewinnt |

## Ausgabe in der Server-Konsole

Der WebSocket-Handler gibt gegliederte Statuszeilen in der Server-Konsole aus. Sie lassen sich schnell überfliegen: Routinemeldungen sind kompakt, Events zum Datenfluss stehen als eingerückte Unterzeilen da.

Lebenszyklus der Verbindung

```
⚡ ws+ 127.0.0.1 (0 active)        # new WebSocket, show session count
✓ CONNECT identity=0x2f3d... session=aad5... status=new
✓ INPUT identity=0x2f3d... session=aad5... prompt=hello world...
⚡ ws- (1 active)                    # disconnect, remaining sessions
```

Datenfluss sichtbar machen: wann Daten des Clients verwendet werden

```
✓ CONNECT identity=0x2f3d... session=aad5... status=connected
  ↑ client session: 4 messages       # client sent history
  ↕ merged sessions (server newer)   # server had newer data

✓ CONNECT identity=0x2f3d... session=aad5... status=running
  ↻ reattaching to running agent     # reconnecting mid-execution

✓ INPUT identity=0x2f3d... session=aad5... prompt=analyze this...
  ↑ 2 images, 1 files                # client sent attachments
```

Unterdrückt

CONNECT, INPUT, SESSION_STATUS, PONG: Sie haben eigene Statuszeilen.

Weiterhin protokolliert

ADMIN_*, ONBOARD_SUBMIT und unerwartete Typen geben `← WS recv:` aus.

## Wichtige Dateien

| Datei | Aufgabe |
| --- | --- |
| network/host/session/active.py | ActiveSessionRegistry: verfolgt Sitzungen im Arbeitsspeicher |
| network/io/websocket.py | WebSocketIO: Queue-Brücke zwischen async und sync |
| network/host/session/storage.py | SessionStorage: dauerhafte Speicherung in JSONL |
| network/host/session/merge.py | Löst Konflikte beim Zusammenführen von Sitzungen |
| network/asgi/websocket.py | WebSocket-Handler: steuert das Wiederverbinden |
