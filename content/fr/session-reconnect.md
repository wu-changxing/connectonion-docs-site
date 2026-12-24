---
title: "Reconnexion de session WebSocket | ConnectOnion"
description: "Les connexions WebSocket tombent. Les agents continuent de tourner. Voici comment fonctionne la reconnexion. Apprenez à l’utiliser dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "Reconnexion de session"
lead: "Les connexions WebSocket tombent. Les agents continuent de tourner. Voici comment fonctionne la reconnexion."
source: "35e950ba6b29"
anchors: ["architecture","session-lifecycle","reconnection-flow","io-queue-bridge","keep-alive","session-cleanup","recovery-without-reconnect","session-merge","server-console-output","key-files"]
---

**L’idée clé :** le thread de l’agent et ses files d’attente IO survivent au WebSocket. Quand un client se reconnecte, les mêmes files sont rattachées à la nouvelle connexion. L’agent ne voit jamais la différence.

## Architecture

Deux couches assurent la survie de la session :

Stockage de session à deux couches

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

En mémoire

Garde en vie le thread de l’agent et les files IO, pour qu’un client qui se reconnecte reprenne en cours d’exécution.

Sur disque (JSONL)

Stocke les résultats finaux, pour qu’un client qui ne se reconnecte jamais puisse les récupérer plus tard.

## Cycle de vie d’une session

Transitions d’état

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

| Transition | Déclencheur | Ce qui se passe |
| --- | --- | --- |
| → RUNNING | register() | Le thread de l’agent démarre, les files IO sont créées |
| → SUSPENDED | Le WebSocket du client tombe | L’agent continue, les files conservent les événements |
| → RUNNING | Le client se reconnecte (même session_id) | Les mêmes files IO sont rattachées au nouveau WebSocket |
| → COMPLETED | L’agent termine | Le résultat est enregistré en JSONL, la session reste en mémoire |
| → REMOVED | 10 min d’inactivité (aucun ping du client) | Libérée de la mémoire |

## Déroulement de la reconnexion

Chronologie : connexion → déconnexion → reconnexion → fin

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

**Ce qui s’est passé :** l’agent a demandé une approbation à T+15 et s’est bloqué en attente. Le client s’est déconnecté à T+20 : l’agent est resté bloqué, les événements ont été conservés. Le client s’est reconnecté à T+25 : il a reçu les événements conservés et envoyé l’approbation. L’agent s’est débloqué et a terminé normalement.

## Le pont des files IO

L’agent tourne dans un thread synchrone. Le gestionnaire WebSocket est asynchrone. Deux files thread-safe font le pont entre les deux :

WebSocketIO — pont async/sync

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

À la déconnexion

`io.close()` définit `_closed = True` et place une sentinelle dans la file entrante, ce qui débloque tout `receive()` en attente. Après la fermeture, `io.send()` ignore les événements sans rien signaler.

À la reconnexion

Le **même objet io** est réutilisé. Un nouveau gestionnaire WebSocket alimente les mêmes files. **Attention :** l’IO doit être rouvert (`_closed = False`) pour que l’agent puisse de nouveau envoyer.

## Maintien de la connexion

Le serveur envoie un PING toutes les 30 s. Le client répond par un PONG. Chaque message met à jour `last_ping` dans le registre.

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

## Nettoyage des sessions

Deux seuils différents, selon l’état :

Règle de nettoyage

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

Une session en cours d’exécution bénéficie d’un délai de grâce bien plus long qu’une session simplement connectée mais inactive.

- **Pas de cas particulier.** connected uniquement : même règle.
- **Les résultats sont déjà sur disque.** Le stockage JSONL contient le résultat final.
- **Le client peut toujours interroger.** GET /sessions/{id} fonctionne pendant 24 h.
- **Tâche de fond.** S’exécute toutes les 60 s pour éliminer les sessions expirées.

## Récupérer sans se reconnecter

Si le client ne revient jamais :

Récupération par interrogation après une déconnexion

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

Aucune perte de données. Le fichier JSONL est la trace durable.

## Fusion de sessions

Quand un client se reconnecte et que les deux côtés ont un état de session, `merge_sessions()` résout le conflit à l’aide du nombre d’itérations (incrémenté à chaque appel au LLM) :

Résolution des conflits par itération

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

| Scénario | Résolution |
| --- | --- |
| Le serveur a continué (itération 10 contre 5) | Le serveur l’emporte |
| Le client est plus récent (itération 8 contre 3) | Le client l’emporte |
| Égalité (même itération) | L’horodatage le plus récent l’emporte |

## Affichage dans la console du serveur

Le gestionnaire WebSocket affiche des lignes d’état structurées dans la console du serveur. Elles sont conçues pour être parcourues vite : les messages de routine sont compacts, les flux de données apparaissent en sous-lignes indentées.

Cycle de vie de la connexion

```
⚡ ws+ 127.0.0.1 (0 active)        # new WebSocket, show session count
✓ CONNECT identity=0x2f3d... session=aad5... status=new
✓ INPUT identity=0x2f3d... session=aad5... prompt=hello world...
⚡ ws- (1 active)                    # disconnect, remaining sessions
```

Visibilité du flux de données : quand les données du client sont utilisées

```
✓ CONNECT identity=0x2f3d... session=aad5... status=connected
  ↑ client session: 4 messages       # client sent history
  ↕ merged sessions (server newer)   # server had newer data

✓ CONNECT identity=0x2f3d... session=aad5... status=running
  ↻ reattaching to running agent     # reconnecting mid-execution

✓ INPUT identity=0x2f3d... session=aad5... prompt=analyze this...
  ↑ 2 images, 1 files                # client sent attachments
```

Masqués

CONNECT, INPUT, SESSION_STATUS, PONG : ils ont leurs propres lignes d’état.

Toujours journalisés

ADMIN_*, ONBOARD_SUBMIT et les types inattendus affichent `← WS recv:`.

## Fichiers clés

| Fichier | Rôle |
| --- | --- |
| network/host/session/active.py | ActiveSessionRegistry — suivi des sessions en mémoire |
| network/io/websocket.py | WebSocketIO — pont de files entre async et sync |
| network/host/session/storage.py | SessionStorage — persistance JSONL |
| network/host/session/merge.py | Résolution des conflits lors de la fusion de sessions |
| network/asgi/websocket.py | Gestionnaire WebSocket — orchestre la reconnexion |
