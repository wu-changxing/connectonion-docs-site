---
title: "Muse e WeChat: leia conversas no Mac | ConnectOnion"
description: "As páginas da Meta sobre o Muse citam o WhatsApp, não o WeChat. No Mac, o co wechat pode listar, ler e buscar suas próprias conversas. Somente leitura: não pode enviar, responder nem excluir."
heading: "O Muse pode se conectar ao WeChat?"
lead: "As páginas da Meta sobre o Muse citam o WhatsApp, não o WeChat. No Mac, o co wechat pode listar, ler e buscar suas próprias conversas. Somente leitura: não pode enviar, responder nem excluir."
source: "87372d48ecd8"
anchors: ["check-what-muse-documents","know-the-limit-of-co-wechat","install-co-on-that-mac","capture-keys-only-after-you-accept-the-risk","use-a-terminal-agent-if-muse-cannot-run-the-command","faq","can-muse-connect-to-wechat","what-is-a-muse-wechat-link-skill","can-muse-reply-on-wechat-with-co-wechat","does-this-work-without-a-mac","related"]
---

As páginas públicas da Meta sobre o Muse dizem que você pode conversar com ele no app do Muse ou no WhatsApp. Não encontramos um conector nativo do WeChat nessas páginas. As skills da comunidade chamadas “Muse WeChat link” não são um conector documentado pela Meta, e esta página não instala nenhuma. O `co wechat` lê pelo terminal as suas próprias conversas do WeChat para Mac: listar, ler, buscar e consultar contatos. O acesso é somente leitura. Ele não pode enviar, responder nem excluir, e só funciona no macOS. A ajuda do Muse para Mac descreve arquivos, apps locais, cliques e digitação. Ela não documenta um terminal. Não verificamos se o Muse consegue executar o `co wechat`. Se um agente conseguir executar esse comando no Mac em que o WeChat para Mac está com o login feito, vale a mesma CLI somente leitura.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Veja o que o Muse documenta

A [página de produto](https://ai.meta.com/muse/) do Muse diz que você conversa no app do Muse, no celular ou no desktop, ou no WhatsApp. O artigo [How Muse works with your Mac](https://www.meta.com/help/superintelligence/1126304576638594/) lista arquivos, Apple Messages, Notes, Reminders, Mail e Calendar, além de cliques e digitação. Nenhuma das duas páginas lista o WeChat. Uma busca por “muse wechat link skill” encontra projetos da comunidade. Eles não são um conector do Muse que tenhamos verificado.

## 2. Conheça o limite do co wechat

O `co wechat` lê pelo terminal as suas próprias conversas do WeChat para Mac: listar, ler, buscar e consultar contatos. O acesso é somente leitura. Ele não pode enviar, responder nem excluir, e só funciona no macOS. Ele não transforma o Muse em um contato do WeChat nem lê conversas de um iPhone.

## 3. Instale o co nesse Mac

O WeChat para Mac precisa estar instalado e com o login feito.

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. Capture as chaves só depois de aceitar o risco

A primeira leitura precisa de Acesso Total ao Disco e de `co wechat key capture`, que executa uma cópia reassinada do WeChat. A Tencent não oferece suporte a isso. Passo a passo completo: [ler conversas do WeChat no Mac](/guides/claude-code-wechat).

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
```

## 5. Use um agente de terminal se o Muse não conseguir executar o comando

O Claude Code, o Codex ou outro agente com um shell nesse Mac pode executar os mesmos comandos. O Muse pode continuar sendo o agente com quem você fala para outras tarefas. Não presuma que o app do Muse para Mac vá digitar `co wechat` no Terminal, a menos que você já o tenha visto fazer isso na sua máquina.

## Perguntas frequentes

### O Muse pode se conectar ao WeChat?

As páginas públicas da Meta sobre o Muse que consultamos citam o WhatsApp, não o WeChat. O `co wechat` pode ler seu histórico do WeChat para Mac quando é possível executar um comando nesse Mac. Ele não pode enviar.

### O que é uma skill “Muse WeChat link”?

Skills e pontes da comunidade anunciam um vínculo do WeChat com o Muse. Elas não aparecem como conector nativo do Muse nas páginas de produto da Meta, e nós não as testamos.

### O Muse pode responder no WeChat com o co wechat?

Não. O `co wechat` não pode enviar, responder nem excluir.

### Isto funciona sem um Mac?

Não. O `co wechat` só funciona no macOS.

## Veja também

- [Integrações do Muse](/guides/muse-integrations)
- [Muse e WhatsApp](/guides/muse-whatsapp)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [Grok Bot e WeChat](/guides/grok-bot-wechat)
- [Ler o WeChat com o Claude Code ou o Codex](/guides/claude-code-wechat)
- [Versão em chinês: Muse 如何接入微信](/zh/guides/muse-wechat)

Atualizado em 2026-12-23. Os comandos do ConnectOnion foram verificados em public/cli neste site (WeChat, Drive, Outlook) e na ajuda da versão estável 1.9.8. O Grok Bot, o Muse e o Claude Duet são descritos com base nas páginas públicas deles, com links abaixo. Não executamos esses agentes com o co para esta página. Esta página não compara preço, velocidade nem qualidade das respostas.
