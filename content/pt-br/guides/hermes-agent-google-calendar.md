---
title: "Como conectar o Hermes Agent ao Google Calendar? | ConnectOnion"
description: "Para conectar o Hermes Agent ao Google Calendar, execute co auth google depois da configuração inicial. Em seguida, teste este pedido somente leitura com hermes chat --oneshot -q: “Resuma a próxima reunião e os eventos seguidos, sem intervalo entre eles, para o meu resumo diário.”"
heading: "Como conectar o Hermes Agent ao Google Calendar?"
lead: "Para conectar o Hermes Agent ao Google Calendar, execute co auth google depois da configuração inicial. Em seguida, teste este pedido somente leitura com hermes chat --oneshot -q: “Resuma a próxima reunião e os eventos seguidos, sem intervalo entre eles, para o meu resumo diário.”"
source: "6fb7beda1394"
anchors: ["hermes-agent-google-calendar-cli-mcp-skills","google-calendar","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-google-calendar","can-it-move-a-meeting-by-accident","related"]
---

Para conectar o Hermes Agent ao Google Calendar, execute `co auth google` depois da configuração inicial. Em seguida, teste este pedido somente leitura com `hermes chat --oneshot -q`: “Resuma a próxima reunião e os eventos seguidos, sem intervalo entre eles, para o meu resumo diário.”

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Hermes Agent × Google Calendar: CLI, MCP e skills

Use a CLI como fonte da verdade. Uma skill pode ensinar o fluxo de trabalho, mas cada comando tem sua própria ajuda e pode não ter uma skill dedicada. Um cliente MCP precisa de um servidor compatível. Aqui, o agente executa o mesmo comando de shell que você mesmo pode inspecionar. Instale no terminal que o seu agente usa. Pule o `co init` se você já o executou.

```bash
pip install connectonion
co init
co skills link
```

## 2. Google Calendar

Escolha a conta do Google cuja agenda principal contém as reuniões. Confira o fuso horário exibido antes de fazer planos com base em um intervalo livre.

```bash
co auth google
```

## 3. Confira o resultado no seu terminal

A lista mostra os eventos de hoje. Um dia vazio na agenda principal não diz nada sobre as agendas secundárias.

```bash
co gcalendar today
```

## 4. Configure a descoberta e as aprovações

O Hermes procura skills em `~/.hermes/skills`. Adicione `~/.claude/skills` a `skills.external_dirs` em `~/.hermes/config.yaml`, preservando as entradas existentes.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 5. Verifique com um prompt se a regra se aplica

Procure as skills que começam com co-. Revise o resultado da execução única antes de agendar qualquer coisa. No cron, especifique o comando exato, somente leitura, e pare em caso de erro. Nunca autorize respostas ou alterações em um prompt agendado.

```bash
hermes skills list | grep co-
```

## 6. Experimente com o Hermes Agent

Resuma a próxima reunião e os eventos seguidos, sem intervalo entre eles, para o meu resumo diário.

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co gcalendar today] Summarize the next meeting and any back-to-back events for my daily briefing."
```

## Perguntas frequentes

### Como conectar o Hermes Agent ao Google Calendar?

Execute `co skills link` e depois confira `co gcalendar today` em um terminal antes de pedir ao Hermes Agent que o execute. A lista mostra os eventos de hoje. Um dia vazio na agenda principal não diz nada sobre as agendas secundárias.

### Ele pode mover uma reunião por acidente?

Criar, atualizar e excluir mostram uma prévia da alteração. Revise o ID e os horários do evento antes de repetir o comando com `--yes`.

## Veja também

- [Hermes Agent: todos os apps](/guides/connect-hermes-agent-to-apps)
- [Claude Code × Google Calendar](/guides/claude-code-google-calendar)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co gcalendar](/cli/gcalendar)

Atualizado em 2026-12-23. Verificado na documentação da versão 1.9.8 e na ajuda local da versão prévia co 1.9.8a26. Nada foi executado com contas reais nem com agentes.
