---
title: "Claude Duet e WeChat: leia conversas no Mac | ConnectOnion"
description: "As páginas públicas do Claude Duet listam apps conectados, como e-mail, agenda e arquivos, mas não o WeChat. No Mac, o co wechat pode ler suas conversas. Somente leitura."
heading: "O Claude Duet pode se conectar ao WeChat?"
lead: "As páginas públicas do Claude Duet listam apps conectados, como e-mail, agenda e arquivos, mas não o WeChat. No Mac, o co wechat pode ler suas conversas. Somente leitura."
source: "4853af29aa29"
anchors: ["read-duets-own-description","do-not-treat-duet-as-claude-code","install-co-on-the-mac-with-wechat","read-only-after-key-capture","if-duet-cannot-run-the-command","faq","can-claude-duet-connect-to-wechat","can-duet-send-a-wechat-message-with-this","is-this-the-same-as-claude-code-and-wechat","does-it-work-on-windows","related"]
---

As páginas públicas do Claude Duet descrevem um agente de trabalho proativo, com apps conectados, um computador na nuvem e um app para Mac que pode usar os apps e as pastas que você permitir. Não encontramos um conector nativo do WeChat nessas páginas. O `co wechat` lê pelo terminal as suas próprias conversas do WeChat para Mac: listar, ler, buscar e consultar contatos. O acesso é somente leitura. Ele não pode enviar, responder nem excluir, e só funciona no macOS. A ajuda do Claude Duet diz que o app para Mac pode usar apps e ler as pastas que você permitir. Ela não documenta um terminal para o `co wechat`. Não verificamos se o Duet consegue executar esse comando. O Claude Code é outro app: ele pode executar comandos no seu computador, e esse é o caminho do [guia do WeChat para o Claude Code](/guides/claude-code-wechat).

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Leia a descrição do próprio Duet

A [página de produto do Claude Duet](https://claude.com/product/claude-duet) diz que o Duet trabalha nos apps que você conecta, como e-mail, agenda, chat e arquivos, e pode navegar na web. O artigo [Get started with Claude Duet](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) cita Gmail, Google Calendar, Google Drive, Slack e outros conectores, e diz que o Duet roda no próprio computador dele, na nuvem. O WeChat não está nessas listas.

## 2. Não trate o Duet como se fosse o Claude Code

O Claude Code roda em um terminal e pode executar o `co wechat` em um Mac. O Duet é um app separado. A ajuda dele diz que ele pode iniciar uma sessão do Claude Code. Isso não é o mesmo que o próprio Duet trazer um conector do WeChat.

## 3. Instale o co no Mac que tem o WeChat

O `co wechat` lê pelo terminal as suas próprias conversas do WeChat para Mac: listar, ler, buscar e consultar contatos. O acesso é somente leitura. Ele não pode enviar, responder nem excluir, e só funciona no macOS.

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. Leia somente depois da captura de chaves

Siga as observações sobre riscos do [guia da CLI do WeChat](/guides/claude-code-wechat) antes de executar `co wechat key capture`. Depois, liste, leia e busque.

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts
```

## 5. Se o Duet não conseguir executar o comando

Execute os comandos você mesmo ou peça a um agente que já tenha um shell nesse Mac. Não espere que o computador na nuvem do Duet veja os arquivos do WeChat para Mac.

## Perguntas frequentes

### O Claude Duet pode se conectar ao WeChat?

Não por um conector nativo do WeChat, segundo as páginas do Claude Duet que consultamos. Ler as suas próprias conversas é outra tarefa e exige o `co wechat` em um Mac.

### O Duet pode enviar uma mensagem no WeChat com isto?

Não. O `co wechat` não pode enviar, responder nem excluir.

### Isto é o mesmo que o Claude Code com o WeChat?

A CLI é a mesma. O agente, não. O Claude Code pode executar comandos no terminal. Não verificamos se o Claude Duet pode.

### Funciona no Windows?

Não. O `co wechat` só funciona no macOS.

## Veja também

- [Ler o WeChat com o Claude Code ou o Codex](/guides/claude-code-wechat)
- [Grok Bot e WeChat](/guides/grok-bot-wechat)
- [Muse e WeChat](/guides/muse-wechat)
- [Versão em chinês: Claude Duet 如何接入微信](/zh/guides/claude-duet-wechat)

Atualizado em 2026-12-23. Os comandos do ConnectOnion foram verificados em public/cli neste site (WeChat, Drive, Outlook) e na ajuda da versão estável 1.9.8. O Grok Bot, o Muse e o Claude Duet são descritos com base nas páginas públicas deles, com links abaixo. Não executamos esses agentes com o co para esta página. Esta página não compara preço, velocidade nem qualidade das respostas.
