---
title: "Conectar o Claude Code ou o Codex ao Google Calendar | ConnectOnion"
description: "Deixe o Claude Code ou o Codex ler seu Google Calendar (Google Agenda), achar horários livres e criar eventos ou links do Meet. Toda alteração mostra uma prévia até você confirmar."
heading: "Como conectar o Claude Code ou o Codex ao Google Calendar"
lead: "Deixe o Claude Code ou o Codex ler seu Google Calendar (Google Agenda), achar horários livres e criar eventos ou links do Meet. Toda alteração mostra uma prévia até você confirmar."
source: "781012be1678"
anchors: ["install-co-and-connect-google","read-your-calendar","preview-an-event","create-it","ask-your-agent","faq","why-does-free-time-look-wrong","can-it-see-other-people39s-calendars","can-it-delete-events","does-it-support-outlook-calendars","how-is-this-different-from-google-calendar39s-mcp-server","is-there-a-skill-for-google-calendar","related"]
---

Execute `co auth google` uma vez. Depois disso, o Claude Code ou o Codex pode usar o `co gcalendar` para ler os eventos de hoje, achar horários livres e criar eventos com link do Google Meet. Criar, alterar e excluir mostram apenas uma prévia até o comando incluir `--yes`, então você pode conferir antes a data e o fuso horário.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e conecte o Google

O mesmo login vale para Gmail, Drive e YouTube.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Leia sua agenda

Estes comandos não alteram nada. O `co gcalendar` trabalha somente com a sua agenda principal.

```bash
co gcalendar today
co gcalendar list --days 7
```

## 3. Veja a prévia de um evento

Um horário sem offset de fuso é interpretado como UTC. Acrescente o seu, como `+11:00` para Sydney no verão, ou o evento cai na hora errada.

```bash
co gcalendar create "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00
```

![co gcalendar create imprime uma prévia com o título e os horários em UTC e informa que nada foi alterado](/guides-img/google-calendar.png)

## 4. Crie o evento

Execute o mesmo comando com `--yes`. Para uma videochamada, use `meet`, que envia um convite por e-mail a cada participante.

```bash
co gcalendar meet "Design review" 2027-01-12T11:00:00+11:00 2027-01-12T12:00:00+11:00 --attendees sam@example.com --yes
```

## 5. Peça ao seu agente

Diga o fuso horário no pedido: "Ache 30 minutos livres na tarde de terça-feira, no horário de Sydney, e me mostre o evento antes de criá-lo."

## Perguntas frequentes

### Por que os horários livres parecem errados?

`co gcalendar free` verifica das 09:00 às 17:00 UTC, que é fim de tarde e noite em Sydney. Para horários locais, peça ao agente que liste os eventos do dia e calcule os intervalos.

### Ele vê a agenda de outras pessoas?

Não. Ele lê a sua agenda principal, então não sabe se um participante está livre.

### Ele pode excluir eventos?

Sim, com `co gcalendar delete` e `--yes`. Sem `--yes`, você vê uma prévia.

### Ele funciona com a agenda do Outlook?

Use `co outlook calendar`; veja o [guia do Outlook](/guides/claude-code-outlook).

### Qual é a diferença em relação ao servidor MCP do Google Calendar?

Um servidor MCP é configurado em cada cliente. O `co gcalendar` é um único comando que qualquer agente com shell pode executar. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Google Calendar?

Sim, a `co-google`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co gcalendar`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [CLI do Google Calendar](/cli/gcalendar)
- [Conectar o Claude Code ou o Codex ao Gmail](/guides/claude-code-gmail)
- [Conectar o Claude Code ou o Codex ao Outlook](/guides/claude-code-outlook)

Atualizado em 2026-12-22. As capturas de tela são do ConnectOnion 1.9.9a5 em um Mac. Os comandos foram verificados na ajuda da versão estável 1.9.8.
