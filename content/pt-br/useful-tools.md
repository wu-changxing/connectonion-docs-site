---
title: "Ferramentas integradas para agentes de IA | ConnectOnion"
description: "Ferramentas integradas do ConnectOnion: Gmail, Shell, FileTools, BrowserAutomation, Memory, WebFetch, DiffWriter e mais. Copie qualquer ferramenta com co copy <name> para personalizá-la no seu projeto."
heading: "Ferramentas úteis"
lead: "Ferramentas prontas de connectonion.useful_tools"
source: "3bfbb0f505d2"
anchors: ["quick-usage","email","gmail","outlook","agent-emails","calendar","google-calendar","microsoft-calendar","memory-storage","memory","web","webfetch","system","shell","terminal","productivity","todo-list","developer","filetools","readfile","diff-writer","slash-command","codex","customizing-built-in-tools","building-custom-tools"]
---

## Uso rápido

```python
from connectonion import Agent, Gmail, Memory, WebFetch

gmail = Gmail()
memory = Memory()
web_fetch = WebFetch()

agent = Agent(
    "assistant",
    tools=[gmail, memory, web_fetch]
    # Each public method (search_emails, send, write_memory, fetch, ...) becomes a tool
)

agent.input("Search my emails for invoices from last week")
```

### E-mail

Envie e receba e-mails por vários provedores

### Gmail

Integração completa com o Gmail via OAuth

### Outlook

Integração com o e-mail do Microsoft 365

### E-mails do agente

E-mail genérico via SMTP/IMAP

### Agenda

Marque reuniões e gerencie agendas

### Google Calendar

Integração com o Google Calendar

### Microsoft Calendar

Integração com a agenda do Outlook

### Memória e armazenamento

Memória persistente e armazenamento de conhecimento

### Memory

Memória persistente com RAG

### Web

Busque conteúdo da web e interaja com ele

### WebFetch

Busque e analise páginas da web

### Sistema

Operações de sistema e de terminal

### Shell

Execute comandos de shell

### Terminal

Sessões interativas de terminal

### Produtividade

Gerenciamento de tarefas e ferramentas de produtividade

### Todo List

Gerenciamento de tarefas para agentes

### Desenvolvimento

Ferramentas de desenvolvimento e código

### FileTools

Leia e edite arquivos com rastreamento de segurança

### read_file

Leia qualquer arquivo: texto, imagens, PDF, PPTX, DOCX, áudio e vídeo

### Diff Writer

Escreva diffs de código

### Slash Command

Comandos de CLI personalizados

### Codex

Controle o OpenAI Codex pelo app-server nativo dele, com retomada de sessão e aprovação por ação

## Personalizar ferramentas integradas

Precisa modificar uma ferramenta integrada? Copie-a para o seu projeto:

```bash
# Copy a tool to your project
co copy shell

# Copy multiple tools
co copy shell memory gmail
```

```text
✓ Copied: ./tools/shell.py
✓ Copied: ./tools/memory.py
✓ Copied: ./tools/gmail.py
```

Depois, importe da sua cópia local e personalize:

```python
# Before (from package)
from connectonion import Shell

# After (from your copy)
from tools.shell import Shell  # Customize freely!
```

Veja [co copy](/cli) para todos os detalhes.

## Criar ferramentas personalizadas

Qualquer função Python pode ser uma ferramenta. Basta passá-la ao Agent:

```python
def my_custom_tool(query: str) -> str:
    """Search my database for relevant information."""
    return database.search(query)

agent = Agent("assistant", tools=[my_custom_tool])
```

Saiba mais na [documentação de ferramentas](/tools).
