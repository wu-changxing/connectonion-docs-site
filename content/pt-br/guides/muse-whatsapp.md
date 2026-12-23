---
title: "Muse e WhatsApp: chat e caixa de entrada | ConnectOnion"
description: "Conversar com o Muse no WhatsApp e ler uma caixa de entrada são tarefas separadas. Saiba como o co whatsapp vincula um número dedicado e quais riscos avaliar antes."
heading: "Como conectar o Muse ao WhatsApp?"
lead: "Conversar com o Muse no WhatsApp e ler uma caixa de entrada são tarefas separadas. Saiba como o co whatsapp vincula um número dedicado e quais riscos avaliar antes."
source: "bbe2e69fa479"
anchors: ["decide-whether-to-link-a-number","link-the-dedicated-phone","check-one-incoming-message","do-i-need-a-muse-mcp-server-or-skill","faq","will-muse-answer-my-whatsapp-messages-automatically","can-i-link-only-one-group","related"]
---

Para conversar com o Muse, comece pela [página da Meta sobre o Muse](https://ai.meta.com/muse/). Você não precisa do ConnectOnion para isso. Para ler as mensagens recebidas do WhatsApp em um terminal, o `co whatsapp` vincula um dispositivo conectado. Ele não encaminha mensagens ao Muse. Não verificamos se o Muse consegue executar a CLI.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Decida se vale a pena vincular um número

Use um número dedicado, nunca um número pessoal nem o número principal de um funcionário. O dispositivo conectado pode ver todas as conversas da conta. Automatizar o app comum viola a Política de Mensagens Comerciais do WhatsApp, e a Meta pode banir o número. Leia o [aviso da CLI do WhatsApp](/cli/whatsapp) antes de vincular. Para falar com clientes, prefira a WhatsApp Cloud API oficial.

## 2. Vincule o celular dedicado

Instale antes a libmagic (`brew install libmagic` no macOS, `apt install libmagic1` no Debian ou no Ubuntu). Instale o extra do WhatsApp e inicie o processo de escuta. No celular dedicado, abra Dispositivos conectados, escolha Conectar dispositivo e escaneie o QR code do terminal. Deixe o processo de escuta em execução.

```bash
pip install 'connectonion[whatsapp]'
co whatsapp listen
```

## 3. Confira uma mensagem recebida

Envie uma mensagem de teste ao número dedicado. Em outro terminal da mesma máquina, verifique a conexão e retire a próxima mensagem da fila em JSON. Confira o remetente e o texto antes de compartilhar qualquer coisa com um agente. Nenhum dos dois comandos envia uma resposta.

```bash
co whatsapp check
co whatsapp receive
```

## 4. Preciso de um servidor MCP ou de uma skill do Muse?

Comece pela CLI do app de que você precisa. Um agente com acesso a um shell pode executá-la diretamente. `co skills link` vincula ao Claude Code e ao Codex as skills que vêm com o ConnectOnion. Ele não configura o Muse. Veja [CLI vs MCP](/guides/cli-vs-mcp).

## Perguntas frequentes

### O Muse vai responder às minhas mensagens do WhatsApp automaticamente?

Não. O processo de escuta coloca as mensagens em uma fila local. Outro programa teria que lê-las e decidir como responder.

### Posso vincular só um grupo?

O vínculo dá ao dispositivo conectado acesso às conversas da conta. Um filtro de grupo na fila não consegue limitar esse acesso.

## Veja também

- [CLI do WhatsApp](/cli/whatsapp)
- [Integrações do Muse](/guides/muse-integrations)
- [Muse e WeChat](/guides/muse-wechat)

Atualizado em 2026-12-23. Comandos verificados na ajuda da CLI do ConnectOnion e nos guias dos apps. Não testamos a execução do co a partir do Muse.
