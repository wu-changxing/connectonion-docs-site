---
title: "Plugin tool_approval: aprovar ferramentas na web | ConnectOnion"
description: "Aprovação pela web, via WebSocket, para ferramentas perigosas. Aprenda a usar o tool_approval no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "tool_approval"
lead: "Aprovação pela web, via WebSocket, para ferramentas perigosas"
source: "3bae4d0c8b78"
anchors: ["quick-start","lifecycle","rejection-modes","rejectsoft-skip","rejecthard-stop","tool-classification","safe-tools-no-approval","dangerous-tools-require-approval","unknown-tools","config-based-auto-approval","configuration-example","pattern-types","simple-tool-name","exact-bash-command","wildcard-bash-command","parameter-matching","priority-order","bash-command-chain-permissions","all-permitted","partial-permission","supported-syntax","security","client-protocol","server-sends","client-responds","approval-scopes","see-also","permissions-system","skills-plugin","shellapproval"]
---

## Início rápido

```python
from connectonion import Agent, bash
from connectonion.useful_plugins import tool_approval

agent = Agent("assistant", tools=[bash], plugins=[tool_approval])
agent.io = my_websocket_io  # Required for web mode

agent.input("Install dependencies")
# → Client receives: {"type": "approval_needed", "tool": "bash", "arguments": {"command": "npm install"}}
# → Client responds: {"approved": true, "scope": "session"}
# ✓ bash approved (session)
```

## Ciclo de vida

```
User sends prompt
    ↓
Agent calls LLM
    ↓
LLM returns tool_calls batch: [bash("npm install"), write("config.json"), bash("npm build")]
    ↓
tool_executor iterates sequentially:
    ↓
┌─ Tool #1: bash("npm install")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (bash is DANGEROUS)
│   → Already approved for session? No
│   → Send to client:
│       {
│         "type": "approval_needed",
│         "tool": "bash",
│         "arguments": {"command": "npm install"},
│         "batch_remaining": [
│           {"tool": "write", "arguments": "{...}"},
│           {"tool": "bash", "arguments": "{\"command\": \"npm build\"}"}
│         ]
│       }
│   → BLOCK — wait for client response
│   ↓
│   Client responds: {"approved": true, "scope": "session"}
│   → Execute bash("npm install")
│   → Save "bash" as session-approved
│
├─ Tool #2: write("config.json")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (write is DANGEROUS)
│   → Send approval_needed (batch_remaining: [bash(...)])
│   → Client responds: {"approved": false, "mode": "reject_soft"}
│   → Skip this tool, continue to next
│
├─ Tool #3: bash("npm build")
│   before_each_tool fires → check_approval()
│   → bash is session-approved → skip approval, execute immediately
│
└─ Done. Return results to LLM.
```

## Modos de recusa

Quando o cliente recusa uma ferramenta, o campo `mode` define o que acontece em seguida:

### reject_soft (pular)

Pula esta ferramenta e o loop do agente continua. O LLM recebe uma dica para perguntar ao usuário o que ele prefere.

```json
{"approved": false, "mode": "reject_soft", "feedback": "Don't write that file"}
```

- A ferramenta atual é pulada (lança ValueError)
- A próxima ferramenta do lote segue normalmente
- O LLM recebe: "User rejected tool 'write'. Feedback: Don't write that file\n\n[System reminder: Ask the user...]"

### reject_hard (parar)

