---
title: "Plugin watch_events: eventos entre iterações | ConnectOnion"
description: "Use um plugin de Agent que você pode copiar para inserir eventos externos já reivindicados antes da próxima decisão do modelo, com o agente em execução."
heading: "watch_events"
lead: "Entregue dados novos de eventos a um Agent em execução na próxima passagem de iteração."
source: "dade09360b42"
anchors: ["use-it-in-an-agent","lifecycle"]
---

## Use em um Agent

```python
from connectonion import Agent
from connectonion.useful_plugins import watch_events

# claim_events() atomically returns [{"id": "stable-id", "content": "What changed"}]
agent = Agent("worker", plugins=[watch_events(claim_events)])
```

Copie a implementação com `co copy watch_events` para editar como seu Agent recebe e formata as observações durante a execução.

## Ciclo de vida

O plugin verifica em `before_iteration`. Se um evento chega durante a última chamada ao modelo, `after_iteration` pede mais uma iteração. Ele só roda enquanto `Agent.input()` está ativo.

Um executor pertencente à sessão precisa observar as fontes e acordar um Agent ocioso. Esse runtime é acompanhado na [issue #1788](https://github.com/openonion/connectonion/issues/1788). Este plugin só trata eventos durante um turno ativo.
