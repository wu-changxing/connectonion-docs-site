---
title: "Plugin auto_compact: compactar o contexto | ConnectOnion"
description: "Comprima o contexto automaticamente quando a conversa fica longa demais e evite o estouro de tokens sem interromper o agente."
heading: "auto_compact"
lead: "Comprima o contexto automaticamente quando a conversa fica longa demais e evite o estouro de tokens sem interromper o agente."
source: "9ee14e716701"
anchors: ["quick-start","how-it-works","when-to-use","events-used"]
---

Quando o contexto chega a 90%, as mensagens antigas são resumidas e substituídas, e o agente continua trabalhando sem atingir o limite de tokens.

## Início rápido

```python
from connectonion import Agent
from connectonion.useful_plugins import auto_compact

agent = Agent("researcher", plugins=[auto_compact], model="co/gemini-3.7-flash")

# Works even on sessions that would normally hit token limits
agent.input("Analyze all 50 files in src/ and write a report")
```

## Como funciona

- **Monitora depois de cada chamada de LLM**: após cada resposta, verifica `context_percent`. Exige pelo menos 8 mensagens antes de ativar.
- **Resume as mensagens antigas**: chama `co/gemini-3.7-flash` para gerar um resumo compacto dos turnos anteriores (máximo de 800 palavras).
- **Substitui pelo resumo**: mantém o prompt de sistema + a mensagem de resumo + as últimas 5 mensagens. Descarta o resto. A sessão continua normalmente.

| Limite | Mínimo de mensagens | Mensagens mantidas | Modelo do resumo |
| --- | --- | --- | --- |
| 90% | 8 | sistema + resumo + últimas 5 | co/gemini-3.7-flash |

## Quando usar

- **Análise de arquivos longos**: agentes que leem muitos arquivos grandes enchem o contexto rápido
- **Operações em lote**: processar dezenas de itens em um loop
- **Sessões do co ai**: já vem incluído por padrão no `co ai`
- **Agentes de pesquisa**: sessões longas de navegação e resumo de conteúdo

## Eventos usados

| Evento | Manipulador | Finalidade |
| --- | --- | --- |
| `after_llm` | check_and_compact | Verifica o uso e compacta se >= 90% |
