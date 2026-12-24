---
title: "Plugin system_reminder: lembretes para agentes | ConnectOnion"
description: "Injete orientações contextuais nos resultados das ferramentas. Aprenda a usar o system_reminder no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "system_reminder"
lead: "Injete orientações contextuais nos resultados das ferramentas"
source: "052741f173b3"
anchors: ["what-it-does","example-after-writing-code","quick-start","how-it-works","reminder-categories","reminder-file-format","frontmatter-fields","customizing","design-principles","gentle-not-forceful","contextual-not-spammy","events-used","source"]
---

## O que ele faz

O plugin `system_reminder` injeta orientações contextuais nos resultados das ferramentas para direcionar o comportamento do agente, sem chamadas extras de API.

### Exemplo: depois de escrever código

```text
write_file("app.py", code)
    ↓
Result: "File written successfully"
    ↓
With system reminder: "File written successfully

    <system-reminder>
    Consider running tests to verify your changes.
    This is a gentle reminder - ignore if not applicable.
    </system-reminder>"
```

## Início rápido

```python
from connectonion import Agent
from connectonion.useful_plugins import system_reminder

agent = Agent("assistant", tools=[write_file], plugins=[system_reminder])
```

Quer personalizar? Execute [`co copy system_reminder`](/cli) para ter uma cópia editável com os lembretes integrados.

## Como funciona

```
┌─────────────────────────────────────────────┐
│          SYSTEM REMINDER FLOW                │
├─────────────────────────────────────────────┤
│                                             │
│  1. Tool executes (e.g., write_file)        │
│                 ↓                           │
│  2. after_each_tool event fires             │
│                 ↓                           │
│  3. Plugin checks triggers:                 │
│     - tool name matches?                    │
│     - path pattern matches?                 │
│                 ↓                           │
│  4. If match: append system reminder        │
│                 ↓                           │
│  5. LLM sees result + system reminder       │
│                                             │
└─────────────────────────────────────────────┘
```

## Categorias de lembretes

Com base nos padrões do Claude Code, os lembretes do sistema se dividem em cinco categorias:

| Categoria | Finalidade | Exemplo |
| --- | --- | --- |
| Empurrões no fluxo | Sugestões leves de boas práticas | "Consider running tests" |
| Notificações de estado | Informar sobre mudanças de estado | "You exited plan mode" |
| Eventos externos | Reagir a mudanças externas | "File was modified by linter" |
| Próximos passos | Orientar o que fazer em seguida | "Verify your implementation" |
| Injeção de contexto | Fornecer informações relevantes | "This file contains secrets" |

## Formato do arquivo de lembrete

Cada lembrete do sistema é um arquivo Markdown com frontmatter YAML:

```markdown
---
name: test-reminder
triggers:
  - tool: write_file
    path_pattern: "*.py"
---

<system-reminder>
Consider running tests to verify your changes.
This is a gentle reminder - ignore if not applicable.
</system-reminder>
```

### Campos do frontmatter

| Campo | Obrigatório | Descrição |
| --- | --- | --- |
| `name` | Sim | Identificador único |
| `triggers` | Sim | Lista de condições de disparo |
| `triggers[].tool` | Não | Nome da ferramenta a corresponder |
| `triggers[].path_pattern` | Não | Padrão(ões) glob para caminhos de arquivo |
| `triggers[].command_pattern` | Não | Padrão(ões) glob para comandos |

## Personalização

Copie o plugin e os lembretes integrados para o seu projeto:

```bash
co copy system_reminder
```

```text
✓ Copied: ./plugins/system_reminder.py
✓ Copied: ./prompts/system-reminders/
```

Isso cria:

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

Depois importe da sua cópia local e adicione novos lembretes:

```python
from plugins.system_reminder import system_reminder
agent = Agent("assistant", plugins=[system_reminder])
```

## Princípios de design

### Leve, sem forçar

- ✓ "Considere rodar os testes"
- ✗ "Você PRECISA rodar os testes agora"

### Contextual, sem excesso

Dispara só quando é relevante, não depois de cada chamada de ferramenta

## Eventos usados

| Evento | Manipulador | Finalidade |
| --- | --- | --- |
| `after_each_tool` | inject_reminder | Acrescentar o lembrete correspondente ao resultado da ferramenta |

## Código-fonte

`connectonion/useful_plugins/system_reminder.py`

```python
# The plugin is just a list of event handlers
system_reminder = [inject_reminder]
```
