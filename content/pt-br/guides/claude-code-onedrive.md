---
title: "Conectar o Claude Code ou o Codex ao OneDrive ou SharePoint | ConnectOnion"
description: "Dê ao Claude Code ou ao Codex um link de compartilhamento do OneDrive ou do SharePoint. Ele pode listar a pasta, baixar um arquivo e enviar o resultado pelo terminal."
heading: "Como conectar o Claude Code ou o Codex ao OneDrive e ao SharePoint"
lead: "Dê ao Claude Code ou ao Codex um link de compartilhamento do OneDrive ou do SharePoint. Ele pode listar a pasta, baixar um arquivo e enviar o resultado pelo terminal."
source: "5acaa7428b84"
anchors: ["install-the-preview-and-sign-in","copy-a-sharing-link","list-and-download","upload-a-file","ask-your-agent","faq","does-a-personal-microsoft-account-work","why-do-i-get-a-404-or-403-error","can-it-delete-files","can-it-search-my-whole-onedrive","do-i-need-a-onedrive-mcp-server","is-there-a-skill-for-onedrive","related"]
---

Execute `co auth microsoft` e passe um link de compartilhamento ao `co onedrive`. O Claude Code ou o Codex pode listar o conteúdo da pasta, baixar um arquivo e enviar um novo. Ele trabalha a partir de um link, então alcança somente a pasta compartilhada e não navega por um drive inteiro. O `co onedrive` está na versão prévia 1.9.9, ainda não na versão estável.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale a versão prévia e faça login

Use o login completo. `--core` deixa o OneDrive de fora.

```bash
pip install --pre connectonion
co init
co skills link
co auth microsoft
```

## 2. Copie um link de compartilhamento

No OneDrive ou no SharePoint, compartilhe a pasta e copie o link. Um link que só permite visualização basta para listar e baixar.

## 3. Liste e baixe

Mantenha as aspas, porque esses links podem conter caracteres que o seu shell trata como especiais. Um arquivo local que já existe nunca é substituído.

```bash
co onedrive ls "<share-link>"
co onedrive get "<share-link>" report.pdf --to ~/Downloads
```

![co onedrive --help lista ls e get como somente leitura e put como comando que grava na pasta compartilhada](/guides-img/onedrive.png)

## 4. Envie um arquivo

O link precisa permitir edição. Se já houver um arquivo com esse nome, nada é enviado, a menos que você acrescente `--replace`.

```bash
co onedrive put summary.pdf --to "<share-link>"
```

## 5. Peça ao seu agente

Por exemplo: "Baixe os três relatórios mais recentes deste link do OneDrive, compare os totais e salve um resumo aqui. Não envie nada."

## Perguntas frequentes

### Uma conta pessoal da Microsoft funciona?

Sim, se o link der acesso a ela. É diferente do Teams, que exige uma conta corporativa ou de estudante.

### Por que recebo um erro 404 ou 403?

Um 404 normalmente significa que o link foi compartilhado com a conta de outra pessoa. Um 403 no envio significa que o link só permite visualização.

### Ele pode excluir arquivos?

Não. Para desfazer um envio, exclua o arquivo no OneDrive ou no SharePoint.

### Ele pode buscar em todo o meu OneDrive?

Não. Ele trabalha com a pasta ou o arquivo por trás de um link.

### Preciso de um servidor MCP do OneDrive?

Não. O `co onedrive` é um comando comum. `co onedrive --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o OneDrive?

Ainda não. Peça ao seu agente para ler `co onedrive --help`, que explica todas as opções.

## Veja também

- [Referência do co onedrive](/cli/onedrive)
- [Conectar o Claude Code ou o Codex ao Google Drive](/guides/claude-code-google-drive)
- [Conectar o Claude Code ou o Codex ao Microsoft Teams](/guides/claude-code-microsoft-teams)

Atualizado em 2026-12-23. Verificamos todos os comandos no texto de ajuda do ConnectOnion 1.9.9a5. Ainda não seguimos esta página com um link real.
