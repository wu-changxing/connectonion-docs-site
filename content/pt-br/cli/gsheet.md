---
title: "Google Sheets CLI (gsheet CLI) para ler, adicionar e atualizar linhas | ConnectOnion"
description: "No terminal ou com um agente de IA, liste planilhas, leia JSON com nomes de coluna como chaves, filtre com --where, adicione linhas e edite células. Só na prévia 1.9.9."
heading: "Google Sheets CLI (co gsheet)"
source: "e0b5d536e958"
anchors: ["gsheet-cli-quick-start","commands","use-it-from-claude-code-codex-or-another-agent","gsheet-cli-vs-google-sheets-mcp-gws","faq","is-there-a-gsheet-cli-which-version-do-i-need","do-i-need-a-google-cloud-project","see-also"]
---

## Início rápido da gsheet CLI

Instale a prévia 1.9.9 e faça login no navegador. Se já usa `co gdrive`, pule o comando `co auth google`.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## Comandos

Informe o URL, o ID ou o título exato. Aqui usamos a planilha de pedidos `Orders`. Os cabeçalhos são as chaves do JSON de cada linha. Com `--range`, você recebe os valores brutos das linhas.

```bash
co gsheet read "Orders" --tab Sales
co gsheet read "Orders" --range A1:F50
co gsheet read "Orders" --where status=pending
```

Confira o pedido e use o número da linha que aparece em `_row`. **`append` e `update` gravam imediatamente, sem prévia.** Teste os exemplos separadamente em uma cópia e troque `7` pelo número conferido.

```bash
co gsheet append "Orders" --row '{"order":"DD-001","status":"pending"}'
co gsheet update "Orders" --row 7 --set status=shipped
```

- Uma planilha é uma URL, um ID ou um título exato. Um título que corresponde a mais de uma planilha é recusado, com os IDs delas.
- `read` imprime um objeto JSON por linha, com `_row`, o número de linha que você passa ao `update`. Linhas vazias ficam de fora. `--range A1:F50` lê linhas simples em vez disso.
- `append` e `update` usam os nomes de coluna da linha 1. Uma coluna desconhecida é recusada e nada é gravado. `update` altera só as células indicadas com `--set`, e a linha 1 não pode ser alterada com ele.
- Os valores entram como se fossem digitados na planilha, então `=SUM(B2:B9)` continua sendo uma fórmula e `1200` vira um número.

## Como usar com Claude Code, Codex ou outro agente

Peça ao agente que mostre os pedidos pendentes com os números das linhas e aguarde sua aprovação antes de mudar o status.

## gsheet CLI em comparação com Google Sheets MCP e gws

Um agente com acesso ao terminal pode executar `co gsheet` diretamente. Para o Google Sheets MCP, confira qual servidor o cliente usa. A ferramenta comunitária `gws` exige um projeto do Google Cloud para OAuth.

## Perguntas frequentes

### Existe uma CLI gsheet? Qual versão preciso instalar?

Sim. Apenas a prévia 1.9.9 do ConnectOnion inclui `co gsheet`.

### Preciso de um projeto do Google Cloud?

No ConnectOnion, execute `co auth google` e autorize o acesso no navegador. O Sheets usa o mesmo login do `co gdrive`.

## Veja também

- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
