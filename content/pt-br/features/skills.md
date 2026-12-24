---
title: "Skills para agentes de IA | ConnectOnion"
description: "Skills do ConnectOnion: fluxos reutilizáveis em comandos de barra (/), com escopo automático de permissões de ferramentas. Compatíveis com o Claude Code. Copie skills com co copy ship-feature. Chame com /skill-name."
heading: "Skills"
lead: "Fluxos de trabalho prontos, com gerenciamento de permissões por snapshot e restauração"
source: "f68821263866"
anchors: ["quick-start","what-skills-do","instant-invocation","snapshotrestore","security","unified-permission-structure","snapshotrestore-flow","snapshot","grant","execute","restore","result-user-approvals-never-lost","example-skill","permission-patterns","exact-match","wildcard-args","command-prefix","tool-name","security-model-one-turn-only","turn-based-expiration","creating-skills","project-level-coskills","user-level-coskills","related","permissions","skills-concepts"]
---

## Início rápido

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]  # skills must come before tool_approval
)

# User types: /commit
# → Skills plugin loads commit skill
# → Takes snapshot of current permissions
# → Grants temporary git permissions
# → Agent executes with auto-approved tools
# → Restores snapshot when turn ends
```

## O que as skills fazem

### Chamada instantânea

/command detectado em @after_user_input, sem custo extra de LLM

### Snapshot e restauração

Preserva as aprovações do usuário enquanto concede permissões temporárias

### Segurança

As permissões são removidas automaticamente quando o turno termina

## Estrutura unificada de permissões

As skills usam a mesma estrutura de 4 campos de todas as outras fontes de permissão:

- **allowed**: True - A ferramenta é permitida
- **source**: "skill" - Veio da chamada de uma skill
- **reason**: "commit skill (turn 5)"
- **expires**: {"type": "turn_end"}

```python
# Skills grant permissions like this:
session['permissions']['Bash(git status)'] = {
    'allowed': True,
    'source': 'skill',
    'reason': 'commit skill (turn 5)',
    'expires': {'type': 'turn_end'}
}
```

## Fluxo de snapshot e restauração

As skills preservam as aprovações do usuário com o padrão **snapshot → concessão → restauração**:

1

### 📸 Snapshot

Antes de conceder as permissões da skill, salva o estado atual:

snapshot = deepcopy(session['permissions'])

2

### ➕ Concessão

Acrescenta as permissões da skill às já existentes:

session['permissions']['Bash(git *)'] = {...}

3

### ⚡ Execução

O agente roda com as permissões do usuário e da skill ativas

4

### 🔄 Restauração

Quando o turno termina, restaura o snapshot:

session['permissions'] = snapshot

### Resultado: as aprovações do usuário nunca se perdem

- As aprovações da sessão são preservadas entre chamadas de skills
- As permissões da skill são adicionadas e removidas sem deixar rastro
- Nenhuma permissão vaza de um turno para outro
- Ciclo de vida das permissões previsível e testável

## Exemplo de skill

```yaml
---
name: commit
description: Create git commits with good messages
tools:
  - Bash(git status)
  - Bash(git diff *)
  - Bash(git commit *)
  - Bash(git add *)
  - read_file
  - glob
---

Create a well-formatted git commit for staged changes.

1. Check status: `git status`
2. Review changes: `git diff --staged`
3. Create commit with descriptive message
```

O usuário digita: `/commit` → comandos git aprovados automaticamente → commit criado → permissões restauradas

## Padrões de permissão

As skills aceitam padrões flexíveis para as permissões de ferramentas:

### Correspondência exata

`Bash(git status)`

Corresponde só a "git status"

### Curinga nos argumentos

`Bash(git diff *)`

Qualquer comando git diff

### Prefixo de comando

`Bash(git *)`

Todos os comandos git

### Nome da ferramenta

`read_file`

Qualquer chamada de read_file

```yaml
tools:
  - Bash(git status)         # Exact: only "git status"
  - Bash(git diff *)         # Wildcard: any git diff command
  - Bash(git *)              # Prefix: all git commands
  - read_file                # Tool name (any arguments)
  - glob                     # Tool name
  - grep                     # Tool name
```

## Modelo de segurança: só um turno

### Expiração por turno

Turno 3: o usuário aprova write para a sessão (por ferramenta)

permissions['write'] = {source: 'user', expires: 'session_end'}

- Turno 5: skill /commit chamada
- → Snapshot feito (write salvo)
- → Concessão: permissions['bash'] = {source: 'skill', when: {command: 'git *'}, expires: 'turn_end'}

- Durante o turno 5:
- → git status ✓ (permissão da skill com when:{command: 'git *'})
- → write("foo.txt") ✓ (permissão do usuário, por ferramenta)

- O turno 5 termina (@on_complete):
- → Restaura o snapshot
- → permissões de bash removidas ✓
- → write preservado ✓

- Turno 6: operação normal
- → comandos bash precisam de aprovação ✗
- → write ainda funciona ✓

## Como criar skills

### No projeto (.co/skills/)

```bash
mkdir -p .co/skills/deploy
cat > .co/skills/deploy/SKILL.md <<'EOF'
---
name: deploy
description: Deploy to PyPI
tools:
  - Bash(pytest *)
  - Bash(python -m build)
  - Bash(python -m twine *)
---

Deploy package to PyPI after running tests.

1. Run tests to ensure quality
2. Build the package
3. Upload to PyPI
EOF
```

### No usuário (~/.co/skills/)

```bash
mkdir -p ~/.co/skills/review
cat > ~/.co/skills/review/SKILL.md <<'EOF'
---
name: review
description: Code review workflow
tools:
  - Bash(git diff *)
  - Bash(git log *)
  - read_file
  - glob
  - grep
---

Review recent code changes and provide feedback.

1. Check recent commits
2. Review diffs
3. Identify issues and suggestions
EOF
```

## Relacionados

### Permissões

Visão geral completa do sistema de permissões

### Conceitos de skills

Documentação detalhada sobre skills
