---
title: "Conectar o Claude Code ou o Codex ao Google Drive | ConnectOnion"
description: "Deixe o Claude Code ou o Codex encontrar, baixar e enviar arquivos do Google Drive. Documentos do Google Docs chegam em Markdown e planilhas do Google Sheets em CSV, prontos para o agente ler."
heading: "Como conectar o Claude Code ou o Codex ao Google Drive"
lead: "Deixe o Claude Code ou o Codex encontrar, baixar e enviar arquivos do Google Drive. Documentos do Google Docs chegam em Markdown e planilhas do Google Sheets em CSV, prontos para o agente ler."
source: "94827de5c78d"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","find-a-file","download-it","ask-your-agent","upload-the-result","faq","what-format-do-google-files-arrive-in","can-chatgpt-use-this-too","can-the-agent-delete-my-files","can-it-edit-a-cell-in-a-google-sheet","related"]
---

Execute `co auth google` uma vez. Depois disso, o Claude Code ou o Codex pode encontrar arquivos com `co gdrive search`, baixá-los com `co gdrive get` e enviar com `co gdrive put`. Um documento do Google Docs é baixado em Markdown e uma planilha do Google Sheets em CSV, formatos que um agente de código lê diretamente. Você não cria um projeto no Google Cloud.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o ConnectOnion e faça login

Pule o `co init` se você já o executou neste computador.

```bash
pip install connectonion
co init
```

## 2. Conecte sua conta do Google

O mesmo login vale para Gmail, Calendar e YouTube. Se você conectou o Google antes de o Drive ser incluído, execute mais uma vez, porque um login antigo não ganha novos acessos sozinho.

```bash
co auth google
```

## 3. Encontre um arquivo

A busca compara o início das palavras no nome do arquivo. Para um arquivo chamado HelloWorld, "Hello" encontra e "World" não. Ela não procura dentro dos documentos.

```bash
co gdrive search "Q3 budget"
```

## 4. Baixe o arquivo

Use o ID completo do arquivo ou o número da linha junto com o ID da listagem impresso acima das linhas. Um arquivo local que já existe nunca é substituído; a nova cópia ganha um número no nome.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Peça ao seu agente

Vincule as skills e experimente: "baixe o briefing do projeto do meu Drive e transforme-o em uma lista de tarefas".

```bash
co skills link
```

## 6. Envie o resultado

`put` envia na hora, então confira o arquivo antes.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## Perguntas frequentes

### Em que formato chegam os arquivos do Google?

O Docs vira Markdown, o Sheets vira CSV (só a primeira aba) e o Slides e o Drawings viram PDF. Os demais arquivos são baixados sem alteração. Pastas e formulários não podem ser baixados.

### O ChatGPT também pode usar isso?

O Codex pode, porque executa comandos no seu computador. O ChatGPT no navegador não consegue executar o `co`; use lá a conexão dele com o Google Drive.

### O agente pode excluir meus arquivos?

`co gdrive rm` move um arquivo para a lixeira do Drive na hora, e o Drive o exclui depois de 30 dias. Mantenha a aprovação de comandos ligada se não quiser que isso rode sem você.

### Ele pode editar uma célula em uma planilha do Google Sheets?

Não com o `co gdrive`, que trabalha com arquivos inteiros. O [co gsheet](/guides/claude-code-google-sheets), na versão prévia 1.9.9, lê e grava linhas.

## Veja também

- [Referência do co gdrive](/cli/gdrive)
- [Conectar o Claude Code ou o Codex ao Gmail](/guides/claude-code-gmail)
- [Conectar o Claude Code ou o Codex a um Synology NAS](/guides/claude-code-synology)

Atualizado em 2026-12-22. Comandos verificados no texto de ajuda do ConnectOnion 1.9.8.
