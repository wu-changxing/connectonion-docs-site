---
title: "watch_events: externe Events für laufende Agenten | ConnectOnion"
description: "Ein Agent-Plugin zum Kopieren: Es fügt übernommene externe Events vor der nächsten Entscheidung des Modells ein, während der Agent läuft."
heading: "watch_events"
lead: "Gib einem laufenden Agenten an der nächsten Grenze zwischen Iterationen frische Event-Daten."
source: "dade09360b42"
anchors: ["use-it-in-an-agent","lifecycle"]
---

## In einem Agenten verwenden

```python
from connectonion import Agent
from connectonion.useful_plugins import watch_events

# claim_events() atomically returns [{"id": "stable-id", "content": "What changed"}]
agent = Agent("worker", plugins=[watch_events(claim_events)])
```

Kopiere die Implementierung mit `co copy watch_events`, um zu ändern, wie dein Agent Beobachtungen während des Laufs empfängt und formatiert.

## Lebenszyklus

Das Plugin prüft bei `before_iteration`. Trifft ein Event während des letzten Modellaufrufs ein, fordert `after_iteration` eine weitere Iteration an. Es läuft nur, solange `Agent.input()` aktiv ist.

Um Quellen zu beobachten und einen untätigen Agenten zu wecken, ist ein Runner nötig, der zur Sitzung gehört. Diese Laufzeit wird in [Issue #1788](https://github.com/openonion/connectonion/issues/1788) verfolgt. Dieses Plugin verarbeitet nur Events während einer aktiven Runde.
