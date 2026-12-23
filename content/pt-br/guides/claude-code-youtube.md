---
title: "Enviar vídeos ao YouTube com Claude Code ou Codex | ConnectOnion"
description: "Use o co youtube para enviar vídeos, editar títulos e ler os números do canal pelo terminal. Cada envio exige um código de prévia, então nada vai ao ar por acidente."
heading: "Como enviar vídeos ao YouTube com o Claude Code ou o Codex"
lead: "Use o co youtube para enviar vídeos, editar títulos e ler os números do canal pelo terminal. Cada envio exige um código de prévia, então nada vai ao ar por acidente."
source: "e5315cad9f0b"
anchors: ["install-co-and-connect-google","find-your-channel-id","preview-the-upload","upload-it","ask-your-agent","faq","can-it-publish-a-video-as-public","can-it-upload-shorts","can-it-upload-to-tiktok-as-well","can-it-read-another-channel","do-i-need-a-youtube-mcp-server","is-there-a-skill-for-youtube","related"]
---

Execute `co auth google` e peça ao Claude Code ou ao Codex que prepare um envio com `co youtube put --dry-run`. Ele imprime o plano exato e um código de confirmação. O envio só acontece quando o comando é repetido com esse código, e os vídeos novos são privados por padrão. O mesmo comando lê os detalhes do canal e edita títulos e descrições.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co e conecte o Google

Se você conectou o Google antes de o YouTube ser incluído, execute `co auth google` de novo.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Descubra o ID do seu canal

É o `id` que começa com `UC`. Os envios precisam dele, então um vídeo não pode ir parar no canal errado.

```bash
co youtube channel @yourhandle
```

## 3. Veja a prévia do envio

Nada é enviado. Confira no plano o arquivo, o título, o canal e a privacidade.

```bash
co youtube put clip.mp4 --title "Demo" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run
```

![co youtube mostra os detalhes do canal e depois a prévia de um envio com privacidade private e um código de confirmação](/guides-img/youtube.png)

## 4. Envie

Copie o comando que a prévia imprime. Ele termina com `--confirm` e um código. Se você mudar o título ou o arquivo, o código antigo deixa de funcionar e você gera a prévia de novo.

## 5. Peça ao seu agente

Experimente: "Escreva três títulos para clip.mp4, me deixe escolher um e depois me mostre a prévia do envio." Torne o vídeo público você mesmo no YouTube Studio, depois de assistir a ele.

## Perguntas frequentes

### Ele pode publicar um vídeo como público?

O envio tem uma opção `--privacy`, e o padrão é privado. O Google pode limitar a privados os envios de apps que ele não verificou, então confira o resultado no YouTube Studio.

### Ele pode enviar Shorts?

Ele envia o arquivo como está. O YouTube decide se um vídeo conta como Short pelo formato e pela duração.

### Ele também pode enviar ao TikTok?

Não. O [co tiktok](/cli/tiktok) pode verificar um plano de publicação, mas não envia.

### Ele pode ler outro canal?

Sim, detalhes públicos e envios recentes: `co youtube list @YouTube`.

### Preciso de um servidor MCP do YouTube?

Não. O `co youtube` é um comando comum. `co youtube --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o YouTube?

Sim, a `co-google`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co youtube`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [Referência do co youtube](/cli/youtube)
- [Referência do co tiktok](/cli/tiktok)
- [Conectar o Claude Code ou o Codex ao Google Drive](/guides/claude-code-google-drive)

Atualizado em 2026-12-22. As capturas de tela são do ConnectOnion 1.9.9a5 em um Mac. Os comandos foram verificados na ajuda da versão estável 1.9.8.
