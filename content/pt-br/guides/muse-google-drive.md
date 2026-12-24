---
title: "Como baixar vídeos grandes do Google Drive para trabalhar com o Muse? | ConnectOnion"
description: "O Muse tem um conector do Google Drive. Para editar uma gravação, baixe o vídeo direto para o disco pela CLI. Basta informar o caminho ao modelo."
heading: "Como baixar vídeos grandes do Google Drive para trabalhar com o Muse?"
lead: "O Muse tem um conector do Google Drive. Para editar uma gravação, baixe o vídeo direto para o disco pela CLI. Basta informar o caminho ao modelo."
source: "f8ecf475a931"
anchors: ["install-connectonion","find-the-recording","save-the-right-file","do-i-need-mcp-or-a-muse-skill","faq","what-if-the-transfer-stops","related"]
---

## 1. Instale o ConnectOnion

Use Python 3.11 ou mais recente. Rode os comandos no seu computador ou peça a um agente com acesso ao terminal dessa máquina. Não verificamos se o chat do Muse consegue executar co. O [Muse Code](https://dev.meta.ai/docs/muse-code) é um agente de programação separado.

```bash
pip install connectonion
co init
co commands
```

## 2. Localize a gravação

Autorize a conta que recebeu o compartilhamento. Troque demo pelo início de uma palavra do nome do arquivo.

```bash
co auth google
co gdrive search "demo"
```

## 3. Salve o vídeo

Ajuste o número da linha e substitua LISTING_ID pelo ID da lista. Procure o arquivo em Downloads.

```bash
co gdrive get 1 --listing LISTING_ID --to ~/Downloads
```

## 4. Preciso de MCP ou de uma skill específica?

A CLI funciona sem servidor MCP. Para Muse e Muse Code, copie a skill compartilhada `connectonion-cli` para `~/.muse/skills/` conforme o [guia de integrações](/guides/muse-integrations). As permissões são concedidas à parte. `co skills link` atende ao Claude Code e ao Codex. [CLI e MCP](/guides/cli-vs-mcp)

## Perguntas frequentes

### E se a conexão cair?

Mantenha o arquivo .part e repita o comando com o mesmo destino. Se a lista venceu, use o ID completo do vídeo no lugar de `1 --listing LISTING_ID`.

## Veja também

- [Google Drive CLI](/cli/gdrive)
- [Muse × Gmail](/guides/muse-gmail)
