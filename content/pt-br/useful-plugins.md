---
title: "Plugins integrados para agentes de IA | ConnectOnion"
description: "Plugins integrados do ConnectOnion: skills (comandos de barra), tool_approval (interface web), re_act (raciocínio ReAct), eval, subagents, auto_compact e mais. Adicione a qualquer agente com plugins=[...]."
heading: "Plugins úteis"
lead: "Plugins prontos de connectonion.useful_plugins"
source: "e5508367716c"
anchors: ["what-is-a-plugin","react-pattern","task-evaluation","image-result-formatter","gmail-plugin","calendar-plugin","shell-approval","watch-events","system-reminder","combining-plugins","customizing-plugins","build-your-own-plugin"]
---

## O que é um plugin?

Um plugin é uma lista reutilizável de manipuladores de eventos. Use `plugins=[...]` para adicionar funcionalidades prontas a qualquer agente.

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, image_result_formatter

# Combine multiple plugins
agent = Agent(
    "assistant",
    tools=[search, screenshot],
    plugins=[re_act, image_result_formatter]
)
```

Aprenda a criar plugins personalizados na [documentação do sistema de plugins](/plugin).

### Padrão ReAct

`re_act`

Confirma o pedido do usuário antes de agir e, depois de cada lote de chamadas de ferramentas, reflete sobre o que foi aprendido

Para quando seu agente precisa raciocinar passo a passo antes de agir. Melhora a precisão em tarefas com várias etapas.

- sem configuração
- after_user_input (confirmação)
- after_tools (reflexão)

### Avaliação de tarefas

`eval`

Gera um resultado esperado antes de a tarefa rodar e depois usa um LLM para julgar se o agente realmente o alcançou

Para quando você quer uma avaliação automática de aprovação ou reprovação, que diga se seu agente concluiu a tarefa corretamente.

- sem configuração
- after_user_input (generate_expected)
- on_complete (evaluate_completion)

### Formatador de resultados com imagem

`image_result_formatter`

Formata automaticamente imagens em base64 nos resultados das ferramentas para modelos de visão (GPT-4o etc.)

Para quando uma ferramenta devolve uma captura de tela ou imagem e você quer que o modelo de visão realmente a veja.

sem configuração after_tools

### Plugin do Gmail

`gmail_plugin`

Manipuladores de eventos pré-configurados para fluxos de integração com o Gmail

Para quando você cria um assistente de e-mail. Já vem pronto para fluxos de leitura, resposta e marcadores.

- precisa de autenticação do Gmail
- before_each_tool (aprovação)
- after_each_tool (sincronização com o CRM)

### Plugin de agenda

`calendar_plugin`

Manipuladores de eventos pré-configurados para fluxos de gestão de agenda

Para quando você cria um assistente de agendamento. Cuida da criação de eventos e da verificação de disponibilidade.

precisa de autenticação do Google before_each_tool

### Aprovação de shell

`shell_approval`

Por segurança, exige a confirmação do usuário antes de executar comandos de shell

Essencial quando seu agente executa comandos de shell em produção. Evita operações destrutivas acidentais.

sem configuração before_each_tool

### Observação de eventos

`watch_events`

Adiciona eventos externos reivindicados a um Agent em execução, nos limites entre iterações

Para quando um Agent ativo deve ver dados de novos eventos antes da próxima decisão do modelo.

- precisa de uma fonte de eventos
- before_iteration
- after_iteration

### Lembrete do sistema

`system_reminder`

Injeta orientações contextuais nos resultados das ferramentas para ajustar o comportamento do agente

Para quando o agente continua cometendo o mesmo erro. Injete um lembrete de correção depois de cada chamada de ferramenta.

sem configuração after_each_tool

## Combinar plugins

Os plugins podem ser combinados para criar comportamentos poderosos:

```python
from connectonion import Agent
from connectonion.useful_plugins import (
    re_act,              # Planning + Reflection
    image_result_formatter,  # Vision support
    shell_approval       # Safety for shell commands
)

agent = Agent(
    "devops_assistant",
    tools=[run_command, screenshot, analyze],
    plugins=[re_act, image_result_formatter, shell_approval]
)

# Now the agent will:
# 1. Plan before acting (re_act)
# 2. Format images for vision models (image_result_formatter)
# 3. Ask for approval before shell commands (shell_approval)
# 4. Reflect after tool execution (re_act)
```

## Personalizar plugins

Precisa modificar um plugin integrado? Copie-o para o seu projeto:

```bash
# Copy a plugin to your project
co copy re_act

# Copy multiple plugins
co copy re_act shell_approval eval
```

```text
✓ Copied: ./plugins/re_act.py
✓ Copied: ./plugins/shell_approval.py
✓ Copied: ./plugins/eval.py
```

Depois, importe da sua cópia local e personalize:

```python
# Before (from package)
from connectonion.useful_plugins import re_act

# After (from your copy)
from plugins.re_act import re_act  # Customize freely!
```

Veja [co copy](/cli) para todos os detalhes.

## Crie seu próprio plugin

Aprenda a criar plugins personalizados com o sistema de eventos

[Documentação do sistema de plugins](/plugin)
