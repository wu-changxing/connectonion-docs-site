---
title: "Integrações do Muse por app e comando de CLI | ConnectOnion"
description: "Encontre o comando do ConnectOnion para WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu ou Lark e Google Drive. Veja onde cada comando pode ser executado."
heading: "Quais apps posso usar com o Muse e o ConnectOnion?"
lead: "Encontre o comando do ConnectOnion para WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu ou Lark e Google Drive. Veja onde cada comando pode ser executado."
source: "3e937684db7a"
anchors: ["check-where-the-command-will-run","choose-a-chat-account","find-mail-or-files","check-a-team-inbox","do-i-need-a-muse-mcp-server-or-skill","choose-an-app","linux-and-muse-skills","faq","does-installing-co-give-muse-access-to-my-accounts","can-a-cloud-agent-read-my-macs-wechat-history","related"]
---

Para integrações do Muse, verifique primeiro se o seu agente consegue executar um comando no terminal da máquina que tem acesso ao app. Não verificamos se o Muse tem acesso a um shell. Os comandos abaixo rodam no ConnectOnion e não adicionam conectores nativos ao Muse.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Verifique onde o comando será executado

Instale na máquina que você controla. Execute você mesmo `co commands` e depois faça o mesmo pedido ao seu agente. Se ele não conseguir devolver a lista de comandos, use o terminal ou um agente com acesso a um shell. Siga o guia de configuração de cada app antes de acessar uma conta.

```bash
pip install connectonion
co init
co commands
```

## 2. Escolha uma conta de chat

[Muse e WeChat](/guides/muse-wechat) trata do [`co wechat`](/cli/wechat), que só funciona no macOS. Ele pode listar, ler e buscar conversas locais e consultar contatos. Não pode enviar, responder nem excluir.

[Muse e WhatsApp](/guides/muse-whatsapp) explica como o `co whatsapp` vincula um dispositivo conectado. Use um número dedicado, nunca um número pessoal nem o número principal de um funcionário. O dispositivo conectado pode ver todas as conversas da conta. Automatizar o app comum viola a Política de Mensagens Comerciais do WhatsApp, e a Meta pode banir o número. Leia o [aviso da CLI do WhatsApp](/cli/whatsapp) antes de vincular.

## 3. Encontre e-mails ou arquivos

Para encontrar um recibo, liste as mensagens recentes com o [Gmail](/cli/gmail) (`co gmail inbox`) ou o [Outlook](/cli/outlook) (`co outlook inbox`). Se o recibo for um arquivo compartilhado, liste os arquivos recentes do [Google Drive](/cli/gdrive) com `co gdrive`.

## 4. Confira uma caixa de entrada da equipe

Depois de configurar o bot, liste as mensagens não lidas com o [Slack](/cli/slack) (`co slack ls`), o [Telegram](/cli/telegram) (`co telegram ls`) ou o [Feishu](/cli/feishu) (`co feishu ls`). No Lark, use `co lark ls`.

## 5. Preciso de um servidor MCP ou de uma skill do Muse?

Comece pela CLI do app de que você precisa. Um agente com acesso a um shell pode executá-la diretamente. `co skills link` vincula ao Claude Code e ao Codex as skills que vêm com o ConnectOnion. Ele não configura o Muse. Veja [CLI vs MCP](/guides/cli-vs-mcp).

## 6. Guias por aplicativo

[Feishu/Lark](/guides/muse-feishu) · [Google Drive](/guides/muse-google-drive) · [Gmail](/guides/muse-gmail) · [Navegador](/guides/muse-browser) · [Google Calendar](/guides/muse-google-calendar) · [Outlook](/guides/muse-outlook) · [Telegram](/guides/muse-telegram) · [Slack](/guides/muse-slack) · [Notion](/guides/muse-notion)

## 7. Linux e skills do Muse

No Linux, instale co na máquina que executa os comandos. Para Muse e Muse Code, copie a pasta como indicado abaixo ou cole o link da pasta no chat do Muse e peça a instalação. Isso não libera acesso ao terminal.

```bash
git clone https://github.com/openonion/connectonion.git
mkdir -p ~/.muse/skills
cp -R connectonion/skills/connectonion-cli ~/.muse/skills/
```

## Perguntas frequentes

### Instalar o co dá ao Muse acesso às minhas contas?

Não. Você ainda precisa autorizar o app e permitir que o agente execute o comando nessa máquina.

### Um agente na nuvem pode ler o histórico do WeChat do meu Mac?

Só se ele conseguir executar o comando no Mac com o login feito. Instalar o co em uma máquina na nuvem, por si só, não dá a ele esses arquivos.

## Veja também

- [Muse e WhatsApp](/guides/muse-whatsapp)
- [Muse e WeChat](/guides/muse-wechat)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)

Atualizado em 2026-12-24. Comandos verificados na ajuda da CLI do ConnectOnion e nos guias dos apps. Não testamos a execução do co a partir do Muse.
