---
title: "co copy | ConnectOnion"
description: "Copie ferramentas, plugins e templates de prompt integrados para o seu projeto e personalize-os, aprenda com eles ou depure o comportamento deles."
heading: "co copy"
lead: "Copie ferramentas, plugins e templates de prompt integrados para o seu projeto e personalize-os, aprenda com eles ou depure o comportamento deles."
source: "7087fad52e72"
anchors: ["quick-start","why-copy","add-features","modify-behavior","learn","debug","usage","list-available-items","copy-a-tool","copy-a-plugin","copy-a-prompt-template","copy-multiple-items","custom-destination","force-overwrite","available-tools","available-plugins","plugins-with-prompts","after-copying","update-your-imports","customize-the-code","options","examples","customize-gmail-tool","create-custom-plugin","copy-all-email-tools","available-tui-components","available-prompts","available-trust-policies"]
---

**Início rápido:** `co copy --list` para ver o que está disponível e depois `co copy Gmail` para colocar uma ferramenta no seu projeto.

## Início rápido

```bash
# See what is available
co copy --list
# Copy a tool
co copy Gmail
# Copy a plugin
co copy re_act
# Copy a prompt template
co copy coding_agent
```

## Por que copiar?

As ferramentas integradas funcionam muito bem sem nenhum ajuste. Mas às vezes você precisa:

### Adicionar recursos

Estenda a funcionalidade para o seu caso de uso.

### Mudar o comportamento

Altere como uma ferramenta funciona sem fazer fork do pacote inteiro.

### Aprender

Estude os padrões de implementação de ferramentas bem testadas.

### Depurar

Rastreie problemas entrando passo a passo em um código que você controla.

Copiar dá a você controle total sobre o código-fonte.

## Uso

### Listar os itens disponíveis

```bash
co copy --list
```

```text
                    Available Items to Copy
┏━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ Name                   ┃ Type   ┃ Path                      ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
│ gmail                  │ tool   │ gmail.py                  │
│ memory                 │ tool   │ memory.py                 │
│ shell                  │ tool   │ shell.py                  │
│ ...                    │        │                           │
│ re_act                 │ plugin │ re_act.py                 │
│ shell_approval         │ plugin │ shell_approval.py         │
│ coding_agent           │ prompt │ coding_agent/             │
└────────────────────────┴────────┴───────────────────────────┘
```

### Copiar uma ferramenta

```bash
co copy Gmail
```

```text
Creates ./tools/gmail.py in your project.
```

### Copiar um plugin

```bash
co copy re_act
```

```text
Creates ./plugins/re_act.py in your project.
```

### Copiar um template de prompt

```bash
co copy coding_agent
```

```text
prompts/coding_agent/
├── prompts/
│   ├── main.md           # Core agent behavior
│   └── tools/            # Per-tool guidance
│       ├── shell.md
│       ├── read.md
│       ├── write.md
│       └── todo.md
├── assembler.py          # Prompt assembly utility
└── README.md
```

### Copiar vários itens

```bash
co copy Gmail Shell memory re_act
```

### Destino personalizado

```bash
co copy Gmail --path ./my_tools/
```

### Forçar a sobrescrita

```bash
co copy Gmail --force
```

## Ferramentas disponíveis

| Nome | Arquivo | Descrição |
| --- | --- | --- |
| ask_user | ask_user.py | Pede uma resposta ao usuário durante a execução do agente |
| bash | bash.py | Execução de comandos bash (Unix/Mac) |
| diff_writer | diff_writer.py | Edição de arquivos com diffs |
| get_emails | get_emails.py | Busca e-mails na caixa de entrada |
| gmail | gmail.py | Integração com o Gmail (OAuth, envio e recebimento) |
| google_calendar | google_calendar.py | Eventos do Google Calendar |
| memory | memory.py | Memória persistente do agente |
| microsoft_calendar | microsoft_calendar.py | Microsoft Calendar |
| outlook | outlook.py | E-mail do Outlook/Microsoft |
| send_email | send_email.py | Envia e-mails |
| shell | shell.py | Execução de comandos de shell (multiplataforma) |
| slash_command | slash_command.py | Extensão com comandos personalizados |
| terminal | terminal.py | Sessões interativas de terminal |
| todo_list | todo_list.py | Gerenciamento de lista de tarefas |
| web_fetch | web_fetch.py | Ferramenta de web scraping |