Pula esta ferramenta E todas as restantes do lote. O loop do agente para e espera uma nova entrada do usuário.

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach entirely"}
```

- A ferramenta atual é pulada (lança ValueError)
- A flag `stop_signal` é definida na sessão
- Todas as ferramentas restantes do lote são recusadas automaticamente
- O loop do agente para: o LLM NÃO ganha outro turno
- O usuário precisa enviar uma nova mensagem para continuar

Modo padrão quando `mode` não é informado: `reject_hard`

## Classificação das ferramentas

### Ferramentas seguras (sem aprovação)

Operações só de leitura, que nunca modificam o estado:

read, read_file, glob, grep, search list_files, get_file_info, task, load_guide enter_plan_mode, exit_plan_mode, write_plan task_output, ask_user

### Ferramentas perigosas (exigem aprovação)

Operações que podem modificar arquivos ou ter efeitos colaterais:

bash, shell, run, run_in_dir write, edit, multi_edit run_background, kill_task send_email, post, delete, remove

### Ferramentas desconhecidas

Ferramentas que não estão em nenhuma das listas são tratadas como seguras (sem necessidade de aprovação).

## Aprovação automática pela configuração

Aprove comandos seguros de forma permanente pela configuração em `host.yaml`. As permissões da configuração nunca expiram e valem para todas as sessões.

### Exemplo de configuração

```yaml
# .co/host.yaml
permissions:
  # Simple tool name - matches any call
  "read_file":
    allowed: true
    source: config
    reason: safe read operation
    expires:
      type: never

  # Exact bash command
  "Bash(git status)":
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never

  # Wildcard - matches command prefix
  "Bash(git diff *)":
    allowed: true
    source: config
    reason: safe git diff
    expires:
      type: never

  # Parameter matching - file pattern
  "write":
    allowed: true
    source: config
    reason: safe doc edits
    when:
      file_path: "*.md"
    expires:
      type: never
```

### Tipos de padrão

#### Nome simples da ferramenta

Corresponde a qualquer chamada da ferramenta

`"read_file"`

#### Comando bash exato

Corresponde só ao comando exato

`"Bash(git status)"`

#### Comando bash com curinga

Corresponde ao prefixo do comando

`"Bash(git diff *)"`

#### Correspondência por parâmetro

Usa o campo 'when' para um controle granular

`when: {file_path: "*.md"}`

### Ordem de prioridade

1. **Ferramentas seguras** - Sempre aprovadas (qualquer ferramenta fora de DANGEROUS_TOOLS)
2. **Permissões da configuração** - Carregadas de host.yaml (`source: config`)
3. **Permissões de skill** - Temporárias, limitadas ao turno (`source: skill`)
4. **Aprovações da sessão** - O usuário aprovou para a sessão (`source: user`)
5. **Aprovação em tempo de execução** - Pergunta ao usuário (se nada acima corresponder)

## Permissões em cadeias de comandos bash

Usa o **bashlex** para analisar e validar cadeias de comandos: TODOS os comandos precisam ser permitidos.

### Todos permitidos

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  "Bash(ls *)": {allowed: true}

# Command:
pwd && ls -F

# Result: Auto-approved ⚡
```

### Permissão parcial

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  # rm is NOT whitelisted

# Command:
pwd && rm -rf /

# Result: Requires approval ⚠️
```

### Sintaxe aceita

| Sintaxe | Exemplo | Comandos extraídos |
| --- | --- | --- |
| `&&` | `pwd && ls` | `["pwd", "ls"]` |
| `\|\|` | `test -f file \|\| echo no` | `["test", "echo"]` |
| `\|` | `cat file \| grep test` | `["cat", "grep"]` |
| `;` | `echo a; echo b` | `["echo", "echo"]` |

#### Segurança

**Lista de permissões em primeiro lugar:** um comando perigoso = a cadeia inteira é recusada.

# ❌ RECUSADO, embora pwd seja seguro pwd && rm -rf /

## Protocolo do cliente

### O servidor envia

```json
{
  "type": "approval_needed",
  "tool": "bash",
  "arguments": {"command": "npm install"},
  "batch_remaining": [{"tool": "write", "arguments": "..."}]
}
```

### O cliente responde

```json
{"approved": true, "scope": "once"}
```

```json
{"approved": true, "scope": "session"}
```

```json
{"approved": false, "mode": "reject_soft", "feedback": "Use yarn instead"}
```

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach"}
```

### Escopos de aprovação

| Escopo | Comportamento |
| --- | --- |
| `once` | Aprova só esta chamada |
| `session` | Aprova pelo resto da sessão (guardado em memória) |

## Veja também

### Sistema de permissões

Visão geral completa do sistema de permissões

### Plugin de skills

Fluxos de trabalho prontos com permissões de escopo limitado

### shell_approval

Aprovação de comandos de shell pelo terminal
