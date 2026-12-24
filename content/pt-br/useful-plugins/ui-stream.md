---
title: "Plugin ui_stream: resultados do agente via WebSocket | ConnectOnion"
description: "Transmita resumos de conclusão do agente a clientes de interface WebSocket. Usado com host() para atualizações em tempo real em interfaces de chat na web."
heading: "ui_stream"
lead: "Transmita resumos de conclusão do agente a clientes de interface WebSocket. Usado com host() para atualizações em tempo real em interfaces de chat na web."
source: "c76d86fea857"
anchors: ["quick-start","completion-event-payload","other-streaming-events","events-used"]
---

Quando um agente termina um turno, envia um evento de conclusão ao cliente WebSocket: ferramentas usadas, chamadas de LLM feitas e total de iterações.

## Início rápido

```python
from connectonion import Agent, host
from connectonion.useful_plugins import ui_stream

agent = Agent("assistant", plugins=[ui_stream])
host(agent, port=8000)  # WebSocket clients receive completion events
```

## Conteúdo do evento de conclusão

Enviado ao cliente WebSocket quando cada turno termina:

```json
{
  "type": "complete",
  "tools_used": ["read_file", "edit", "bash"],
  "llm_calls": 3,
  "iterations": 3
}
```

## Outros eventos de streaming

Os eventos individuais são emitidos diretamente na origem; o `ui_stream` só acrescenta o resumo final:

| Tipo de evento | Emitido por | Quando |
| --- | --- | --- |
| thinking | agent.py | Antes de cada chamada de LLM |
| tool_result | tool_executor.py | Depois de cada chamada de ferramenta |
| assistant | agent.py | Quando o agente responde |
| complete | plugin ui_stream | Quando o turno termina |

Não faz nada quando o agente roda localmente, sem conexão WebSocket (`if not agent.io: return`).

## Eventos usados

| Evento | Manipulador | Finalidade |
| --- | --- | --- |
| `on_complete` | stream_complete | Enviar o resumo de conclusão ao WebSocket |
