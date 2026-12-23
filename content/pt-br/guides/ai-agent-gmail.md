---
title: "Conectar um agente de IA ao Gmail e ao Outlook | ConnectOnion"
description: "Conecte um agente de IA ao Gmail com co auth google ou ao Outlook com co auth microsoft. Sem registrar app OAuth: o agente lê, busca, envia e responde com co gmail e co outlook."
heading: "Como conectar um agente de IA ao Gmail e ao Outlook"
lead: "Conecte um agente de IA ao Gmail com co auth google ou ao Outlook com co auth microsoft. Sem registrar app OAuth: o agente lê, busca, envia e responde com co gmail e co outlook."
source: "f1b79e9ab246"
anchors: ["install-and-sign-in","connect-the-account","read-and-search-mail","send-and-reply","use-the-calendar","faq","do-i-need-to-register-an-oauth-app","can-the-agent-draft-without-sending","how-does-an-agent-written-in-python-use-it","can-i-use-more-than-one-google-account","related"]
---

Execute `co auth google` para o Gmail ou `co auth microsoft` para o Outlook. O consentimento passa pelo app OAuth da OpenOnion, então você não registra um app próprio, e as credenciais ficam salvas somente no seu computador. Depois disso, qualquer agente que consiga usar um shell pode listar, ler, buscar, enviar e responder com `co gmail` ou `co outlook`. Os dois também dão acesso à agenda.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale e faça login

Instale o pacote e crie a identidade do agente.

```bash
pip install connectonion
co init
```

## 2. Conecte a conta

Escolha o provedor. Cada comando abre uma única vez a página de consentimento dele.

```bash
co auth google       # Gmail, Calendar, Drive, YouTube
co auth microsoft    # Outlook mail, contacts, calendar
```

## 3. Leia e busque e-mails

As listagens são numeradas. Para usar o número de uma linha, passe junto o ID da listagem impresso ao lado.

```bash
co gmail inbox --unread
co gmail search "from:billing@example.com newer_than:7d"
co gmail read 2 --listing <listing-id>
co outlook inbox
co outlook search "invoice"
```

## 4. Envie e responda

O Outlook pode agendar um envio com `--at` e cancelá-lo antes que ele saia.

```bash
co gmail send alice@example.com "Weekly report" "Attached." --attach report.pdf
co gmail reply <message-id> "Thanks, on it."
co outlook send bob@example.com "Tomorrow" "See you at 10." --at +2h
```

## 5. Use a agenda

Os mesmos logins valem para o Google Calendar (com links do Meet) e para a agenda do Outlook (com reuniões do Teams).

```bash
co gcalendar today
co gcalendar free 2026-09-28 --minutes 30
co outlook calendar today
```

## Perguntas frequentes

### Preciso registrar um app OAuth?

Não. `co auth google` e `co auth microsoft` usam os apps OAuth da OpenOnion. As credenciais voltam criptografadas para uma chave de uso único gerada pela sua CLI e ficam salvas somente no seu computador.

### O agente pode escrever um rascunho sem enviar?

Sim. `co gmail draft create` cria um rascunho não enviado, e `co gmail draft send` exige um token de revisão ou uma confirmação interativa.

### Como um agente escrito em Python usa isso?

Ele pode chamar os mesmos comandos `co` por uma ferramenta de shell ou usar as ferramentas de Gmail e Outlook do Python SDK do ConnectOnion.

### Posso usar mais de uma conta do Google?

Sim. As credenciais são salvas no arquivo env selecionado. Coloque `--env-file /absolute/path/.env` antes de um comando para usar o arquivo de um projeto específico.

## Veja também

- [Referência do co gmail](/cli/gmail)
- [Referência do co outlook](/cli/outlook)
- [Referência do co gcalendar](/cli/gcalendar)
- [Dar acesso ao Gmail ao Claude Code](/guides/claude-code-gmail)

Atualizado em 2026-09-26. Comandos verificados no ConnectOnion 1.8.8.
