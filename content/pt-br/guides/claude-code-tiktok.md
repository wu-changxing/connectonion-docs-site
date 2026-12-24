---
title: "CLI do TikTok para Claude Code e Codex: o que funciona | ConnectOnion"
description: "O co tiktok verifica um arquivo de vídeo e a legenda e imprime um plano de publicação. Ele ainda não envia nem publica. Veja o que funciona hoje e como postar com segurança."
heading: "O Claude Code ou o Codex pode postar no TikTok? O que a CLI faz hoje"
lead: "O co tiktok verifica um arquivo de vídeo e a legenda e imprime um plano de publicação. Ele ainda não envia nem publica. Veja o que funciona hoje e como postar com segurança."
source: "f42f1fd0957a"
anchors: ["install-co","check-the-file-and-caption","ask-your-agent-for-captions","upload-it-yourself","faq","why-doesn39t-it-upload","can-it-read-views-or-comments","which-video-site-can-it-upload-to","is-there-an-official-tiktok-api","do-i-need-a-tiktok-mcp-server","is-there-a-skill-for-tiktok","related"]
---

Com o `co tiktok`, ainda não. Hoje ele verifica um arquivo de vídeo e a legenda e imprime um plano de publicação. Ele não envia vídeo, não salva rascunho e não publica. O Claude Code ou o Codex pode escrever a legenda e verificar o plano, e você mesmo envia o vídeo no TikTok Studio. O `co tiktok` é experimental.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o co

Você não precisa fazer login no TikTok para isto.

```bash
pip install connectonion
co init
co skills link
```

## 2. Verifique o arquivo e a legenda

O plano mostra o tamanho do arquivo, uma impressão digital dele e a legenda exata. As legendas podem ter até 2.200 caracteres. O nome da conta não é verificado.

```bash
co tiktok post clip.mp4 --caption "Lantern launch day" --account @yourhandle
```

![co tiktok post imprime um plano local e informa que nenhum rascunho, envio ou post foi criado no TikTok](/guides-img/tiktok.png)

## 3. Peça legendas ao seu agente

Por exemplo: "Escreva três legendas com menos de 150 caracteres para clip.mp4, me deixe escolher uma e depois execute co tiktok post para verificá-la."

## 4. Envie você mesmo

Abra o TikTok Studio, escolha o arquivo, cole a legenda e defina quem pode assistir. Você vê o post final antes que ele vá ao ar.

```bash
co browser tab open tiktok --who me --for "upload one video"
co browser -t tiktok go_to https://www.tiktok.com/tiktokstudio/upload
```

## Perguntas frequentes

### Por que ele não envia?

Ainda não testamos a publicação com uma conta real em um nível em que confiaríamos. Até lá, o comando recusa, mesmo com `--confirm`.

### Ele pode ler visualizações ou comentários?

Não.

### Para qual site de vídeos ele pode enviar?

YouTube. O [co youtube](/guides/claude-code-youtube) envia depois de uma prévia, e os vídeos novos são privados por padrão.

### Existe uma API oficial do TikTok?

O TikTok tem uma Content Posting API, e os apps precisam passar pela revisão dele antes de publicar abertamente. O `co tiktok` não a usa.

### Preciso de um servidor MCP do TikTok?

Não. O `co tiktok` é um comando comum. `co tiktok --help` explica como usá-lo, e qualquer agente com shell pode executá-lo. Se você já usa um servidor MCP, pode mantê-lo. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### Existe uma skill para o TikTok?

Sim, a `co-tiktok`. Execute `co skills link` para adicioná-la ao Claude Code e ao Codex, para que eles saibam quando usar o `co tiktok`. Ela é opcional: um agente também pode executar o comando quando você pedir.

## Veja também

- [Referência do co tiktok](/cli/tiktok)
- [Enviar vídeos ao YouTube com o Claude Code ou o Codex](/guides/claude-code-youtube)
- [Dar a um agente de IA um navegador logado](/guides/ai-agent-browser)

Atualizado em 2026-12-23. Executamos o plano de publicação com o ConnectOnion 1.9.9a5. Nada foi enviado.
