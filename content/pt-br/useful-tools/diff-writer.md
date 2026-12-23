---
title: "DiffWriter: diffs de arquivos e aprovação humana | ConnectOnion"
description: "Use o DiffWriter para mostrar as alterações propostas nos arquivos e pedir aprovação antes de gravar. Tenha uma cópia local com co copy diff_writer."
heading: "DiffWriter"
lead: "Gravação de arquivos com uma pessoa no controle: exibe o diff e pede aprovação."
source: "bc80122dad8d"
anchors: ["installation","api","writeagent-path-content","diffpath-content","readpath","approval-options","modes","mode","use-with-agent","feedback-flow","common-use-cases","customizing"]
---

## Instalação

```python
from connectonion import DiffWriter

writer = DiffWriter()
```

Quer personalizar? Execute [`co copy diff_writer`](/cli) para ter uma cópia editável.

## API

### write(agent, path, content)

Grava conteúdo em um arquivo, com exibição do diff e aprovação do usuário. `agent` é injetado automaticamente quando isto é usado como ferramenta do agente: o LLM nunca vê esse parâmetro.

```python
result = writer.write(agent, "hello.py", "print('hello')")
# Sends a diff preview + approval prompt over agent.io (WebSocket)
# If no io channel is attached, auto-approves and writes immediately
# Returns: "Wrote 15 bytes to hello.py" or a rejection + feedback message
```

### diff(path, content)

Mostra o diff sem gravar (modo de prévia).

```python
diff_text = writer.diff("hello.py", "print('hello')")
# Returns the diff string without writing
```

### read(path)

Lê o conteúdo do arquivo.

```python
content = writer.read("hello.py")
# Returns: "print('hello')"
```

## Opções de aprovação

Quando uma alteração de arquivo é proposta em `mode="normal"`, o DiffWriter envia uma prévia do diff e uma pergunta de aprovação por `agent.io` (um canal WebSocket). Não há um prompt de terminal integrado. O frontend monta a interface que quiser em torno destas três opções:

| Opção | Efeito |
| --- | --- |
| "Yes, apply this change" | Aplica esta alteração e pergunta de novo na próxima |
| "Yes to all (auto-approve)" | Aplica esta e muda para o modo `auto` pelo resto da sessão |
| "No, reject and give feedback" | Recusa e dá feedback para o agente tentar de novo |

Se nenhum canal `io` estiver conectado (por exemplo, fora de uma sessão hospedada ou web), a gravação é aprovada automaticamente, sem perguntar.

## Modos

### mode

Três modos de permissão, como o ciclo de Shift+Tab do Claude Code.

```python
# Prompt for every edit (default)
writer = DiffWriter(mode="normal")

# Auto-approve all writes, no prompting
writer = DiffWriter(mode="auto")

# Read-only: preview what would happen, never write
writer = DiffWriter(mode="plan")

# Also configurable: preview_limit (max chars in diff preview, default 2000)
writer = DiffWriter(mode="normal", preview_limit=5000)
```

## Uso com um agente

```python
from connectonion import Agent, DiffWriter

writer = DiffWriter()  # mode="normal" by default
agent = Agent("coder", tools=[writer])

agent.input("create a hello.py file with a hello world function")
# Agent calls write(agent, path, content) — the tool executor injects "agent"
# User sees a diff preview and approves, auto-approves, or rejects with feedback
```

## Fluxo de feedback

Quando o usuário recusa uma alteração:

1. É perguntado ao usuário: "What should the agent do instead for hello.py?"
2. O usuário digita o feedback, por exemplo, "use snake_case for function names"
3. O agente recebe: `"User rejected changes to hello.py. Feedback: use snake_case for function names"`
4. O agente pode tentar de novo com o feedback

## Casos de uso comuns

```python
# Interactive coding with approval
writer = DiffWriter(mode="normal")
agent = Agent("coder", tools=[writer])

# CI/CD automation - skip prompts
writer = DiffWriter(mode="auto")
agent = Agent("automation", tools=[writer])

# Preview changes only, no writes
diff = writer.diff("config.py", new_config)
print(diff)
```

## Personalização

Precisa mudar o comportamento do DiffWriter? Copie o código-fonte para o seu projeto:

```bash
co copy diff_writer
```

Depois importe da sua cópia local:

```python
# from connectonion import DiffWriter  # Before
from tools.diff_writer import DiffWriter  # After - customize freely!
```
