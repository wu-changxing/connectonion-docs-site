---
title: "CLI de MCP: chame ferramentas MCP pelo terminal (co mcp) | ConnectOnion"
description: "Uma CLI de MCP experimental. Liste e chame, de qualquer shell, os servidores MCP que você já tem no Codex, sem um segundo login e sem um turno do modelo."
heading: "CLI de MCP (`co mcp`)"
source: "d15c5c5c90b9"
anchors: ["reading-and-acting","what-it-needs","measured","errors"]
---

> Experimental. Usa o protocolo app-server do Codex, que o próprio Codex marca como experimental.

Chame pelo terminal os servidores MCP e os conectores de conta que você já tem no Codex (Gmail, Google Calendar, GitHub, Vercel, seus próprios servidores), sem um segundo login e sem um turno do modelo. O Codex guarda todas as credenciais; o co inicia o `codex app-server`, abre uma sessão descartável que nunca entra no seu histórico do Codex e pede que ela execute uma ferramenta.

```bash
co mcp ls                                   # servers, tool counts, auth state
co mcp tools codex_apps                     # one line per tool; read-only ones are marked
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

`codex_apps` é o servidor por trás dos conectores que você ativou no Codex ou no ChatGPT. Um servidor que você adicionou com `codex mcp add` aparece com o próprio nome.

## Ler e agir

Cada ferramenta informa se apenas lê (`readOnlyHint`). Uma ferramenta somente leitura roda na hora e imprime os próprios dados em JSON, sem alterações. Qualquer outra ferramenta (enviar um e-mail, criar uma issue, excluir mensagens) imprime o que faria e só roda com `--yes`:

```bash
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}' --yes
```

## Do que ele precisa

- O `codex` no PATH, com login feito (`codex login`). Os conectores são ativados no Codex ou no ChatGPT; o co não adiciona nenhum nem faz login em nenhum.
- Nada do Claude Code. Os conectores dele no claude.ai (Gmail, Drive, Calendar) só podem ser alcançados por um turno do Claude (`claude -p --allowedTools mcp__claude_ai_Gmail__search_threads …`), que custa uma chamada ao modelo; o co mcp não os chama.

## Medições

Em um Mac, em 2026-10-11 (codex-cli 0.162.1): `codex_apps` listou 537 ferramentas, `gmail.get_profile` respondeu em 3,2 s e `gmail.search_emails` em 1,3 s, com os ids de mensagem e de thread no resultado. A mesma busca no Gmail por `claude -p` com o Haiku 4.5 levou 12,2 s e custou $0.044.

## Erros

| Você vê | Faça |
| --- | --- |
| `Codex is not installed` | `npm install -g @openai/codex && codex login` |
| `Codex has no MCP server named X` | `co mcp ls` |
| `X has no tool named Y` | `co mcp tools X` |
| um servidor mostra `notLoggedIn` | `codex mcp login <server>` |
