---
title: "watch_events : événements en cours d’exécution | ConnectOnion"
description: "Un plugin d’Agent à copier pour insérer les événements externes pris en charge avant la prochaine décision du modèle, pendant que l’agent tourne."
heading: "watch_events"
lead: "Donnez à un Agent en cours d’exécution des données d’événement fraîches dès l’itération suivante."
source: "dade09360b42"
anchors: ["use-it-in-an-agent","lifecycle"]
---

## L’utiliser dans un Agent

```python
from connectonion import Agent
from connectonion.useful_plugins import watch_events

# claim_events() atomically returns [{"id": "stable-id", "content": "What changed"}]
agent = Agent("worker", plugins=[watch_events(claim_events)])
```

Copiez l’implémentation avec `co copy watch_events` pour modifier la façon dont votre Agent reçoit et met en forme les observations en cours d’exécution.

## Cycle de vie

Le plugin vérifie à `before_iteration`. Si un événement arrive pendant le dernier appel au modèle, `after_iteration` demande une itération de plus. Il ne fonctionne que pendant que `Agent.input()` est actif.

C’est à un runner propre à la session d’observer les sources et de réveiller un Agent inactif. Ce runtime est suivi dans l'[issue #1788](https://github.com/openonion/connectonion/issues/1788). Ce plugin ne gère que les événements reçus pendant un tour actif.
