---
title: "Grok Bot com Feishu e Lark | ConnectOnion"
description: "Não encontramos um app do Feishu ou do Lark na documentação pública do Grok Bot. O co feishu e o co lark criam um bot, recebem mensagens e respondem. O processo de escuta roda na máquina que mantém a conexão."
heading: "Como o Grok Bot pode se conectar ao Feishu ou ao Lark"
lead: "Não encontramos um app do Feishu ou do Lark na documentação pública do Grok Bot. O co feishu e o co lark criam um bot, recebem mensagens e respondem. O processo de escuta roda na máquina que mantém a conexão."
source: "caa9cf6097ad"
anchors: ["check-what-grok-bot-documents","create-the-bot","listen-receive-reply","let-a-command-answer-one-message","use-co-lark-for-lark","faq","does-grok-bot-have-a-native-feishu-connector","do-i-need-a-public-url","can-it-edit-feishu-docs","can-the-bot-run-this-on-its-cloud-computer","related"]
---

Não encontramos o Feishu nem o Lark na documentação de apps do Grok Bot que consultamos. Ela lista apps como Gmail, Slack, Notion, Google Drive e Teams. O `co feishu` é a CLI do ConnectOnion para um bot do Feishu: `co auth feishu` imprime um QR code, `co feishu listen` mantém a conexão, `receive` imprime a próxima mensagem e `reply` responde a ela. O `co lark` é a mesma ferramenta para o Lark, com credenciais próprias. Um agente só pode usar esses comandos se conseguir executá-los na máquina em que o bot está autenticado e em que o processo de escuta pode continuar rodando. Isto não lê documentos, agendas nem aprovações do Feishu.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Veja o que o Grok Bot documenta

As páginas [overview](https://docs.grok.com/grok-bot/overview) e [computer and apps](https://docs.grok.com/grok-bot/computer-and-apps) do Grok Bot descrevem apps conectados e um computador na nuvem. O Feishu e o Lark não são citados nelas. Esta página não adiciona um conector personalizado. Ela mostra a CLI, que precisa de um shell na máquina que executa o `co`.

## 2. Crie o bot

Escaneie o QR code com o Feishu ou o Lark. O app é criado no seu tenant. Para usar um bot que você já tem, acrescente `--app-id cli_…`. Para o Lark, fora da China, a mesma autenticação pode passar para o Lark, e os comandos seguintes usam `co lark`.

```bash
pip install connectonion
co init
co auth feishu
co feishu check
```

## 3. Escute, receba e responda

Adicione o bot a um grupo e mencione-o, ou envie uma mensagem direta a ele. `listen` mantém a conexão. O computador precisa ficar ativo, sem entrar em suspensão. `receive` imprime uma linha JSON. Responda usando o `id` da mensagem.

```bash
co feishu listen
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. Deixe um comando responder a uma mensagem

`consume --once` recebe uma mensagem, executa o comando e envia de volta o que ele imprime. Qualquer pessoa que possa mandar mensagem ao bot pode acionar esse comando, então dê a ele apenas o acesso que essas pessoas deveriam ter.

```bash
co feishu consume --once -- ./answer.sh
```

## 5. Use o co lark para o Lark

O `co lark` usa os mesmos verbos e tem `LARK_APP_ID` e `LARK_APP_SECRET` próprios. Editar, excluir e reagir não estão implementados para o Feishu nem para o Lark.

```bash
co lark check
co lark receive
```

## Perguntas frequentes

### O Grok Bot tem um conector nativo do Feishu?

Não encontramos nenhum na documentação pública do Grok Bot consultada para esta página. O `co feishu` é uma CLI separada.

### Preciso de uma URL pública?

Não. É o processo de escuta que abre a conexão, a partir do seu computador. Ele para quando esse computador está desligado ou suspenso.

### Ele pode editar documentos do Feishu?

Não. O `co feishu` serve para mensagens de bot. Para documentos, planilhas e agendas, use as ferramentas do próprio Lark.

### O Bot pode executar isto no computador na nuvem dele?

Só se o ConnectOnion estiver instalado lá, o bot estiver autorizado lá e o processo de escuta puder continuar rodando lá. Um login feito no seu notebook não acompanha o Bot.

## Veja também

- [Conectar o Claude Code ou o Codex ao Feishu ou ao Lark](/guides/claude-code-feishu)
- [Referência do co feishu e do co lark](/cli/feishu)
- [Conectar o Grok Bot ao Gmail](/guides/grok-bot-gmail)
- [Versão em chinês: Grok Bot 接入飞书和 Lark](/zh/guides/grok-bot-feishu)

Atualizado em 2026-12-23. Os comandos do Feishu e do Lark foram verificados em public/cli/feishu.md. Não executamos o Grok Bot com o co feishu para esta página.
