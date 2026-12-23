---
title: "Grok Bot e Google Drive pela CLI | ConnectOnion"
description: "A documentação do Grok Bot lista o Google Drive como app conectado. O co gdrive baixa e envia arquivos pelo disco, então um arquivo grande não precisa passar pelo contexto do modelo."
heading: "Como o Grok Bot pode usar o Google Drive com o co gdrive"
lead: "A documentação do Grok Bot lista o Google Drive como app conectado. O co gdrive baixa e envia arquivos pelo disco, então um arquivo grande não precisa passar pelo contexto do modelo."
source: "97fc21ca4fcd"
anchors: ["know-which-drive-path-you-are-using","install-co-and-connect-google","find-a-file","download-to-disk-then-read-locally","upload-a-local-file","faq","does-grok-bot-already-connect-to-google-drive","why-download-instead-of-pasting-the-file-into-the-chat","does-upload-retry-in-chunks","what-do-google-docs-download-as","related"]
---

A página overview do Grok Bot lista o Google Drive entre as ferramentas que um Bot pode conectar. À parte disso, o `co gdrive` lista, busca, baixa e envia arquivos do Drive pelo terminal depois de `co auth google`. O download vai para o disco. Um documento do Google Docs vira Markdown, uma planilha do Google Sheets vira CSV, e os outros arquivos mantêm os próprios bytes. O arquivo não precisa ser colado no contexto do modelo, então o tamanho do contexto não limita a transferência. O agente continua lendo só o que decide abrir. Esta página não afirma que o envio em partes tenta de novo sozinho: `co gdrive put` envia um arquivo local, e a documentação da CLI do Drive não descreve a retomada de envios.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Saiba qual caminho para o Drive você está usando

A página [overview](https://docs.grok.com/grok-bot/overview) do Grok Bot diz que os Bots funcionam melhor quando você conecta Slack, Notion, Google Drive, Teams e mais. Esse conector é do Grok Bot. O `co gdrive` é a CLI do ConnectOnion. Use a CLI quando o Bot puder executar um comando em uma máquina com o `co` instalado e o login do Google feito. O FAQ do Grok Bot diz que um comando no seu próprio computador só é executado se você permitir. O computador na nuvem também pode executar um comando, mas o login do Google precisa existir na máquina que executa o `co`.

## 2. Instale o co e conecte o Google

Se você fez login antes de o Drive ser acrescentado aos escopos, execute `co auth google` de novo. Renovar um token não acrescenta o Drive.

```bash
pip install connectonion
co init
co auth google
```

## 3. Encontre um arquivo

A busca compara o início das palavras do nome do arquivo. Ela não procura dentro do documento.

```bash
co gdrive
co gdrive search "Q3 budget"
```

## 4. Baixe para o disco e leia localmente

Passe o ID de listagem impresso com as linhas ou um ID de arquivo completo. Os bytes são gravados em um arquivo. O modelo vê a saída do comando, não o arquivo inteiro, até que algo leia esse arquivo. Se já houver um arquivo local com o mesmo nome, ele não é sobrescrito.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. Envie um arquivo local

`co gdrive put` envia para a raiz do Drive e imprime o link. Confira o arquivo antes. Se a resposta de um envio se perder, liste o Drive antes de enviar de novo, para não criar uma duplicata. Isto não é uma nova tentativa documentada de envio em partes.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## Perguntas frequentes

### O Grok Bot já se conecta ao Google Drive?

Sim. A página pública overview do Grok Bot lista o Google Drive como uma ferramenta para conectar. Esta página mostra o caminho da CLI, para quando um comando pode ser executado e você quer o arquivo no disco.

### Por que baixar em vez de colar o arquivo no chat?

Um download grava o arquivo localmente. O contexto do modelo não precisa conter o arquivo inteiro para a transferência terminar. O agente ainda precisa ler o arquivo local se a tarefa exigir o conteúdo.

### O envio tenta de novo em partes?

A documentação da CLI do Drive descreve downloads retomáveis para arquivos que têm bytes próprios. Ela não documenta novas tentativas de envio em partes. Não presuma que o `put` retoma um envio interrompido.

### Em que formato o Google Docs é baixado?

Markdown. Planilhas do Sheets viram CSV da primeira aba. Slides e Drawings viram PDF.

## Veja também

- [Conectar o Claude Code ou o Codex ao Google Drive](/guides/claude-code-google-drive)
- [Referência do co gdrive](/cli/gdrive)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [Versão em chinês: Grok Bot 和 Google Drive](/zh/guides/grok-bot-google-drive)

Atualizado em 2026-12-23. Os comandos do ConnectOnion foram verificados em public/cli neste site (WeChat, Drive, Outlook) e na ajuda da versão estável 1.9.8. O Grok Bot, o Muse e o Claude Duet são descritos com base nas páginas públicas deles, com links abaixo. Não executamos esses agentes com o co para esta página. Esta página não compara preço, velocidade nem qualidade das respostas.
