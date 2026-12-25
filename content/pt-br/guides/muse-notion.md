---
title: "Como exportar uma página do Notion em Markdown para o Muse? | ConnectOnion"
description: "O Muse tem um conector do Notion. Para comparar versões no computador, abra uma página compartilhada pela CLI de somente leitura."
heading: "Como exportar uma página do Notion em Markdown para o Muse?"
lead: "O Muse tem um conector do Notion. Para comparar versões no computador, abra uma página compartilhada pela CLI de somente leitura."
source: "90562675262a"
anchors: ["install-connectonion","locate-the-project-plan","preview-markdown","do-i-need-mcp-or-a-muse-skill","faq","why-did-a-search-for-a-paragraph-fail","related"]
---

## 1. Instale o ConnectOnion

Use Python 3.11 ou mais recente. Rode os comandos no seu computador ou peça a um agente com acesso ao terminal dessa máquina. Não verificamos se o chat do Muse consegue executar co. O [Muse Code](https://dev.meta.ai/docs/muse-code) é um agente de programação separado.

```bash
pip install connectonion
co init
co commands
```

## 2. Pesquise pelo título

Escolha o workspace e compartilhe a página na autorização. Troque Roadmap por parte do título.

```bash
co auth notion
co notion check
co notion search "Roadmap"
```

## 3. Confira o Markdown

Se o plano não for o primeiro resultado, ajuste a linha. Revise os blocos aninhados antes de salvar ou compartilhar.

```bash
co notion page 1 --md
```

## 4. Preciso de MCP ou de uma skill específica?

A CLI funciona sem servidor MCP. Para Muse e Muse Code, copie a skill compartilhada `connectonion-cli` para `~/.muse/skills/` conforme o [guia de integrações](/guides/muse-integrations). As permissões são concedidas à parte. `co skills link` atende ao Claude Code e ao Codex. [CLI e MCP](/guides/cli-vs-mcp)

## Perguntas frequentes

### Por que a busca não encontra uma frase do texto?

Ela pesquisa apenas títulos de páginas e bancos de dados acessíveis. Confira o compartilhamento.

## Veja também

- [Notion CLI](/cli/notion)
- [Muse × Google Drive](/guides/muse-google-drive)
