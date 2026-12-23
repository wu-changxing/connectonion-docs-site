---
title: "CLI do OneDrive e SharePoint: pastas compartilhadas (co onedrive) | ConnectOnion"
description: "Liste, baixe e envie arquivos em uma pasta do OneDrive ou do SharePoint que alguém compartilhou com você por link. Na versão prévia 1.9.9."
heading: "CLI do OneDrive e do SharePoint (`co onedrive`)"
source: "51da4a78aba4"
anchors: ["who-can-do-what","what-it-changes","for-agents"]
---

Arquivos em uma pasta do OneDrive ou do SharePoint que alguém compartilhou com você por link: o link `https://<tenant>-my.sharepoint.com/:f:/g/personal/...` ou `https://1drv.ms/...` que a pessoa enviou.

```bash
co auth microsoft                                             # once
co onedrive ls  <share-link>                                  # what the folder holds
co onedrive get <share-link> report.pdf --to ~/Downloads      # download one file
co onedrive put signed-letter.pdf --to <share-link>           # upload into the folder
co onedrive put v2.pdf --to <share-link> --replace            # replace a file of the same name
```

## Quem pode fazer o quê

O acesso vem do link e do seu login da Microsoft, juntos.

- Um link que permite que qualquer pessoa **edite** basta para o `put`, até com uma conta pessoal (outlook.com), com a qual o `co teams` não funciona.
- Um link que só permite **visualizar** aceita `ls` e `get`. O `put` então para com HTTP 403 e diz que o link não deixa a sua conta adicionar arquivos.
- Um link compartilhado com **pessoas específicas** só funciona quando você entrou como uma delas. Caso contrário, a Microsoft responde 404, e o erro diz para conferir o link ou entrar com a conta com que ele foi compartilhado.

O login completo com `co auth microsoft` pede acesso ao OneDrive e ao SharePoint. `co auth microsoft --core` não pede, então o `co onedrive` solicita que você faça login de novo.

## O que ele altera

- `ls` apenas lê.
- `get` grava um arquivo local novo e nunca sobrescreve um existente.
- `put` adiciona um arquivo à pasta compartilhada. Se já houver um arquivo com esse nome, nada é enviado, a menos que você passe `--replace`. Arquivos acima de 4 MB sobem em blocos de 5 MiB por uma sessão de upload.

Para desfazer um `put`, exclua o arquivo no OneDrive ou no SharePoint; o `co onedrive` não exclui.

## Para agentes

```python
from connectonion import Agent, OneDrive
agent = Agent("files", tools=[OneDrive()])
```

A ferramenta tem `list_shared(link)`, `download_shared(link, name, to)` e `upload_to_shared(path, link, replace=False)`.
