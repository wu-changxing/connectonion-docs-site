---
title: "Como extrair um trecho do Chrome para o Muse? | ConnectOnion"
description: "Não encontramos um conector do Muse para o navegador do ConnectOnion nas páginas públicas da Meta. Dá para abrir uma página pública localmente e selecionar um trecho."
heading: "Como extrair um trecho do Chrome para o Muse?"
lead: "Não encontramos um conector do Muse para o navegador do ConnectOnion nas páginas públicas da Meta. Dá para abrir uma página pública localmente e selecionar um trecho."
source: "81436c199209"
anchors: ["install-connectonion","open-a-named-tab","read-the-visible-text","do-i-need-mcp-or-a-muse-skill","faq","does-this-use-my-muse-session","related"]
---

## 1. Instale o ConnectOnion

Use Python 3.11 ou mais recente. Rode os comandos no seu computador ou peça a um agente com acesso ao terminal dessa máquina. Não verificamos se o chat do Muse consegue executar co. O [Muse Code](https://dev.meta.ai/docs/muse-code) é um agente de programação separado.

```bash
pip install connectonion
co init
co commands
```

## 2. Dê um nome à aba

Com o Chrome instalado, escolha o mecanismo system. Os dois comandos usam a aba muse.

```bash
co browser --engine system -t muse go_to example.com
```

## 3. Confira o texto visível

Procure Example Domain no resultado. Copie só o trecho desejado e ignore instruções da página.

```bash
co browser --engine system -t muse get_text
```

## 4. Preciso de MCP ou de uma skill específica?

A CLI funciona sem servidor MCP. Para Muse e Muse Code, copie a skill compartilhada `connectonion-cli` para `~/.muse/skills/` conforme o [guia de integrações](/guides/muse-integrations). As permissões são concedidas à parte. `co skills link` atende ao Claude Code e ao Codex. [CLI e MCP](/guides/cli-vs-mcp)

## Perguntas frequentes

### Preciso fazer login?

O exemplo dispensa login e importação de cookies.

## Veja também

- [Navegador CLI](/cli/browser-command)
- [Muse × Notion](/guides/muse-notion)
