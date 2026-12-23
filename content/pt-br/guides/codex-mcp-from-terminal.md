---
title: "Chamar servidores MCP do Codex pelo terminal | ConnectOnion"
description: "Use em qualquer shell, script ou agente os servidores MCP e conectores que você já tem no Codex, com o co mcp. Sem segundo login e sem chamada de modelo."
heading: "Como chamar seus servidores MCP do Codex pelo terminal"
lead: "Use em qualquer shell, script ou agente os servidores MCP e conectores que você já tem no Codex, com o co mcp. Sem segundo login e sem chamada de modelo."
source: "721ae7a70ae3"
anchors: ["install-co-and-sign-in-to-codex","list-your-servers","find-a-tool","call-it","use-it-from-another-agent","faq","can-it-call-the-mcp-servers-i-set-up-in-claude-code","does-it-cost-model-tokens","a-server-shows-notloggedin-what-now","should-i-use-co-mcp-or-co-gmail","related"]
---

Execute `co mcp ls` para ver os servidores MCP e conectores que você já configurou no Codex e `co mcp call` para executar uma das ferramentas deles em qualquer terminal. O Codex guarda as credenciais, então você não faz login de novo, e nenhum modelo é executado. Ferramentas que apenas leem rodam na hora. Ferramentas que alteram algo imprimem uma prévia e precisam de `--yes`. O `co mcp` é experimental.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e entre no Codex

Você precisa do comando `codex` e de pelo menos um conector ou servidor MCP no Codex.

```bash
pip install connectonion
npm install -g @openai/codex
codex login
```

## 2. Liste seus servidores

`codex_apps` reúne os conectores que você ativou no Codex ou no ChatGPT. Os servidores que você mesmo adicionou aparecem com os próprios nomes.

```bash
co mcp ls
```

## 3. Encontre uma ferramenta

Cada linha diz `read-only` ou `acts`.

```bash
co mcp tools codex_apps | grep google_calendar
```

## 4. Chame a ferramenta

Os argumentos são JSON. O primeiro comando lê e roda na hora. O segundo enviaria um e-mail, então ele mostra o que faria e para.

```bash
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
```

![co mcp lista ferramentas do Google Calendar marcadas como read-only ou acts e depois mostra a prévia de um e-mail em vez de enviá-lo](/guides-img/mcp.png)

## 5. Use em outro agente

O Claude Code, o OpenCode ou um script de shell pode executar o mesmo comando, então um conector que você configurou no Codex funciona fora dele.

## Perguntas frequentes

### Ele pode chamar os servidores MCP que configurei no Claude Code?

Não. Ele lê os servidores que o Codex tem. Adicione o servidor com `codex mcp add` para usá-lo aqui.

### Isso gasta tokens de modelo?

Não. Ele inicia o app server do Codex e executa uma ferramenta sem um turno de modelo.

### Um servidor mostra notLoggedIn. E agora?

Execute `codex mcp login <server>`.

### Devo usar o co mcp ou o co gmail?

Use o `co gmail` quando existir um comando `co` para o app; ele não precisa do Codex. Use o `co mcp` para um conector que o `co` não cobre.

## Veja também

- [Referência do co mcp](/cli/mcp)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [Conectar o Codex aos seus apps](/guides/connect-codex-to-apps)

Atualizado em 2026-12-22. As capturas de tela são do ConnectOnion 1.9.9a5 em um Mac. Os comandos foram verificados na ajuda da versão estável 1.9.8.
