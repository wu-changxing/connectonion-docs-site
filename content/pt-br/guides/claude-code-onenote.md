---
title: "Conectar o Claude Code ou o Codex ao OneNote | ConnectOnion"
description: "Deixe o Claude Code ou o Codex listar seus blocos de anotações do OneNote, ler páginas como texto simples e criar novas pelo terminal. As páginas existentes nunca são alteradas."
heading: "Como conectar o Claude Code ou o Codex ao OneNote"
lead: "Deixe o Claude Code ou o Codex listar seus blocos de anotações do OneNote, ler páginas como texto simples e criar novas pelo terminal. As páginas existentes nunca são alteradas."
source: "d6a669739d73"
anchors: ["install-co-and-sign-in","find-a-section","read-a-page","create-a-page","ask-your-agent","faq","can-it-edit-a-page","onenote-refuses-my-sign-in-what-should-i-do","how-does-an-agent-confirm-a-new-page","creating-a-page-timed-out-is-it-lost","do-i-need-a-onenote-mcp-server","is-there-a-skill-for-onenote","related"]
---

Execute `co auth microsoft` uma vez. Depois disso, o Claude Code ou o Codex pode usar o `co onenote` para listar blocos de anotações e seções, ler uma página como texto simples e criar uma página nova. Ele nunca altera uma página que já existe. Contas pessoais e corporativas funcionam. Ele não consegue buscar dentro das páginas, então indique uma seção ao agente.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e faça login

Use o login completo. `--core` deixa o OneNote de fora.

```bash
pip install connectonion
co init
co skills link
co auth microsoft
```

## 2. Encontre uma seção

As seções são numeradas em todos os seus blocos de anotações. Os números valem por 15 minutos.

```bash
co onenote ls
co onenote pages 2
```

![co onenote --help lista ls, pages, read e create e informa que create nunca altera uma página existente](/guides-img/onenote.png)

## 3. Leia uma página

Você recebe o texto. Imagens e anexos são citados pelo nome, não baixados.

```bash
co onenote read 1
```

## 4. Crie uma página

Com o número de uma seção, o comando mostra o bloco de anotações e a seção e pede sua confirmação.

```bash
co onenote create 2 "Week 5" "Results went here."
```

## 5. Peça ao seu agente

Por exemplo: "Leia as páginas deste mês na minha seção Notas do laboratório e escreva uma página que liste todas as perguntas em aberto."

## Perguntas frequentes

### Ele pode editar uma página?

Não. Ele só cria páginas novas.

### O OneNote recusa meu login. O que devo fazer?

Execute `co auth microsoft` de novo. Logins antigos podem não incluir o OneNote.

### Como um agente confirma uma página nova?

Ele não consegue responder à pergunta. Peça que use o ID da seção, obtido com `co onenote ls --ids`, que dispensa a pergunta.

### A criação de uma página excedeu o tempo limite. Ela se perdeu?

Olhe a seção antes de tentar de novo. A Microsoft pode demorar, e a página talvez esteja lá.

### Preciso de um servidor MCP do OneNote?

Não. O `co onenote` é um comando comum. `co onenote --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o OneNote?

Ainda não. Peça ao seu agente para ler `co onenote --help`, que explica todas as opções.

## Veja também

- [Referência do co onenote](/cli/onenote)
- [Conectar o Claude Code ou o Codex ao Outlook](/guides/claude-code-outlook)
- [Conectar o Claude Code ou o Codex ao Obsidian](/guides/claude-code-obsidian)

Atualizado em 2026-12-23. Executamos a listagem de blocos de anotações com uma conta pessoal no ConnectOnion 1.9.9a5. Os outros comandos foram verificados no texto de ajuda.
