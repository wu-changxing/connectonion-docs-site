---
title: "Conectar o Claude Code ou o Codex ao Notion sem servidor MCP | ConnectOnion"
description: "Escolha quais páginas do Notion seu agente pode ver e deixe o Claude Code ou o Codex buscar, ler e consultar bancos de dados com o co notion. Sem servidor MCP."
heading: "Conectar o Claude Code ou o Codex ao Notion sem servidor MCP"
lead: "Escolha quais páginas do Notion seu agente pode ver e deixe o Claude Code ou o Codex buscar, ler e consultar bancos de dados com o co notion. Sem servidor MCP."
source: "3e22540740db"
anchors: ["install-co-and-choose-pages","check-what-it-can-see","search-and-read","query-a-database","ask-your-agent","faq","can-it-search-inside-pages","can-it-write-to-notion","i-would-rather-paste-a-token-can-i","how-is-this-different-from-notion39s-mcp-server","is-there-a-skill-for-notion","related"]
---

Execute `co auth notion` e escolha as páginas que quer compartilhar. Depois disso, o Claude Code ou o Codex pode buscar títulos de páginas, ler páginas e consultar bancos de dados com o `co notion`. Ele vê apenas o que você selecionou e as páginas abaixo delas. A versão estável lê o Notion; criar e editar páginas está na versão prévia 1.9.9.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e escolha as páginas

O Notion abre no seu navegador. Escolha um workspace, clique em Select pages e permita o acesso. Execute o comando de novo mais tarde para compartilhar mais páginas.

```bash
pip install connectonion
co init
co skills link
co auth notion
```

## 2. Verifique o que ele pode ver

Uma lista vazia normalmente significa que nenhuma página foi compartilhada, não que algo está quebrado.

```bash
co notion check
co notion pages
```

## 3. Busque e leia

A busca olha os títulos, não o texto das páginas. Use o número da linha, um link ou um ID para abrir um resultado.

```bash
co notion search "roadmap"
co notion page 1
```

![co notion --help na versão prévia 1.9.9 lista comandos de leitura e comandos de gravação que mostram uma prévia até você usar --yes](/guides-img/notion.png)

## 4. Consulte um banco de dados

`columns` mostra os nomes reais das colunas. Passe-os ao seu agente para que ele filtre corretamente.

```bash
co notion pages --type database
co notion columns 1
co notion db 1
```

## 5. Peça ao seu agente

Por exemplo: "Use o co notion para ler o banco de dados de projetos e liste tudo o que vence esta semana e está sem responsável."

## Perguntas frequentes

### Ele pode buscar dentro das páginas?

Não. A busca do Notion compara títulos. Peça ao agente que encontre as páginas prováveis pelo título e depois as leia.

### Ele pode gravar no Notion?

Na versão prévia 1.9.9, sim. `create`, `append`, `add` e `update` mostram uma prévia e só alteram o Notion com `--yes`.

### Prefiro colar um token. Posso?

Sim. `co auth notion --paste` aceita um token de conexão interna. Uma conexão interna não vê nada até você dar a ela páginas no Notion.

### Qual é a diferença em relação ao servidor MCP do Notion?

Um servidor MCP é configurado em cada cliente. O `co notion` é um único comando que qualquer agente com shell pode executar. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Notion?

Sim, a `co-notion`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co notion`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [CLI do Notion](/cli/notion)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [Conectar o Claude Code aos seus apps](/guides/connect-claude-code-to-apps)

Atualizado em 2026-12-22. As capturas de tela são do ConnectOnion 1.9.9a5 em um Mac. Os comandos foram verificados na ajuda da versão estável 1.9.8.