## Plugins disponíveis

| Nome | Arquivo | Descrição |
| --- | --- | --- |
| auto_compact | auto_compact.py | Compacta o contexto automaticamente ao se aproximar do limite |
| calendar_plugin | calendar_plugin.py | Integração com o Google Calendar |
| eval | eval.py | Avaliação da conclusão de tarefas |
| gmail_plugin | gmail_plugin.py | Fluxo OAuth do Gmail |
| image_result_formatter | image_result_formatter.py | Tratamento de imagens em Base64 |
| prefer_write_tool | prefer_write_tool.py | Orienta o agente a preferir a ferramenta de escrita ao shell |
| re_act | re_act.py | Padrão de prompt ReAct |
| shell_approval | shell_approval.py | Confirmação do usuário para comandos de shell |
| skills | skills.py | Descobre e carrega skills automaticamente (.co/skills/, .claude/skills/) |
| subagents | subagents.py | Delegação de tarefas a subagentes |
| system_reminder | system_reminder.py | Insere lembretes contextuais nos resultados das ferramentas |
| ui_stream | ui_stream.py | Transmite a saída do agente para a interface |
| ulw | ulw.py | Ultra Light Work: execução contínua e autônoma |

### Plugins com prompts

Alguns plugins incluem arquivos de prompt. Eles são copiados junto automaticamente:

```bash
co copy system_reminder
```

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

## Depois de copiar

### Atualize seus imports

```python
# Before (from package)
from connectonion import Gmail

# After (from your copy)
from tools.gmail import Gmail
```

### Personalize o código

Agora você tem controle total:

```python
# tools/gmail.py — your copy, modify freely!

class Gmail:
    def send(self, to, subject, body):
        # Add your custom logic here
        self.log_to_my_system(to, subject)  # Your addition
        # ... rest of original code
```

## Opções

| Opção | Abreviação | Descrição |
| --- | --- | --- |
| --list | -l | Lista as ferramentas e os plugins disponíveis |
| --path | -p | Caminho de destino personalizado |
| --force | -f | Sobrescreve arquivos existentes |

## Exemplos

### Personalizar a ferramenta do Gmail

```bash
# Copy Gmail tool
co copy gmail

# Edit your copy at tools/gmail.py
```

```python
# agent.py
from tools.gmail import Gmail  # Use your customized version

agent = Agent("emailer", tools=[Gmail()])
```

### Criar um plugin próprio

```bash
# Copy re_act as a starting point
co copy re_act

# Modify plugins/re_act.py for your needs
```

### Copiar todas as ferramentas de e-mail

```bash
co copy gmail outlook
```

## Componentes de TUI disponíveis

| Nome | Arquivo | Descrição |
| --- | --- | --- |
| chat | chat.py | Componente de interface de chat |
| divider | divider.py | Componente de divisor visual |
| dropdown | dropdown.py | Seletor suspenso |
| footer | footer.py | Componente de barra de rodapé |
| fuzzy | fuzzy.py | Componente de busca aproximada (fuzzy) |
| input | input.py | Componente de entrada de texto |
| keys | keys.py | Tratamento de atalhos de teclado |
| pick | pick.py | Componente de seleção de itens |
| providers | providers.py | Seletor de provedor de modelo |
| status_bar | status_bar.py | Componente de barra de status |

## Prompts disponíveis

| Nome | Diretório | Descrição |
| --- | --- | --- |
| coding_agent | coding_agent/ | Template de prompt modular para assistentes de código |
| cc_prompt | cc_prompt/ | Prompt de sistema do Claude Code: 250 trechos de prompt organizados por categoria |

## Políticas de confiança disponíveis

| Nome | Arquivo | Descrição |
| --- | --- | --- |
| trust/open | open.md | Desenvolvimento: permite todas as solicitações |
| trust/careful | careful.md | Testes: lista de permitidos + LLM para desconhecidos |
| trust/strict | strict.md | Produção: somente a lista de permitidos |

Anterior

CLI

co init

Próximo

CLI

co browser
