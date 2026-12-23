---
title: "Integração da Microsoft com agentes de IA | ConnectOnion"
description: "Envie e-mails pelo Outlook e leia eventos da agenda com seus agentes de IA. Configuração em 30 segundos. Aprenda a usar a integração com a Microsoft no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "Integração com a Microsoft"
source: "bcd92e695031"
anchors: ["quick-start","what-happens","prerequisites","what-gets-saved","security-notes","permissions-requested","privacy-first","using-microsoft-oauth-in-agents","send-email-via-outlook","read-calendar-events","outlook-tool-methods","microsoft-calendar-tool-methods","troubleshooting","not-authenticated-with-openonion","authorization-timeout","credentials-not-working","revoke-access","google-vs-microsoft"]
---

Envie e-mails pelo Outlook e leia eventos da agenda com seus agentes de IA. Configuração em 30 segundos.

## Início rápido

```bash
co auth microsoft
```

### O que acontece:

1. Um callback temporário em `127.0.0.1` é iniciado com uma chave de criptografia efêmera
2. O navegador abre a tela de consentimento OAuth da Microsoft
3. Você autoriza as permissões de e-mail e agenda
4. O resultado criptografado volta direto para a CLI; só depois do sucesso as credenciais são salvas no `.env` local e no `~/.co/keys.env` global
5. As ferramentas do Outlook e da agenda já podem ser usadas

É só isso. Agora seus agentes podem enviar e-mails pelo Outlook e ler sua agenda da Microsoft.

## Pré-requisitos

Antes de executar `co auth microsoft`, você precisa se autenticar na OpenOnion:

```bash
co auth
```

Isso cria sua `OPENONION_API_KEY`, necessária para o OAuth da Microsoft funcionar.

## O que é salvo

Depois de uma autenticação bem-sucedida, seu arquivo `.env` contém:

```bash
# Microsoft OAuth Credentials
MICROSOFT_ACCESS_TOKEN=eyJ0eXAi...
MICROSOFT_REFRESH_TOKEN=0.ATcA...
MICROSOFT_TOKEN_EXPIRES_AT=2025-12-31T23:59:59
MICROSOFT_SCOPES=Mail.Read,Mail.Send,Calendars.Read,Calendars.ReadWrite
MICROSOFT_EMAIL=your.email@outlook.com
```

### Notas de segurança

- As credenciais são salvas no `.env` local e em `~/.co/keys.env`
- As permissões do arquivo são definidas como `0600` (leitura e gravação só para o dono) em sistemas Unix
- O oo-api não guarda nenhum token da Microsoft nem dados de credenciais criptografados
- A renovação usa um proxy de backend sem estado; os tokens rotacionados são salvos pela CLI nos arquivos env locais
- Você pode revogar o acesso a qualquer momento nas configurações da conta Microsoft

## Permissões solicitadas

Quando você executa `co auth microsoft`, pedimos estes escopos da API Microsoft Graph:

| Escopo | Finalidade | O que os agentes podem fazer |
| --- | --- | --- |
| Mail.Read | Ler os e-mails do usuário | Ler a caixa de entrada, buscar e-mails |
| Mail.Send | Enviar e-mails em seu nome | Enviar e-mails pelo Outlook |
| Calendars.Read | Ler eventos da agenda | Ler sua agenda para verificar a disponibilidade |
| Calendars.ReadWrite | Criar/alterar eventos | Criar e atualizar eventos da agenda |
| User.Read | Obter seu perfil | Identificar qual conta Microsoft está conectada |

### Privacidade em primeiro lugar

Só pedimos as permissões necessárias. Não podemos:

- ✕ Excluir seus e-mails
- ✕ Acessar seu OneDrive ou outros serviços
- ✕ Acessar seus contatos além do perfil básico

## Usar o OAuth da Microsoft em agentes

Depois da autenticação, seus agentes podem usar ferramentas da Microsoft:

### Enviar e-mail pelo Outlook

