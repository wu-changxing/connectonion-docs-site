---
title: "CLI do Google Sheets: ler e atualizar linhas (co gsheet) | ConnectOnion"
description: "Uma CLI do Google Sheets para scripts e agentes de IA: leia linhas de uma planilha em JSON, adicione uma linha ou atualize outra pelos nomes das colunas. Na versão prévia 1.9.9."
heading: "CLI do Google Sheets (`co gsheet`)"
source: "1e2cdb420e0a"
anchors: ["commands"]
---

Leia e grave uma planilha do Google Sheets linha por linha, com a linha de cabeçalho como chave. Assim, um agente pode adicionar uma linha ou mudar um status sem baixar o arquivo inteiro e enviar uma cópia por cima de quem está editando. O comando usa o mesmo login do Google que o `co gdrive`; com acesso apenas de leitura ao Drive, ele consegue ler, mas não gravar.

## Comandos

```bash
co gsheet list                                           # Sheets you can open
co gsheet read "Video tracker" --tab Videos              # JSON rows keyed by the header row
co gsheet read <sheet-id> --where status=filming         # only rows where a column equals a value
co gsheet append <sheet-id> --tab Videos --row '{"topic":"Teaser","status":"to film"}'
co gsheet update <sheet-id> --tab Videos --row 7 --set status=published --set views_7d=1200
```

- Uma planilha é uma URL, um ID ou um título exato. Um título que corresponde a mais de uma planilha é recusado, com os IDs delas.
- `read` imprime um objeto JSON por linha, com `_row`, o número de linha que você passa ao `update`. Linhas vazias ficam de fora. `--range A1:F50` lê linhas simples em vez disso.
- `append` e `update` usam os nomes de coluna da linha 1. Uma coluna desconhecida é recusada e nada é gravado. `update` altera só as células indicadas com `--set`, e a linha 1 não pode ser alterada com ele.
- Os valores entram como se fossem digitados na planilha, então `=SUM(B2:B9)` continua sendo uma fórmula e `1200` vira um número.
