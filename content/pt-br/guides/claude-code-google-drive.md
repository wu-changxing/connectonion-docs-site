---
title: "CLI do Google Drive para Claude Code ou Codex | ConnectOnion"
description: "Use a CLI do Google Drive (CLI gdrive) no Claude Code ou no Codex para enviar e baixar arquivos grandes. Documentos do Google Docs chegam em Markdown; os bytes dos arquivos ficam fora do contexto do modelo."
heading: "Como conectar o Claude Code ou o Codex ao Google Drive"
lead: "Use a CLI do Google Drive (CLI gdrive) no Claude Code ou no Codex para enviar e baixar arquivos grandes. Documentos do Google Docs chegam em Markdown; os bytes dos arquivos ficam fora do contexto do modelo."
source: "8c871e5960c3"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","find-a-file","download-it","ask-your-agent","upload-the-result","faq","is-there-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","what-format-do-google-files-arrive-in","can-chatgpt-use-this-too","can-the-agent-delete-my-files","can-it-edit-a-cell-in-a-google-sheet","how-is-this-different-from-google-drive39s-mcp-server","is-there-a-skill-for-google-drive","related"]
---

Execute `co auth google` uma vez. Depois disso, o Claude Code ou o Codex pode usar esta CLI do Google Drive, também chamada de CLI gdrive: encontrar arquivos com `co gdrive search`, baixá-los com `co gdrive get` e enviar com `co gdrive put`. A CLI lê e grava o arquivo local, então um envio ou download grande não é limitado por um payload MCP nem pela janela de contexto de um modelo. Os downloads são retomados após uma interrupção. Um documento do Google Docs é baixado em Markdown e uma planilha do Google Sheets em CSV, formatos que um agente de código lê diretamente. Você não cria um projeto no Google Cloud.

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

Use o ID completo do arquivo ou o número da linha junto com o ID da listagem impresso acima das linhas. O arquivo é gravado em disco à medida que chega. Se o download for interrompido, execute o mesmo comando de novo para retomar. Um arquivo local que já existe nunca é substituído; a nova cópia ganha um número no nome.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Peça ao seu agente

Vincule as skills e experimente: "baixe o briefing do projeto do meu Drive e transforme-o em uma lista de tarefas".

```bash
co skills link
```

## 6. Envie o resultado

`put` envia o arquivo local na hora com o protocolo de upload retomável do Drive, então confira o arquivo antes.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## Perguntas frequentes

### Existe uma CLI do Google Drive?

O `co gdrive` é uma CLI do Google Drive, também chamada de CLI gdrive. Depois de `co auth google`, você, o Claude Code ou o Codex pode buscar, baixar e enviar pelo terminal.

### Esta CLI gdrive consegue enviar e baixar arquivos grandes?

Sim. `co gdrive get` transmite o download para o disco e retoma após uma interrupção. `co gdrive put` envia a partir do arquivo local com o protocolo de upload retomável do Drive.

### Por que usar a CLI em vez de colocar o arquivo no contexto do modelo?

A CLI lê e grava o arquivo local diretamente. Um envio ou download grande não é limitado por um payload MCP nem pela janela de contexto de um modelo.

### Em que formato chegam os arquivos do Google?

O Docs vira Markdown, o Sheets vira CSV (só a primeira aba) e o Slides e o Drawings viram PDF. Os demais arquivos são baixados sem alteração. Pastas e formulários não podem ser baixados.

### O ChatGPT também pode usar isso?

O Codex pode, porque executa comandos no seu computador. O ChatGPT no navegador não consegue executar o `co`; use lá a conexão dele com o Google Drive.

### O agente pode excluir meus arquivos?

`co gdrive rm` move um arquivo para a lixeira do Drive na hora, e o Drive o exclui depois de 30 dias. Mantenha a aprovação de comandos ligada se não quiser que isso rode sem você.

### Ele pode editar uma célula em uma planilha do Google Sheets?

Não com o `co gdrive`, que trabalha com arquivos inteiros. O [co gsheet](/guides/claude-code-google-sheets), na versão prévia 1.9.9, lê e grava linhas.

### Qual é a diferença em relação ao servidor MCP do Google Drive?

Um servidor MCP é configurado em cada cliente. O `co gdrive` é um único comando que qualquer agente com shell pode executar. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o Google Drive?

Sim, a `co-google`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co gdrive`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [CLI do Google Drive](/cli/gdrive)
- [Conectar o Claude Code ou o Codex ao Gmail](/guides/claude-code-gmail)
- [Deixar o Claude Code ou o Codex buscar, baixar e enviar arquivos do Synology NAS](/guides/claude-code-synology)

Atualizado em 2026-12-23. Comandos verificados no texto de ajuda do ConnectOnion 1.9.8.