```python
from connectonion import Agent, Outlook

outlook = Outlook()

agent = Agent(
    "Outlook Assistant",
    tools=[outlook]
)

agent.input("Send an email to alice@example.com saying hello")
```

### Ler eventos da agenda

```python
from connectonion import Agent, MicrosoftCalendar

calendar = MicrosoftCalendar()

agent = Agent(
    "Calendar Assistant",
    tools=[calendar]
)

agent.input("What's on my calendar this week?")
```

## Métodos da ferramenta Outlook

A ferramenta `Outlook` oferece estes recursos:

```python
from connectonion import Outlook

outlook = Outlook()

# Reading emails
outlook.read_inbox(last=10, unread=False)  # Get recent inbox emails
outlook.get_sent_emails(max_results=10)    # Get sent emails
outlook.search_emails("quarterly report")   # Search all emails
outlook.get_email_body(email_id)           # Get full email content

# Sending emails
outlook.send(to="alice@example.com", subject="Hello", body="Hi there!")
outlook.send(to="alice@example.com", subject="Hello", body="Hi!", cc="bob@example.com")
outlook.reply(email_id, body="Thanks for your message")

# Actions
outlook.mark_read(email_id)     # Mark email as read
outlook.mark_unread(email_id)   # Mark email as unread
outlook.archive_email(email_id) # Move to archive folder

# Stats
outlook.count_unread()          # Count unread emails in inbox
outlook.get_my_email()          # Get connected Microsoft email address
```

## Métodos da ferramenta Microsoft Calendar

A ferramenta `MicrosoftCalendar` oferece:

```python
from connectonion import MicrosoftCalendar

calendar = MicrosoftCalendar()

# Reading events
calendar.list_events(days_ahead=7, max_results=20)  # Get upcoming events
calendar.get_today_events()                          # Get today's events
calendar.get_event(event_id)                         # Get event details

# Creating events
calendar.create_event(
    title="Team Meeting",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    description="Weekly sync",
    attendees="alice@example.com,bob@example.com",
    location="Conference Room A"
)

# Create Teams meeting (with auto-generated meeting link)
calendar.create_teams_meeting(
    title="Project Sync",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    attendees="alice@example.com,bob@example.com"
)

# Updating & deleting
calendar.update_event(event_id, title="Updated Title")
calendar.delete_event(event_id)

# Meetings & availability
calendar.get_upcoming_meetings(days_ahead=7)   # Get events with attendees
calendar.find_free_slots("2025-01-15", duration_minutes=60)  # Find free time
calendar.check_availability("2025-01-15 14:00")  # Check if specific time is free
```

## Solução de problemas

### "Not authenticated with OpenOnion"

Você precisa executar `co auth` primeiro para obter sua `OPENONION_API_KEY`:

```bash
co auth
co auth microsoft
```

### Tempo de autorização esgotado

Se a janela do navegador não concluir a autorização em 5 minutos:

```bash
co auth microsoft
```

O comando espera no callback temporário em localhost. O backend não guarda o resultado para consultas posteriores.

### As credenciais não funcionam

Verifique se as credenciais foram salvas corretamente:

```bash
# Check local .env
cat .env | grep MICROSOFT_

# Check global keys
cat ~/.co/keys.env | grep MICROSOFT_
```

Se as credenciais existem mas não funcionam, autentique-se de novo:

```bash
co auth microsoft
```

### Revogar o acesso

Para desconectar sua conta Microsoft:

1. Abra as [permissões da conta Microsoft](https://account.live.com/consent/Manage)
2. Encontre "OpenOnion" e clique em "Remove"

## Google e Microsoft

As duas integrações seguem o mesmo padrão na CLI:

| Recurso | Google | Microsoft |
| --- | --- | --- |
| Comando | co auth google | co auth microsoft |
| E-mail | Gmail | Outlook |
| Agenda | Google Calendar | Microsoft Calendar |
| API | APIs do Google | API Microsoft Graph |
