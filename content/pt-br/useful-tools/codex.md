---
title: "Integrar o Codex CLI da OpenAI a agentes em Python | ConnectOnion"
description: "Controle o Codex pelo protocolo nativo app-server dele, com retomada de sessão, etapas ao vivo por streaming e aprovação por ação."
heading: "codex"
lead: "Controle o Codex CLI da OpenAI pelo protocolo nativo app-server dele: retomada de sessão, etapas ao vivo por streaming e aprovação por ação."
source: "9f29f829d2b1"
anchors: ["installation","quick-start","why-app-server","api","native-route-and-work-room","return-value","resuming-a-session","approval-modes","sandbox-levels","frontend-contract"]
---

## Instalação

Exige a CLI `codex` e a autenticação do Codex:

```bash
npm install -g @openai/codex
codex login   # or your usual Codex auth flow
```

Defina `$CODEX_CMD` para trocar o caminho ou comando do binário, se necessário.

## Início rápido

```python
from connectonion import Agent
from connectonion.useful_tools import codex

agent = Agent("architect", tools=[codex])
agent.input("Ask Codex to fix the failing tests in ./myrepo")
```

## Por que app-server

O ConnectOnion controla o `app-server` integrado do Codex (o protocolo nativo JSON-RPC 2.0 da OpenAI) diretamente do Python. Nosso próprio cliente é o adaptador, então a única dependência é o próprio binário `codex`, sem adaptador Node externo.

Com isso você tem sessão + retomada (`thread/start`, `thread/resume`), streaming ao vivo das etapas internas do Codex e **aprovação por ação**: o servidor pergunta antes de cada etapa sensível, o que corresponde a `agent.io.request_approval`.

## API

```python
codex(
    prompt: str = "",                # Omit to open a thread without submitting a turn
    session_id: str = "",            # Thread id from a previous call, to resume it
    cwd: str = "",                   # Directory Codex works in (default: cwd)
    sandbox: str = "workspace-write",  # "read-only" | "workspace-write" | "danger-full-access"
    model: str = "",                 # Codex model override (e.g. "gpt-5-codex"); empty = default
    timeout: int = 600,              # Seconds before timeout
    approval: str = "manual",        # "manual" (ask via agent.io) or "auto" (approve automatically)
) -> str  # JSON envelope
```

Sem um frontend para perguntar, a aprovação `manual` **nega** cada solicitação em vez de escalá-la.

Com um prompt vazio, o adaptador inicializa e cria ou retoma a thread nativa, retorna o ID da sessão com `opened: true` e não chama `account/read` nem `turn/start`. Como o Codex só persiste um rollout depois do primeiro turno, um app-server novo, apenas aberto, continua ativo em um registro limitado e com validade, para que a primeira mensagem do Work Room use exatamente esse ID de sessão.

## Rota nativa e Work Room

No `co ai`, um pedido explícito para rodar, usar, iniciar, abrir ou consultar o Codex sempre vai para este adaptador. Comandos executáveis do Codex escondidos em cadeias de shell, substituições de comando, executores de pacotes ou wrappers em segundo plano são recusados antes da aprovação e da criação do processo. Buscas e textos que só mencionam o Codex não são bloqueados.

No O Chat, a invocação principal aparece imediatamente. O Open Work Room mostra a conversa com o provedor, a atividade correlacionada e os arquivos; aprovações, Stop, falha, conclusão, reconexão e volta à invocação principal usam todas a mesma sessão OIP autenticada. O campo de mensagem voltado ao Codex permanece visível durante todo esse ciclo; quando o estado atual não aceita entrada, ele é desativado com um motivo explícito, em vez de o Work Room virar uma página de status só para leitura.

## Valor de retorno

Um envelope em string JSON:

```json
{
  "provider": "codex",
  "session_id": "<thread id>",
  "resumed": false,
  "last_message": "...",
  "usage": { /* token/cost info, if reported */ },
  "exit_code": 0
  // "error": "..." — present only when something went wrong
}
```

## Retomar uma sessão

```python
import json
from connectonion.useful_tools import codex

result = json.loads(codex("Start refactoring the auth module"))
session_id = result["session_id"]

# Later, continue the same Codex thread
result2 = json.loads(codex("Now add tests for it", session_id=session_id))
print(result2["resumed"])  # True
```

## Modos de aprovação

| Modo | Comportamento |
| --- | --- |
| manual | Padrão. Pergunta à pessoa via `agent.io`, exibido como um cartão de aprovação. Sem frontend conectado, as solicitações são negadas em vez de escaladas. |
| auto | Aprova todas as solicitações automaticamente, sem ninguém no circuito. |

## Níveis de sandbox

| Valor | Significado |
| --- | --- |
| read-only | O Codex pode inspecionar o código, mas não gravar nele |
| workspace-write | Padrão. O Codex pode editar arquivos dentro do diretório de trabalho |
| danger-full-access | Sem restrições de sandbox: use com cuidado |

## Contrato com o frontend

As etapas internas do Codex são transmitidas como os **mesmos eventos OIP** que a camada de conexão incluída em `@connectonion/react` mapeia para itens de chat: um `provider_invocation` principal mais a atividade correlacionada de `tool_call` e `tool_result`. Clientes mais antigos continuam usando o cartão de ferramenta genérico como alternativa.
