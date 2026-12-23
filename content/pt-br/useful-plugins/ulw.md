---
title: "Plugin ulw: agente autônomo em loop | ConnectOnion"
description: "Execute turnos seguidos do agente até um checkpoint ou limite de turnos com o ulw, com execução autônoma explícita."
heading: "ulw"
lead: "Ultra Light Work: modo autônomo em que o agente trabalha turno após turno, sem pedir aprovação, até chegar a um checkpoint."
source: "505cae23a5a5"
anchors: ["usage","triggering-ulw-mode","from-the-web-ui","programmatically","turn-checkpoints","updating-goal-mid-session","events-used"]
---

Diga ao agente para "simplesmente fazer": sem pedidos de aprovação, sem interrupções. O agente trabalha até terminar ou até atingir o limite de turnos.

## Uso

```python
from connectonion import Agent
from connectonion.useful_plugins import tool_approval, ulw

# ulw requires tool_approval to work
agent = Agent("worker", plugins=[tool_approval, ulw], model="co/claude-opus-4-5")
```

O modo ULW funciona definindo uma flag `skip_tool_approval`, que manda o plugin `tool_approval` pular todas as verificações.

## Como ativar o modo ULW

### Pela interface web

No `co ai`, use o seletor de modo para mudar para o modo ULW. O frontend envia:

```json
{ "type": "mode_change", "mode": "ulw", "turns": 10 }
```

### Por código

```python
from connectonion.useful_plugins.ulw import handle_ulw_mode_change

handle_ulw_mode_change(agent, turns=10)
agent.input("Refactor all Python files to use type annotations")
```

## Checkpoints de turnos

Quando o agente atinge `ulw_turns`, ele pausa e o frontend recebe:

```json
{ "type": "ulw_turns_reached", "turns_used": 10, "max_turns": 10 }
```

O usuário pode responder com:

`{ "action": "continue", "turns": 10 }`

Estende por mais N turnos e continua

`{ "action": "switch_mode", "mode": "safe" }`

Volta ao modo seguro (os pedidos de aprovação são reativados)

## Atualizar o objetivo no meio da sessão

Envie uma mensagem `prompt_update` para redirecionar o agente enquanto ele trabalha:

```json
{ "type": "prompt_update", "prompt": "Focus on the authentication module" }
```

Injetado no prompt de sistema antes de cada chamada de LLM. O agente lembra o objetivo atualizado em todos os turnos seguintes.

## Eventos usados

| Evento | Manipulador | Finalidade |
| --- | --- | --- |
| `on_complete` | ulw_keep_working | Iniciar o próximo turno se ainda restarem turnos |
| `before_iteration` | poll_prompt_update | Verificar se o frontend atualizou o objetivo |
| `before_llm` | inject_ulw_prompt | Injetar o objetivo atual no prompt de sistema |
