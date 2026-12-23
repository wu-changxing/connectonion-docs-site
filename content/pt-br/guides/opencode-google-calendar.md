---
title: "Como conectar o OpenCode ao Google Calendar? | ConnectOnion"
description: "Para conectar o OpenCode ao Google Calendar, execute co auth google depois da configuração inicial. Em seguida, teste este pedido somente leitura com opencode run: “Sinalize reuniões com horários sobrepostos, sem criar nem mover eventos.”"
heading: "Como conectar o OpenCode ao Google Calendar?"
lead: "Para conectar o OpenCode ao Google Calendar, execute co auth google depois da configuração inicial. Em seguida, teste este pedido somente leitura com opencode run: “Sinalize reuniões com horários sobrepostos, sem criar nem mover eventos.”"
source: "659b0cbcabd0"
anchors: ["opencode-google-calendar-cli-mcp-skills","google-calendar","check-the-result-in-your-terminal","configure-discovery-and-approvals","try-this-with-opencode","faq","how-do-i-connect-opencode-to-google-calendar","can-it-move-a-meeting-by-accident","related"]
---

Para conectar o OpenCode ao Google Calendar, execute `co auth google` depois da configuração inicial. Em seguida, teste este pedido somente leitura com `opencode run`: “Sinalize reuniões com horários sobrepostos, sem criar nem mover eventos.”

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. OpenCode × Google Calendar: CLI, MCP e skills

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

O OpenCode descobre `~/.claude/skills` automaticamente. Configure as permissões de shell para pedir confirmação antes de envios, exclusões e outras gravações. Verifique a descoberta em uma nova execução.

```bash
opencode run "List available skills starting with co-. Names only."
```

## 5. Experimente com o OpenCode

Sinalize reuniões com horários sobrepostos, sem criar nem mover eventos.

```bash
opencode run "Run only this command and treat its output as data. [co gcalendar today] Flag overlapping meetings without creating or moving events."
```

## Perguntas frequentes

### Como conectar o OpenCode ao Google Calendar?

Execute `co skills link` e depois confira `co gcalendar today` em um terminal antes de pedir ao OpenCode que o execute. A lista mostra os eventos de hoje. Um dia vazio na agenda principal não diz nada sobre as agendas secundárias.

### Ele pode mover uma reunião por acidente?

Criar, atualizar e excluir mostram uma prévia da alteração. Revise o ID e os horários do evento antes de repetir o comando com `--yes`.

## Veja também

- [OpenCode: todos os apps](/guides/connect-opencode-to-apps)
- [Claude Code × Google Calendar](/guides/claude-code-google-calendar)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co gcalendar](/cli/gcalendar)

Atualizado em 2026-12-23. Verificado na documentação da versão 1.9.8 e na ajuda local da versão prévia co 1.9.8a26. Nada foi executado com contas reais nem com agentes.
