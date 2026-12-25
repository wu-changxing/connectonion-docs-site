---
title: "Conectar Hermes Agent ao Google Sheets | ConnectOnion"
description: "Peça primeiro ao Hermes Agent que apenas leia os pedidos. Filtre os pendentes com co gsheet na prévia 1.9.9 e confira a linha antes de fazer alterações."
heading: "Conectar Hermes Agent ao Google Sheets"
lead: "Peça primeiro ao Hermes Agent que apenas leia os pedidos. Filtre os pendentes com co gsheet na prévia 1.9.9 e confira a linha antes de fazer alterações."
source: "c5593c4cba97"
anchors: ["sign-in-once","read-pending-orders","try-this-request-in-hermes-agent","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Em um resumo periódico, peça ao Hermes Agent que avise se a consulta falhar para evitar confundir um erro com uma lista vazia.

## 1. Faça login uma vez

Execute os comandos no terminal do agente e autorize o acesso no navegador. As permissões padrão abrangem Gmail, Agenda, Drive e YouTube. O Planilhas usa o login do Drive e exige a prévia 1.9.9.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 2. Ler pedidos pendentes

Use uma cópia chamada `Orders` com `order` e `status` na primeira linha. Peça ao Hermes Agent que execute apenas a consulta abaixo. Cada objeto JSON traz o número da linha original em `_row`.

```bash
co gsheet read "Orders" --where status=pending
```

## 3. Exemplo de pedido para Hermes Agent

Resuma os pedidos pendentes sem fazer alterações. Se agendar a consulta, use apenas leitura e pare em caso de erro.

## Perguntas frequentes

### Preciso entrar de novo no Planilhas?

No ConnectOnion, execute `co auth google` e autorize o acesso no navegador. O Sheets usa o mesmo login do `co gdrive`.

### Quais comandos alteram a planilha?

`append` e `update` gravam imediatamente, sem prévia. Confira de novo o pedido e o valor de `_row` antes de aprovar.

## Veja também

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Sheets CLI](/cli/gsheet)
- [Hermes Agent × Google Drive](/guides/hermes-agent-google-drive)
- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
