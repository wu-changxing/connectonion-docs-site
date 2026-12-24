---
title: "Conectar o WeChat ao Codex, Claude Code, Hermes ou OpenClaw"
description: "Duas formas de conectar o WeChat a um agente de IA: mandar mensagens ao Codex, Claude Code, Hermes ou OpenClaw pelo WeChat ou deixar o agente ler suas conversas. O que cada uma exige."
heading: "Como conectar o WeChat ao Codex, Claude Code, Hermes ou OpenClaw"
lead: "Duas formas de conectar o WeChat a um agente de IA: mandar mensagens ao Codex, Claude Code, Hermes ou OpenClaw pelo WeChat ou deixar o agente ler suas conversas. O que cada uma exige."
source: "95421fec2f00"
anchors: ["pick-the-one-you-need","openclaw-message-it-from-wechat","hermes-message-it-from-wechat","codex-or-claude-code-add-a-bridge","let-codex-or-claude-code-read-your-wechat-history","need-it-in-a-group-use-feishu-or-lark","faq","can-i-message-connectonion-from-wechat","can-the-agent-join-a-wechat-group","can-my-wechat-account-be-banned","is-there-a-wechat-mcp-server-in-connectonion","can-doubao-read-my-wechat-chats-with-this","related"]
---

As pessoas querem dizer duas coisas diferentes com isso. **Para mandar mensagens a um agente pelo WeChat**, use o canal ClawBot do WeChat, também chamado de iLink. O OpenClaw e o Hermes se conectam a ele com um QR code. O Codex e o Claude Code precisam de uma ponte de código aberto, como o cc-connect. **Para deixar um agente ler seu histórico do WeChat**, use o `co wechat` em um Mac. O acesso é somente leitura. Hoje, o ConnectOnion só faz a segunda: ainda não dá para conversar com ele pelo WeChat.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Escolha o que você precisa

| Você quer | Use | Vale saber |
| --- | --- | --- |
| Mandar mensagens ao OpenClaw pelo WeChat | O plugin da Tencent para o OpenClaw | Só conversas diretas, sem grupos |
| Mandar mensagens ao Hermes pelo WeChat | A opção Weixin em `hermes gateway setup` | WeChat pessoal; o WeCom é uma configuração à parte |
| Passar trabalho ao Codex ou ao Claude Code pelo WeChat | cc-connect ou uma ponte parecida | Só conversas diretas; limite quem pode usar |
| [Deixar o WorkBuddy ler seu histórico do WeChat](/guides/workbuddy-wechat) | `co wechat` em um Mac, se o WorkBuddy puder executar comandos locais (não testado) | Somente leitura |
| Deixar o Codex ou o Claude Code ler seu histórico do WeChat | `co wechat` | Só no Mac, somente leitura |
| Colocar um agente em um grupo | Um bot do Feishu ou do Lark | Funciona em grupos, sem endereço público |

## 2. OpenClaw: mande mensagens pelo WeChat

O plugin é mantido pela equipe do Weixin na Tencent. Execute isto na máquina em que o OpenClaw roda e depois escaneie o código com o WeChat. A [página do WeChat no OpenClaw](https://docs.openclaw.ai/channels/wechat) lista os limites de versão e explica quem pode falar com o seu bot.

```bash
npx -y @tencent-weixin/openclaw-weixin-cli install
openclaw channels login --channel openclaw-weixin
```

## 3. Hermes: mande mensagens pelo WeChat

Escolha **Weixin** na configuração e escaneie o código. Este é o WeChat pessoal. Veja a [página do Weixin no Hermes](https://hermesagent.com/docs/user-guide/messaging/weixin).

```bash
hermes gateway setup
```

## 4. Codex ou Claude Code: adicione uma ponte

Nenhum dos dois tem um canal do WeChat integrado, então um programa no seu computador repassa as mensagens. O [cc-connect](https://github.com/chenhg5/cc-connect) é um que atende aos dois. Instale-o, configure um projeto para o seu agente e vincule o WeChat com o comando abaixo. Defina `allow_from` com o seu próprio ID de usuário: o [guia do WeChat](https://github.com/chenhg5/cc-connect/blob/main/docs/weixin.md) dele diz que um valor vazio deixa qualquer pessoa entrar.

```bash
cc-connect weixin setup --project my-project
```

## 5. Deixe o Codex ou o Claude Code ler seu histórico do WeChat

As pontes acima só veem as mensagens enviadas ao bot. Para buscar nas suas próprias conversas ou resumir um grupo, use o `co wechat` em um Mac. A primeira execução pede Acesso Total ao Disco e captura as chaves dos bancos de dados, o que executa uma cópia reassinada do WeChat. Leia antes [os riscos e o passo a passo completo](/guides/claude-code-wechat).

```bash
pip install connectonion
co init
co skills link
co wechat
```

## 6. Precisa em um grupo? Use o Feishu ou o Lark

O canal do WeChat não tem como adicionar o bot a um grupo. O `co feishu` cria no seu workspace do Feishu um bot que você pode adicionar a um grupo, e o Codex ou o Claude Code responde lá. Veja o [guia do Feishu](/guides/claude-code-feishu).

```bash
co auth feishu
co feishu consume --once -- codex exec -
```

## Perguntas frequentes

### Posso mandar mensagens ao ConnectOnion pelo WeChat?

Ainda não. O `co wechat` apenas lê. O pedido é público na [issue #3266](https://github.com/openonion/connectonion/issues/3266), "talk to your ConnectOnion agent from WeChat through the ClawBot plugin".

### O agente pode entrar em um grupo do WeChat?

Não por este canal. A documentação do OpenClaw e a do cc-connect dizem que ele só atende conversas diretas.

### Minha conta do WeChat pode ser banida?

Ninguém pode prometer que não. O ClawBot é o canal do próprio WeChat. As ferramentas que imitam o app do WeChat não são. O `co wechat` nunca envia nada, mas o passo das chaves executa uma cópia reassinada do WeChat, à qual a Tencent não oferece suporte.

### Existe um servidor MCP do WeChat no ConnectOnion?

Não. O `co wechat` é um comando, então um agente com shell pode usá-lo sem configurar nenhum servidor. Veja [CLI vs MCP](/guides/cli-vs-mcp).

### O Doubao pode ler minhas conversas do WeChat com isto?

Não testamos o Doubao. O `co wechat` funciona com um agente que possa executar comandos no seu Mac, como o Codex ou o Claude Code.

## Veja também

- [Versão em chinês: 微信怎么接入 Codex、Claude Code、Hermes 和 OpenClaw](/zh/guides/wechat-ai-agent)
- [Deixar o Claude Code ou o Codex ler suas conversas do WeChat](/guides/claude-code-wechat)
- [Conectar o Claude Code ou o Codex ao Feishu ou ao Lark](/guides/claude-code-feishu)
- [Conectar um agente de IA ao WhatsApp](/guides/ai-agent-whatsapp)

Atualizado em 2026-12-23. Os comandos co foram verificados na ajuda do ConnectOnion 1.9.8. Os passos do OpenClaw, do Hermes e do cc-connect vêm da documentação pública deles, e nós mesmos não os executamos.
