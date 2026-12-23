---
title: "Integrar o Gmail a agentes de IA em Python | ConnectOnion"
description: "Leia, busque, organize e analise mensagens do Gmail com uma ferramenta do agente, ou copie a implementação para o seu projeto e personalize."
heading: "Gmail"
lead: "Dê aos seus agentes acesso completo ao Gmail. Leia, busque, organize e analise e-mails."
source: "b0cba9d448ca"
anchors: ["usage","quick-start","setup","from-the-terminal","agent-methods","reading-emails","readinboxlast10-unreadfalse","listinboxlast10-unreadfalse","getsentemailsmaxresults10","getallemailsmaxresults50","getemailbodyemailid","getemailattachmentsemailid","search","listsearchquery-maxresults10","searchemailsquery-maxresults10","actions","markreademailid","markunreademailid","archiveemailemailid","staremailemailid","labels","getlabels","addlabelemailid-label","getemailswithlabellabel-maxresults10","stats","countunread","crm-features","getallcontactsmaxemails500","analyzecontactemail-maxemails50","complete-example","customizing","troubleshooting","missing-gmailreadonly-scope","credentials-not-found"]
---

## Uso

Opção 1: importar diretamente

```python
from connectonion import Gmail

agent = Agent("assistant", tools=[Gmail()])
```

Opção 2: copiar e personalizar

```bash
co copy gmail
```

```python
from tools.gmail import Gmail  # Your local copy
```

## Início rápido

```python
from connectonion import Agent, Gmail

gmail = Gmail()
agent = Agent("assistant", tools=[gmail])

agent.input("Show me my recent emails")
agent.input("Find emails from alice@example.com")
```

## Configuração

Autentique-se com o Google:

```bash
co auth google
```

Agora seu agente pode ler e gerenciar o Gmail.

**Trocar de conta?** Execute `co auth google` de novo para conectar outra conta do Google.

## Pelo terminal

A mesma conta está a um comando de distância: [co gmail](/cli/gmail) usa esta ferramenta por baixo, então você pode ler, responder, enviar e buscar sem escrever um agente:

```bash
co gmail
co gmail read 3
co gmail reply 3 "Sounds good."
co gmail search "from:alice@example.com is:unread"
```

As listagens são numeradas, e os números se referem à sua última listagem. Quando a saída vai para um pipe, ela traz os ids completos das mensagens.

## Métodos do agente

### Ler e-mails

#### read_inbox(last=10, unread=False)

Lê e-mails da caixa de entrada

- `last` - Quantidade de e-mails (padrão: 10)
- `unread` - Só e-mails não lidos (padrão: False)

#### list_inbox(last=10, unread=False)

Faz a mesma busca de `read_inbox`, mas retorna uma lista de **dicts** (id, sender, subject, date, unread) em vez de texto formatado. É o formato que `co gmail` usa para montar a tabela dele, e o que você quer quando vai processar os dados em vez de exibi-los.

- `last` - Quantidade de e-mails (padrão: 10)
- `unread` - Só e-mails não lidos (padrão: False)

#### get_sent_emails(max_results=10)

Obtém os e-mails que você enviou

#### get_all_emails(max_results=50)

Obtém e-mails de todas as pastas (caixa de entrada, enviados, arquivados)

#### get_email_body(email_id)

Obtém o conteúdo completo do e-mail

#### get_email_attachments(email_id)

Lista os anexos (nome do arquivo, tamanho)

### Busca

#### list_search(query, max_results=10)

Usa a mesma sintaxe de busca do Gmail que `search_emails`, mas retorna uma lista de **dicts** (id, sender, subject, date, unread): resultados estruturados que você pode filtrar, ordenar ou passar direto para `get_email_body()`.

#### search_emails(query, max_results=10)

Busca com a sintaxe de consulta do Gmail

Exemplos de consultas:

- "from:alice@example.com"
- "subject:meeting"
- "is:unread has:attachment"
- "after:2024/01/01 before:2024/06/01"

### Ações

#### mark_read(email_id)

Marca o e-mail como lido

#### mark_unread(email_id)

Marca o e-mail como não lido

#### archive_email(email_id)

Arquiva o e-mail (remove da caixa de entrada)

#### star_email(email_id)

Adiciona estrela ao e-mail

### Marcadores

#### get_labels()

Lista todos os marcadores do Gmail

#### add_label(email_id, label)

Adiciona um marcador ao e-mail

#### get_emails_with_label(label, max_results=10)

Obtém os e-mails com um marcador específico

### Estatísticas

#### count_unread()

Conta os e-mails não lidos

### Recursos de CRM

#### get_all_contacts(max_emails=500)

Extrai dos e-mails todos os contatos, sem repetição

- Extração rápida baseada em regex
- Retorna uma lista de contatos com e-mail e nome

#### analyze_contact(email, max_emails=50)

Analisa um contato específico com um LLM

- Informa contexto do relacionamento, assuntos, padrões e tags
- Exemplo: `gmail.analyze_contact("alice@example.com")`

## Exemplo completo

```python
from connectonion import Agent, Gmail, Memory

gmail = Gmail()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[gmail, memory],
    system_prompt="You help manage emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and save important deadlines to memory")
agent.input("Archive all newsletter emails from this week")
agent.input("Find all emails from alice@example.com about the project")
agent.input("Who are my top 10 most frequent contacts?")
agent.input("Analyze my relationship with bob@company.com")
```

## Personalização

Precisa mudar o comportamento do Gmail? Copie o código-fonte para o seu projeto:

```bash
co copy gmail
```

Depois importe da sua cópia local:

```python
# from connectonion import Gmail  # Before
from tools.gmail import Gmail      # After - customize freely!
```

## Solução de problemas

#### Falta o escopo gmail.readonly

Execute `co auth google`

#### Credenciais não encontradas

Execute `co auth google`
