---
title: "Reconexão de sessão WebSocket do agente | ConnectOnion"
description: "Conexões WebSocket caem. Os agentes continuam rodando. Veja como funciona a reconexão e aprenda a usar a reconexão de sessão no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "Reconexão de sessão"
lead: "Conexões WebSocket caem. Os agentes continuam rodando. Veja como funciona a reconexão."
source: "35e950ba6b29"
anchors: ["architecture","session-lifecycle","reconnection-flow","io-queue-bridge","keep-alive","session-cleanup","recovery-without-reconnect","session-merge","server-console-output","key-files"]
---

**Ideia central:** a thread do agente e suas filas de E/S sobrevivem ao WebSocket. Quando um cliente se reconecta, as mesmas filas são ligadas à nova conexão. O agente nem percebe a diferença.

## Arquitetura

Duas camadas cuidam da sobrevivência da sessão:

Armazenamento de sessão em duas camadas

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

Em memória

Mantém a thread do agente e as filas de E/S ativas para que um cliente reconectado retome no meio da execução.

Em disco (JSONL)

Guarda os resultados finais para que um cliente que nunca se reconecta possa consultá-los depois.

## Ciclo de vida da sessão

Transições de estado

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

| Transição | Gatilho | O que acontece |
| --- | --- | --- |
| → RUNNING | register() | Thread do agente iniciada, filas de E/S criadas |
| → SUSPENDED | O WebSocket do cliente cai | O agente continua rodando, as filas acumulam os eventos |
| → RUNNING | O cliente se reconecta (mesmo session_id) | As mesmas filas de E/S são ligadas ao novo WebSocket |
| → COMPLETED | O agente termina | Resultado salvo em JSONL, a sessão continua na memória |
| → REMOVED | 10 min de inatividade (sem ping do cliente) | Liberada da memória |

## Fluxo de reconexão

Linha do tempo: conectar → desconectar → reconectar → terminar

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

**O que aconteceu:** o agente pediu aprovação em T+15 e ficou bloqueado, esperando. O cliente se desconectou em T+20: o agente continuou bloqueado e os eventos foram acumulados. O cliente se reconectou em T+25, recebeu os eventos acumulados e enviou a aprovação. O agente foi desbloqueado e terminou normalmente.

## Ponte das filas de E/S

O agente roda em uma thread síncrona. O manipulador do WebSocket é assíncrono. Duas filas seguras para threads fazem a ponte entre eles:

WebSocketIO: ponte entre assíncrono e síncrono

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

Ao desconectar

`io.close()` define `_closed = True` e coloca um sentinela na fila de entrada, o que desbloqueia qualquer `receive()` em espera. Depois do fechamento, `io.send()` descarta os eventos silenciosamente.

Ao reconectar

O **mesmo objeto io** é reutilizado. Um novo manipulador de WebSocket alimenta as mesmas filas. **Atenção:** a E/S precisa ser reaberta (`_closed = False`) para o agente voltar a enviar.

## Manter a conexão ativa

O servidor envia PING a cada 30s. O cliente responde com PONG. Cada mensagem atualiza `last_ping` no registro.

Heartbeat PING/PONG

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

## Limpeza de sessões

Dois limites diferentes, conforme o status:

Regra de limpeza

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

Uma sessão em execução ativa recebe uma tolerância muito maior do que uma apenas conectada e ociosa.

- **Sem casos especiais.** Só connected: mesma regra.
- **Os resultados já estão em disco.** O armazenamento JSONL tem o resultado final.
- **O cliente ainda pode consultar.** GET /sessions/{id} funciona por 24h.
- **Tarefa em segundo plano.** Roda a cada 60s para remover sessões expiradas.

## Recuperação sem reconexão

Se o cliente nunca voltar:

Recuperação por consulta depois da desconexão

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

Nenhum dado se perde. O arquivo JSONL é o registro durável.

## Mesclagem de sessões

Quando um cliente se reconecta e os dois lados têm estado de sessão, `merge_sessions()` resolve o conflito pela contagem de iterações (que aumenta a cada chamada de LLM):

Resolução de conflitos baseada em iterações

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

| Cenário | Resolução |
| --- | --- |
| O servidor continuou (iteração 10 contra 5) | O servidor vence |
| O cliente está mais novo (iteração 8 contra 3) | O cliente vence |
| Empate (mesma iteração) | Vence o maior timestamp |

## Saída do console do servidor

O manipulador do WebSocket imprime linhas de status estruturadas no console do servidor. Elas foram feitas para leitura rápida: as mensagens de rotina são compactas e os eventos de fluxo de dados aparecem em linhas recuadas.

Ciclo de vida da conexão

```
⚡ ws+ 127.0.0.1 (0 active)        # new WebSocket, show session count
✓ CONNECT identity=0x2f3d... session=aad5... status=new
✓ INPUT identity=0x2f3d... session=aad5... prompt=hello world...
⚡ ws- (1 active)                    # disconnect, remaining sessions
```

Visibilidade do fluxo de dados: quando os dados do cliente são usados

```
✓ CONNECT identity=0x2f3d... session=aad5... status=connected
  ↑ client session: 4 messages       # client sent history
  ↕ merged sessions (server newer)   # server had newer data

✓ CONNECT identity=0x2f3d... session=aad5... status=running
  ↻ reattaching to running agent     # reconnecting mid-execution

✓ INPUT identity=0x2f3d... session=aad5... prompt=analyze this...
  ↑ 2 images, 1 files                # client sent attachments
```

Suprimidas

CONNECT, INPUT, SESSION_STATUS, PONG: têm suas próprias linhas de status.

Ainda registradas

ADMIN_*, ONBOARD_SUBMIT e tipos inesperados imprimem `← WS recv:`.

## Arquivos principais

| Arquivo | Função |
| --- | --- |
| network/host/session/active.py | ActiveSessionRegistry: acompanhamento de sessões em memória |
| network/io/websocket.py | WebSocketIO: ponte de filas entre assíncrono e síncrono |
| network/host/session/storage.py | SessionStorage: persistência em JSONL |
| network/host/session/merge.py | Resolução de conflitos na mesclagem de sessões |
| network/asgi/websocket.py | Manipulador do WebSocket: coordena a reconexão |
