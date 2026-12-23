---
title: "Grok Bot e WeChat: leia conversas no Mac | ConnectOnion"
description: "O Grok Bot não tem um conector do WeChat na documentação pública. No Mac, o co wechat pode listar, ler e buscar suas próprias conversas do WeChat. Somente leitura: não pode enviar, responder nem excluir."
heading: "O Grok Bot pode se conectar ao WeChat?"
lead: "O Grok Bot não tem um conector do WeChat na documentação pública. No Mac, o co wechat pode listar, ler e buscar suas próprias conversas do WeChat. Somente leitura: não pode enviar, responder nem excluir."
source: "20550e31c1f5"
anchors: ["separate-the-two-wechat-jobs","install-co-on-the-mac-that-has-wechat","allow-the-bot-to-run-a-command-on-this-mac","prepare-wechat-for-reading","list-read-and-search","faq","can-grok-bot-connect-to-wechat","can-grok-bot-reply-on-wechat-with-this","does-it-work-on-windows-or-a-phone","can-the-cloud-computer-read-my-wechat","related"]
---

A documentação pública do Grok Bot não lista um conector do WeChat. O que dá para fazer hoje é mais restrito. O `co wechat` lê pelo terminal as suas próprias conversas do WeChat para Mac: listar, ler, buscar e consultar contatos. O acesso é somente leitura. Ele não pode enviar, responder nem excluir, e só funciona no macOS. O FAQ do Grok Bot diz que um Bot só executa um comando no seu desktop se você permitir Execution on this computer. O computador na nuvem do Bot é outra máquina, então não consegue ver os arquivos do WeChat para Mac. Isto não é uma forma de mandar mensagens ao Grok Bot pelo WeChat, nem um bot do WeChat.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Separe as duas tarefas do WeChat

“Grok Bot 接入微信” (conectar o Grok Bot ao WeChat) pode significar mandar mensagens ao Bot pelo WeChat ou deixar o Bot ler conversas que você já tem. A página [overview](https://docs.grok.com/grok-bot/overview) do Grok Bot lista Slack, Notion, Google Drive, Teams e ferramentas personalizadas. Não encontramos o WeChat nela. Pontes de terceiros para o WeChat não são o conector documentado do Grok Bot, e esta página não configura nenhuma. Para ler seu próprio histórico em um Mac, use o `co wechat`.

## 2. Instale o co no Mac que tem o WeChat

O WeChat para Mac precisa estar instalado e com o login feito. Python 3.11 ou mais recente.

```bash
pip install connectonion
co init
```

## 3. Permita que o Bot execute um comando neste Mac

O [FAQ](https://docs.grok.com/grok-bot/faq) do Grok Bot diz que os Bots trabalham no computador na nuvem deles e que um Bot só executa um comando no seu desktop se você permitir em Settings → Computer → Your computer. Por padrão, ele pergunta todas as vezes. Mantenha essa aprovação ligada. Não cole o texto das conversas em um computador na nuvem esperando que o `co wechat` de lá veja o seu Mac.

## 4. Prepare o WeChat para leitura

O macOS protege a pasta do WeChat. Dê ao terminal Acesso Total ao Disco e depois capture as chaves dos bancos de dados. A captura de chaves encerra o WeChat e abre uma cópia temporária reassinada. A Tencent não oferece suporte a esse passo. Leia [os riscos da CLI do WeChat](/guides/claude-code-wechat) antes de executá-lo.

```bash
co wechat doctor
co wechat key capture
```

## 5. Liste, leia e busque

Um número de linha vale por 15 minutos. O nome da conversa também funciona. Peça ao Bot que execute estes comandos e resuma o texto que eles imprimem. O texto vai para o modelo que o Bot usa.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts --search Ada
```

## Perguntas frequentes

### O Grok Bot pode se conectar ao WeChat?

Não por um conector nativo do WeChat, segundo a documentação pública do Grok Bot que consultamos. Se você permitir que o Bot execute comandos no seu Mac, ele pode rodar o `co wechat` e ler conversas. Ainda assim, não pode enviar, responder nem excluir.

### O Grok Bot pode responder no WeChat com isto?

Não. O `co wechat` não pode enviar, responder nem excluir.

### Funciona no Windows ou no celular?

Não. O `co wechat` só funciona no macOS, com o WeChat para Mac.

### O computador na nuvem pode ler meu WeChat?

Não. Essas conversas ficam no WeChat para Mac, no seu Mac. O computador na nuvem não tem essa pasta.

## Veja também

- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [Ler o WeChat com o Claude Code ou o Codex](/guides/claude-code-wechat)
- [Referência do co wechat](/cli/wechat)
- [Versão em chinês: Grok Bot 如何接入微信](/zh/guides/grok-bot-wechat)

Atualizado em 2026-12-23. Os comandos do ConnectOnion foram verificados em public/cli neste site (WeChat, Drive, Outlook) e na ajuda da versão estável 1.9.8. O Grok Bot, o Muse e o Claude Duet são descritos com base nas páginas públicas deles, com links abaixo. Não executamos esses agentes com o co para esta página. Esta página não compara preço, velocidade nem qualidade das respostas.
