---
title: "Conectar o Claude Code ou o Codex ao Google Sheets | ConnectOnion"
description: "Deixe o Claude Code ou o Codex ler linhas de uma planilha do Google Sheets, adicionar uma linha ou mudar uma célula pelo terminal, sem baixar e reenviar o arquivo."
heading: "Como conectar o Claude Code ou o Codex ao Google Sheets"
lead: "Deixe o Claude Code ou o Codex ler linhas de uma planilha do Google Sheets, adicionar uma linha ou mudar uma célula pelo terminal, sem baixar e reenviar o arquivo."
source: "dedad308f188"
anchors: ["install-the-preview-and-connect-google","find-the-sheet-and-read-it","filter-the-rows","add-a-row-or-change-a-cell","ask-your-agent-and-keep-approval-on-for-writes","faq","can-i-undo-a-change","are-formulas-kept","can-it-create-a-new-sheet","the-stable-release-does-not-have-it-what-can-i-use","do-i-need-a-google-sheets-mcp-server","is-there-a-skill-for-google-sheets","related"]
---

Execute `co auth google` e use o `co gsheet`. Ele lê uma planilha como um objeto JSON por linha e usa a primeira linha como nomes das colunas, então um agente consegue filtrá-la com facilidade. Também pode adicionar uma linha ou mudar células específicas enquanto outras pessoas editam. Adições e mudanças acontecem na hora, sem prévia. O `co gsheet` está na versão prévia 1.9.9, ainda não na versão estável.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale a versão prévia e conecte o Google

`--pre` permite que o pip instale uma versão prévia. O login também vale para Gmail, Drive, Calendar e YouTube.

```bash
pip install --pre connectonion
co init
co skills link
co auth google
```

## 2. Encontre a planilha e leia

Use um link, um ID ou o título exato. A primeira linha precisa conter os nomes das colunas.

```bash
co gsheet list
co gsheet read "Video tracker"
```

![co gsheet --help lista list e read como somente leitura, e append e update como comandos que gravam na planilha na hora](/guides-img/google-sheets.png)

## 3. Filtre as linhas

`_row` em cada resultado é o número da linha de que o `update` precisa.

```bash
co gsheet read "Video tracker" --where status=filming
```

## 4. Adicione uma linha ou mude uma célula

Uma coluna desconhecida é recusada e nada é gravado. Teste primeiro em uma cópia da planilha.

```bash
co gsheet append "Video tracker" --row '{"topic":"Launch","status":"to film"}'
co gsheet update "Video tracker" --row 7 --set status=published
```

## 5. Peça ao seu agente e mantenha a aprovação para gravações

Com estas duas regras, o Claude Code lê sozinho e continua pedindo permissão antes de gravar.

```json
{
  "permissions": {
    "allow": ["Bash(co gsheet list *)", "Bash(co gsheet read *)"]
  }
}
```

## Perguntas frequentes

### Posso desfazer uma alteração?

No Google Sheets, use Arquivo e depois Histórico de versões. O `co gsheet` não tem desfazer.

### As fórmulas são mantidas?

Os valores entram como se você os tivesse digitado: `=SUM(B2:B9)` continua sendo uma fórmula e `1200` vira um número.

### Ele pode criar uma planilha nova?

Não. Crie-a primeiro no Google Sheets.

### A versão estável não tem esse comando. O que posso usar?

O [co gdrive](/guides/claude-code-google-drive) baixa a primeira aba de uma planilha em CSV, o que basta para leitura.

### Preciso de um servidor MCP do Google Sheets?

Não. O `co gsheet` é um comando comum. `co gsheet --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Google Sheets?

Ainda não. Peça ao seu agente para ler `co gsheet --help`, que explica todas as opções.

## Veja também

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Codex × Google Sheets](/guides/codex-google-sheets)
- [Hermes Agent × Google Sheets](/guides/hermes-agent-google-sheets)
- [OpenCode × Google Sheets](/guides/opencode-google-sheets)
- [Grok Bot × Google Sheets](/guides/grok-bot-google-sheets)
- [Referência do co gsheet](/cli/gsheet)
- [Conectar o Claude Code ou o Codex ao Google Drive](/guides/claude-code-google-drive)
- [Conectar o Claude Code ou o Codex ao Gmail](/guides/claude-code-gmail)

Atualizado em 2026-12-23. Executamos o list com o ConnectOnion 1.9.9a5. Os outros comandos foram verificados no texto de ajuda dele.
