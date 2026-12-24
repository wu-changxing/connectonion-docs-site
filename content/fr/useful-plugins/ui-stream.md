---
title: "ui_stream : streaming vers une interface WebSocket | ConnectOnion"
description: "Envoyez en streaming les résumés de fin de tour de l’agent aux clients WebSocket. À utiliser avec host() pour des mises à jour en temps réel dans une interface de chat web."
heading: "ui_stream"
lead: "Envoyez en streaming les résumés de fin de tour de l’agent aux clients WebSocket. À utiliser avec host() pour des mises à jour en temps réel dans une interface de chat web."
source: "c76d86fea857"
anchors: ["quick-start","completion-event-payload","other-streaming-events","events-used"]
---

Quand un agent termine un tour, le plugin envoie un événement de fin au client WebSocket : outils utilisés, appels au LLM effectués, nombre total d’itérations.

## Démarrage rapide

```python
from connectonion import Agent, host
from connectonion.useful_plugins import ui_stream

agent = Agent("assistant", plugins=[ui_stream])
host(agent, port=8000)  # WebSocket clients receive completion events
```

## Contenu de l’événement de fin

Envoyé au client WebSocket à la fin de chaque tour :

```json
{
  "type": "complete",
  "tools_used": ["read_file", "edit", "bash"],
  "llm_calls": 3,
  "iterations": 3
}
```

## Autres événements en streaming

Les événements individuels sont émis directement par leur source ; `ui_stream` n’ajoute que le résumé final :

| Type d’événement | Émis par | Quand |
| --- | --- | --- |
| thinking | agent.py | Avant chaque appel au LLM |
| tool_result | tool_executor.py | Après chaque appel d’outil |
| assistant | agent.py | Quand l’agent répond |
| complete | plugin ui_stream | À la fin du tour |

Ne fait rien quand l’agent tourne en local sans connexion WebSocket (`if not agent.io: return`).

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `on_complete` | stream_complete | Envoyer le résumé de fin au WebSocket |
