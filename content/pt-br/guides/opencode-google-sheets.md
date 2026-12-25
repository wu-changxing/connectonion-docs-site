---
title: "Conectar OpenCode ao Google Sheets | ConnectOnion"
description: "Peça primeiro ao OpenCode que apenas leia os pedidos. Filtre os pendentes com co gsheet na prévia 1.9.9 e confira a linha antes de fazer alterações."
heading: "Conectar OpenCode ao Google Sheets"
lead: "Peça primeiro ao OpenCode que apenas leia os pedidos. Filtre os pendentes com co gsheet na prévia 1.9.9 e confira a linha antes de fazer alterações."
source: "2ecfe33164b0"
anchors: ["sign-in-once","read-pending-orders","try-this-request-in-opencode","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Peça ao OpenCode que mostre o status atual ao lado da proposta para você revisar antes da edição.

## 1. Faça login uma vez

Execute os comandos no terminal do agente e autorize o acesso no navegador. As permissões padrão abrangem Gmail, Agenda, Drive e YouTube. O Planilhas usa o login do Drive e exige a prévia 1.9.9.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 2. Ler pedidos pendentes

Use uma cópia chamada `Orders` com `order` e `status` na primeira linha. Peça ao OpenCode que execute apenas a consulta abaixo. Cada objeto JSON traz o número da linha original em `_row`.

```bash
co gsheet read "Orders" --where status=pending
```

## 3. Exemplo de pedido para OpenCode

Mostre o status atual ao lado da mudança proposta. Peça minha autorização antes de executar comandos de gravação.

## Perguntas frequentes

### Preciso entrar de novo no Planilhas?

No ConnectOnion, execute `co auth google` e autorize o acesso no navegador. O Sheets usa o mesmo login do `co gdrive`.

### Quais comandos alteram a planilha?

`append` e `update` gravam imediatamente, sem prévia. Confira de novo o pedido e o valor de `_row` antes de aprovar.

## Veja também

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Sheets CLI](/cli/gsheet)
- [OpenCode × Google Drive](/guides/opencode-google-drive)
- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
