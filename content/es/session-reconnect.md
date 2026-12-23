---
title: "Reconexión de sesiones por WebSocket | ConnectOnion"
description: "Las conexiones WebSocket se caen y los agentes siguen trabajando. Así funciona la reconexión de sesiones en ConnectOnion, con ejemplos en Python y consejos de configuración."
heading: "Reconexión de sesiones"
lead: "Las conexiones WebSocket se caen. Los agentes siguen trabajando. Así funciona la reconexión."
source: "35e950ba6b29"
anchors: ["architecture","session-lifecycle","reconnection-flow","io-queue-bridge","keep-alive","session-cleanup","recovery-without-reconnect","session-merge","server-console-output","key-files"]
---

**La idea clave:** el hilo del agente y sus colas de E/S sobreviven al WebSocket. Cuando un cliente se reconecta, las mismas colas se vuelven a enlazar con la nueva conexión. El agente ni se entera.

## Arquitectura

Dos capas se ocupan de que la sesión sobreviva:

Almacenamiento de sesiones en dos capas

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

En memoria

Mantiene vivos el hilo del agente y las colas de E/S para que un cliente que se reconecta siga en plena ejecución.

En disco (JSONL)

Guarda los resultados finales para que un cliente que nunca se reconecta pueda consultarlos después.

## Ciclo de vida de la sesión

Transiciones de estado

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

| Transición | Desencadenante | Qué ocurre |
| --- | --- | --- |
| → RUNNING | register() | Se lanza el hilo del agente y se crean las colas de E/S |
| → SUSPENDED | Se cae el WebSocket del cliente | El agente sigue trabajando y las colas acumulan los eventos |
| → RUNNING | El cliente se reconecta (mismo session_id) | Las mismas colas de E/S se enlazan con el nuevo WebSocket |
| → COMPLETED | El agente termina | El resultado se guarda en JSONL y la sesión sigue en memoria |
| → REMOVED | 10 min de inactividad (sin ping del cliente) | Se libera de la memoria |

## Flujo de reconexión

Cronología: conexión → desconexión → reconexión → final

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

**Qué pasó:** el agente pidió aprobación en T+15 y se quedó bloqueado esperando. El cliente se desconectó en T+20: el agente siguió bloqueado y los eventos se acumularon. El cliente se reconectó en T+25, recibió los eventos acumulados y envió la aprobación. El agente se desbloqueó y terminó con normalidad.

## Puente de colas de E/S

El agente se ejecuta en un hilo síncrono. El manejador del WebSocket es asíncrono. Dos colas seguras entre hilos hacen de puente:

WebSocketIO: puente async/sync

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

Al desconectarse

`io.close()` pone `_closed = True` y deja un centinela en la cola de entrada, lo que desbloquea cualquier `receive()` en espera. Después del cierre, `io.send()` descarta los eventos sin avisar.

Al reconectarse

Se reutiliza **el mismo objeto io**. Un nuevo manejador de WebSocket alimenta las mismas colas. **Atención:** hay que reabrir IO (`_closed = False`) para que el agente pueda volver a enviar.

## Mantener viva la conexión

El servidor envía PING cada 30 s. El cliente responde con PONG. Cada mensaje actualiza `last_ping` en el registro.

Latido PING/PONG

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

## Limpieza de sesiones

Dos umbrales distintos, según el estado:

Regla de limpieza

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

Una sesión en plena ejecución tiene un período de gracia mucho más largo que una que solo está conectada pero inactiva.

- **Sin casos especiales.** Solo connected: la misma regla.
- **Los resultados ya están en disco.** El almacenamiento JSONL tiene el resultado final.
- **El cliente aún puede consultar.** GET /sessions/{id} funciona durante 24 h.
- **Tarea en segundo plano.** Se ejecuta cada 60 s para eliminar las sesiones caducadas.

## Recuperación sin reconexión

Si el cliente no vuelve nunca:

Recuperación por polling después de la desconexión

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

No se pierden datos. El archivo JSONL es el registro duradero.

## Fusión de sesiones

Cuando un cliente se reconecta y ambos lados tienen estado de sesión, `merge_sessions()` resuelve el conflicto con el número de iteraciones (que aumenta en cada llamada al LLM):

Resolución de conflictos según la iteración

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

| Escenario | Resolución |
| --- | --- |
| El servidor siguió (iteración 10 frente a 5) | Gana el servidor |
| El cliente es más reciente (iteración 8 frente a 3) | Gana el cliente |
| Empate (misma iteración) | Gana la marca de tiempo más alta |

## Salida de la consola del servidor

El manejador del WebSocket imprime líneas de estado estructuradas en la consola del servidor. Están pensadas para leerlas de un vistazo: los mensajes rutinarios son compactos y los eventos del flujo de datos son sublíneas con sangría.

Ciclo de vida de la conexión

```
⚡ ws+ 127.0.0.1 (0 active)        # new WebSocket, show session count
✓ CONNECT identity=0x2f3d... session=aad5... status=new
✓ INPUT identity=0x2f3d... session=aad5... prompt=hello world...
⚡ ws- (1 active)                    # disconnect, remaining sessions
```

Visibilidad del flujo de datos: cuándo se usan los datos del cliente

```
✓ CONNECT identity=0x2f3d... session=aad5... status=connected
  ↑ client session: 4 messages       # client sent history
  ↕ merged sessions (server newer)   # server had newer data

✓ CONNECT identity=0x2f3d... session=aad5... status=running
  ↻ reattaching to running agent     # reconnecting mid-execution

✓ INPUT identity=0x2f3d... session=aad5... prompt=analyze this...
  ↑ 2 images, 1 files                # client sent attachments
```

Omitidos

CONNECT, INPUT, SESSION_STATUS, PONG: tienen sus propias líneas de estado.

Se siguen registrando

ADMIN_*, ONBOARD_SUBMIT y los tipos inesperados imprimen `← WS recv:`.

## Archivos clave

| Archivo | Función |
| --- | --- |
| network/host/session/active.py | ActiveSessionRegistry: seguimiento de sesiones en memoria |
| network/io/websocket.py | WebSocketIO: puente de colas entre async y sync |
| network/host/session/storage.py | SessionStorage: persistencia en JSONL |
| network/host/session/merge.py | Resolución de conflictos al fusionar sesiones |
| network/asgi/websocket.py | Manejador del WebSocket: coordina la reconexión |
